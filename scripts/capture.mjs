// Captures pleine page du nouveau site.
// Usage : node scripts/capture.mjs [baseUrl] [dossier] [largeurs séparées par des virgules] [pages séparées par des virgules]
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

export const PAGES = [
  "/",
  "/carte",
  "/a-propos",
  "/galerie",
  "/contact",
  "/reservation",
  "/saint-sylvestre",
  "/mentions-legales",
  "/confidentialite",
  "/404",
];
export const LARGEURS = [360, 390, 768, 1024, 1440, 1920];

export const slug = (p) => (p === "/" ? "accueil" : p.replace(/^\//, "").replace(/\//g, "-"));

export async function capturer({ base, dossier, largeurs = LARGEURS, pages = PAGES, navigateur }) {
  await mkdir(dossier, { recursive: true });
  const browser = navigateur ?? (await chromium.launch());
  const problemes = [];
  for (const largeur of largeurs) {
    const ctx = await browser.newContext({
      viewport: { width: largeur, height: 900 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      locale: "fr-FR",
    });
    const page = await ctx.newPage();
    for (const chemin of pages) {
      await page.goto(base + chemin, { waitUntil: "load" });
      // Déclenche le chargement différé des images, puis revient en haut.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 120));
        }
        // Attend les images différées encore en cours (10 s au plus), puis revient en haut.
        const enCours = [...document.images].filter((i) => !i.complete);
        await Promise.race([
          Promise.all(
            enCours.map(
              (i) =>
                new Promise((r) => {
                  i.addEventListener("load", r);
                  i.addEventListener("error", r);
                }),
            ),
          ),
          new Promise((r) => setTimeout(r, 10_000)),
        ]);
        window.scrollTo(0, 0);
        // Laisse l'en-tête finir sa transition (compact → transparent sur le hero) avant la prise.
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await Promise.race([
          Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY)
              .map((a) => a.finished.catch(() => {})),
          ),
          new Promise((r) => setTimeout(r, 3000)),
        ]);
      });
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      const debord = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (debord > 0) problemes.push(`${chemin} @${largeur}px : défilement horizontal de ${debord}px`);
      await page.screenshot({ path: `${dossier}/${slug(chemin)}-${largeur}.png`, fullPage: true });
    }
    await ctx.close();
  }
  if (!navigateur) await browser.close();
  return problemes;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [base = "http://localhost:6660", dossier = "docs/captures/nouveau", l, p] = process.argv.slice(2);
  const problemes = await capturer({
    base,
    dossier,
    largeurs: l ? l.split(",").map(Number) : LARGEURS,
    pages: p ? p.split(",") : PAGES,
  });
  console.log(problemes.length ? problemes.join("\n") : "Aucun défilement horizontal.");
}
