// Audit complet du site construit : captures, accessibilité (axe), Lighthouse mobile, liens, poids du JS,
// astro check et Biome. Écrit les chiffres mesurés, sans arrondi, dans docs/AUDIT.md et .cache/audit.json.
//
// Usage : npm run build && npm run audit
// Options : --port=4322 (port du serveur de prévisualisation lancé par le script)
//           --sans-captures, --sans-lighthouse (pour aller plus vite pendant une correction)
//           --runs=3 (nombre de passes Lighthouse par page ; la médiane est retenue)
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import AxeBuilder from "@axe-core/playwright";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import { chromium } from "playwright";
import { capturer, LARGEURS, PAGES } from "./capture.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v = "true"] = a.replace(/^--/, "").split("=");
    return [k, v];
  }),
);
const PORT = Number(args.port ?? 4322);
const BASE = `http://localhost:${PORT}`;
const RUNS = Number(args.runs ?? 3);

// Seuils fixés par le cahier des charges.
const SEUILS = { score: 95, lcp: 2000, cls: 0.05, jsKo: 80 };

// Liens externes de l'inventaire qui doivent figurer dans le nouveau site (docs/CONTENT-INVENTORY.md).
const EXTERNES_ATTENDUS = [
  { nom: "Crédit HBSTUDIO (pied de page)", motif: "http://studiohbe.com/" },
  { nom: "Zenchef : SDK du module", motif: "https://sdk.zenchef.com/v1/sdk.min.js" },
  { nom: "Zenchef : identifiant du restaurant", motif: 'data-restaurant="376247"' },
  { nom: "Zenchef : page de réservation", motif: "https://bookings.zenchef.com/results?rid=376247" },
  { nom: "Itinéraire Google Maps", motif: "https://www.google.com/maps/dir/" },
  { nom: "Instagram", motif: "https://www.instagram.com/napoletanodeauville/" },
];

// Anciennes adresses du site Wix, redirigées vers les nouvelles pages.
const ANCIENNES = ["/about", "/blank", "/blank-1", "/blank-2", "/privacy-policy", "/accessibility-statement"];

if (!existsSync("dist/index.html")) {
  console.error("dist/ absent : lancez d'abord npm run build.");
  process.exit(1);
}
await mkdir(".cache", { recursive: true });

// ---------------------------------------------------------------- serveur de prévisualisation
async function attendre(url, delai = 30_000) {
  const fin = Date.now() + delai;
  while (Date.now() < fin) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Serveur muet : ${url}`);
}

const serveur = spawn(
  process.execPath,
  ["node_modules/astro/bin/astro.mjs", "preview", "--port", String(PORT)],
  {
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let journalServeur = "";
serveur.stdout.on("data", (d) => {
  journalServeur += d;
});
serveur.stderr.on("data", (d) => {
  journalServeur += d;
});
const arreter = () => serveur.kill();
process.on("exit", arreter);

const resultats = { date: new Date().toISOString(), base: BASE };

try {
  await attendre(`${BASE}/`);
  const navigateur = await chromium.launch();

  // ---------------------------------------------------------------- liens
  console.log("Liens…");
  const aVerifier = new Map(); // url interne -> page d'origine
  const ancres = []; // { page, href }
  const htmlParPage = {};
  {
    const ctx = await navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    for (const chemin of PAGES) {
      await page.goto(BASE + chemin, { waitUntil: "load" });
      htmlParPage[chemin] = await page.content();
      const refs = await page.evaluate(() => {
        const out = [];
        for (const a of document.querySelectorAll("a[href]")) out.push(a.getAttribute("href"));
        for (const l of document.querySelectorAll("link[href]")) out.push(l.getAttribute("href"));
        for (const s of document.querySelectorAll("script[src]")) out.push(s.getAttribute("src"));
        for (const i of document.querySelectorAll("img[src], source[src]")) out.push(i.getAttribute("src"));
        for (const i of document.querySelectorAll("img[srcset], source[srcset]"))
          for (const c of i.getAttribute("srcset").split(",")) out.push(c.trim().split(/\s+/)[0]);
        return out;
      });
      for (const href of refs) {
        if (!href || /^(mailto:|tel:|data:|javascript:)/.test(href)) continue;
        const url = new URL(href, BASE + chemin);
        if (url.origin !== BASE) continue;
        if (url.hash && url.pathname === new URL(BASE + chemin).pathname)
          ancres.push({ page: chemin, id: url.hash });
        else if (url.hash) ancres.push({ page: url.pathname, id: url.hash });
        url.hash = "";
        if (!aVerifier.has(url.href)) aVerifier.set(url.href, chemin);
      }
    }
    await ctx.close();
  }
  const casses = [];
  for (const [url, origine] of aVerifier) {
    const r = await fetch(url, { redirect: "follow" });
    if (r.status !== 200) casses.push(`${url} (${r.status}, vu sur ${origine})`);
  }
  const ancresManquantes = [];
  for (const { page, id } of ancres) {
    const chemin = page.replace(/\/$/, "") || "/";
    const html = htmlParPage[chemin] ?? (await (await fetch(BASE + chemin)).text());
    const cible = decodeURIComponent(id.slice(1));
    if (cible && !html.includes(`id="${cible}"`)) ancresManquantes.push(`${chemin}${id}`);
  }
  const anciennes = [];
  for (const a of ANCIENNES) {
    const r = await fetch(BASE + a, { redirect: "manual" });
    const corps = r.status === 200 ? await r.text() : "";
    const cible =
      r.headers.get("location") ?? corps.match(/http-equiv="refresh" content="\d+;url=([^"]+)"/)?.[1];
    anciennes.push({ ancienne: a, statut: r.status, cible: cible ?? null });
  }
  const tout = Object.values(htmlParPage).join("\n");
  const externes = EXTERNES_ATTENDUS.map((e) => ({ ...e, present: tout.includes(e.motif) }));
  resultats.liens = {
    internesVerifies: aVerifier.size,
    casses,
    ancresVerifiees: ancres.length,
    ancresManquantes,
    anciennes,
    externes,
  };
  console.log(
    `  ${aVerifier.size} URL internes, ${casses.length} cassée(s), ${ancresManquantes.length} ancre(s) manquante(s)`,
  );

  // ---------------------------------------------------------------- axe
  console.log("axe…");
  resultats.axe = [];
  // Trois passes : mobile et bureau sans animation, puis mobile avec animations (découpe des titres active).
  for (const [largeur, mouvement] of [
    [390, "reduce"],
    [1440, "reduce"],
    [390, "no-preference"],
  ]) {
    const ctx = await navigateur.newContext({
      viewport: { width: largeur, height: 900 },
      reducedMotion: mouvement,
    });
    const page = await ctx.newPage();
    for (const chemin of PAGES) {
      await page.goto(BASE + chemin, { waitUntil: "load" });
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      // axe juge l'état final : on attend la fin des animations d'entrée (un bouton en plein fondu
      // aurait un contraste partiel, qui n'est pas celui que le visiteur lit).
      await page.evaluate(() =>
        Promise.race([
          Promise.all(
            document
              .getAnimations()
              .filter((a) => a.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY)
              .map((a) => a.finished.catch(() => {})),
          ),
          new Promise((fini) => setTimeout(fini, 5000)),
        ]),
      );
      const r = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const parImpact = (imp) => r.violations.filter((v) => v.impact === imp);
      resultats.axe.push({
        page: chemin,
        largeur,
        mouvement: mouvement === "reduce" ? "réduit" : "actif",
        critical: parImpact("critical").length,
        serious: parImpact("serious").length,
        moderate: parImpact("moderate").length,
        minor: parImpact("minor").length,
        violations: r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          noeuds: v.nodes.length,
          exemple: v.nodes[0]?.target.join(" "),
        })),
      });
    }
    await ctx.close();
  }
  const axeGraves = resultats.axe.reduce((n, a) => n + a.critical + a.serious, 0);
  console.log(`  ${axeGraves} violation(s) sérieuse(s) ou critique(s)`);

  // ---------------------------------------------------------------- captures
  if (args["sans-captures"] !== "true") {
    console.log("Captures…");
    resultats.captures = {
      dossier: "docs/captures/nouveau",
      pages: PAGES.length,
      largeurs: LARGEURS,
      debordements: await capturer({ base: BASE, dossier: "docs/captures/nouveau", navigateur }),
    };
    console.log(`  ${resultats.captures.debordements.length} débordement(s) horizontal(aux)`);
  }
  await navigateur.close();

  // ---------------------------------------------------------------- Lighthouse mobile
  if (args["sans-lighthouse"] !== "true") {
    console.log("Lighthouse…");
    // Profil neuf à chaque audit : Chrome refuse de redémarrer sur un profil déjà utilisé (ECONNREFUSED).
    await rm(".cache/lighthouse-profil", { recursive: true, force: true });
    await mkdir(".cache/lighthouse-profil", { recursive: true });
    const chrome = await chromeLauncher.launch({
      chromePath: chromium.executablePath(),
      chromeFlags: ["--headless=new", "--no-first-run"],
      userDataDir: ".cache/lighthouse-profil",
    });
    resultats.lighthouse = [];
    try {
      for (const chemin of ["/", "/carte"]) {
        const passes = [];
        for (let i = 0; i < RUNS; i++) {
          const { lhr } = await lighthouse(`${BASE}${chemin}`, {
            port: chrome.port,
            output: "json",
            logLevel: "error",
            onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
          });
          const scripts = (lhr.audits["network-requests"].details?.items ?? []).filter(
            (it) => it.resourceType === "Script",
          );
          passes.push({
            performance: Math.round(lhr.categories.performance.score * 100),
            accessibilite: Math.round(lhr.categories.accessibility.score * 100),
            bonnesPratiques: Math.round(lhr.categories["best-practices"].score * 100),
            seo: Math.round(lhr.categories.seo.score * 100),
            fcpMs: lhr.audits["first-contentful-paint"].numericValue,
            lcpMs: lhr.audits["largest-contentful-paint"].numericValue,
            tbtMs: lhr.audits["total-blocking-time"].numericValue,
            cls: lhr.audits["cumulative-layout-shift"].numericValue,
            siMs: lhr.audits["speed-index"].numericValue,
            scripts: scripts.map((s) => ({ url: s.url, transfert: s.transferSize })),
            echecs: Object.values(lhr.audits)
              .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== "informative")
              .map((a) => `${a.id} (${a.score})`),
          });
          if (i === 0)
            await writeFile(
              `.cache/lighthouse${chemin === "/" ? "-accueil" : chemin.replace("/", "-")}.json`,
              JSON.stringify(lhr),
            );
        }
        // Médiane sur la performance : la passe retenue est celle du milieu.
        const triees = [...passes].sort((a, b) => a.performance - b.performance || a.lcpMs - b.lcpMs);
        resultats.lighthouse.push({ page: chemin, mediane: triees[Math.floor(triees.length / 2)], passes });
      }
    } finally {
      chrome.kill();
    }

    // Poids du JS de l'accueil, compressé, hors MapLibre (mesuré sur les fichiers de dist/).
    const accueil = resultats.lighthouse.find((l) => l.page === "/").mediane;
    const fichiers = [];
    for (const { url } of accueil.scripts) {
      const u = new URL(url);
      if (u.origin !== BASE) {
        fichiers.push({ url, externe: true });
        continue;
      }
      const brut = await readFile(`dist${decodeURIComponent(u.pathname)}`);
      fichiers.push({
        url: u.pathname,
        maplibre: /maplibre/i.test(u.pathname) || brut.includes("maplibregl"),
        brut: brut.length,
        gzip: gzipSync(brut, { level: 9 }).length,
        brotli: brotliCompressSync(brut, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
      });
    }
    const horsCarte = fichiers.filter((f) => !f.externe && !f.maplibre);
    const somme = (k) => horsCarte.reduce((n, f) => n + f[k], 0);
    resultats.jsAccueil = { fichiers, brut: somme("brut"), gzip: somme("gzip"), brotli: somme("brotli") };
  }

  // ---------------------------------------------------------------- astro check et Biome
  console.log("astro check et Biome…");
  const lancer = (cmd, params) => {
    const r = spawnSync(process.execPath, [cmd, ...params], { encoding: "utf8", maxBuffer: 1 << 26 });
    return { code: r.status, sortie: `${r.stdout}\n${r.stderr}` };
  };
  const checkFallback = lancer("node_modules/astro/bin/astro.mjs", ["check"]);
  const ligneCheck = checkFallback.sortie.match(
    /Result \((\d+) files?\):[\s\S]*?(\d+) errors?[\s\S]*?(\d+) warnings?[\s\S]*?(\d+) hints?/,
  );
  const biome = spawnSync(
    process.execPath,
    ["node_modules/@biomejs/biome/bin/biome", "check", ".", "--max-diagnostics=0"],
    { encoding: "utf8" },
  );
  const sortieBiome = `${biome.stdout}\n${biome.stderr}`;
  resultats.astroCheck = ligneCheck
    ? {
        fichiers: +ligneCheck[1],
        erreurs: +ligneCheck[2],
        avertissements: +ligneCheck[3],
        indices: +ligneCheck[4],
      }
    : { brut: checkFallback.sortie.slice(-800) };
  resultats.biome = {
    erreurs: Number(sortieBiome.match(/Found (\d+) errors?/)?.[1] ?? 0),
    avertissements: Number(sortieBiome.match(/Found (\d+) warnings?/)?.[1] ?? 0),
    code: biome.status,
  };
} finally {
  arreter();
}

// ---------------------------------------------------------------- rapport
await writeFile(".cache/audit.json", JSON.stringify(resultats, null, 2));

const versionLighthouse = JSON.parse(await readFile("node_modules/lighthouse/package.json", "utf8")).version;
const ok = (b) => (b ? "oui" : "**non**");
const ko = (octets) => `${(octets / 1024).toFixed(2)} Ko`;
const l = [];
l.push("# Audit du site construit", "");
l.push(`Mesuré le ${resultats.date} sur \`npm run build\` servi par \`astro preview\` (${BASE}).`);
l.push(
  "Chiffres reportés tels que mesurés, sans arrondi des métriques. Données complètes : `.cache/audit.json`.",
  "",
);

if (resultats.lighthouse) {
  l.push("## Lighthouse mobile", "");
  l.push(
    `Profil mobile par défaut de Lighthouse ${versionLighthouse} (Moto G Power émulé, réseau 4G lent simulé). ${RUNS} passes par page, passe médiane retenue.`,
    "",
  );
  l.push("| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT | FCP |");
  l.push("|---|---|---|---|---|---|---|---|---|");
  for (const { page, mediane: m } of resultats.lighthouse)
    l.push(
      `| ${page} | ${m.performance} | ${m.accessibilite} | ${m.bonnesPratiques} | ${m.seo} | ${m.lcpMs.toFixed(1)} ms | ${m.cls} | ${m.tbtMs.toFixed(1)} ms | ${m.fcpMs.toFixed(1)} ms |`,
    );
  l.push("", "Toutes les passes :", "");
  for (const { page, passes } of resultats.lighthouse)
    for (const [i, m] of passes.entries())
      l.push(
        `- ${page}, passe ${i + 1} : ${m.performance} / ${m.accessibilite} / ${m.bonnesPratiques} / ${m.seo}, LCP ${m.lcpMs.toFixed(1)} ms, CLS ${m.cls}${m.echecs.length ? `, audits sous 0,9 : ${m.echecs.join(", ")}` : ""}`,
      );
  const j = resultats.jsAccueil;
  l.push("", "### JavaScript de l'accueil (hors MapLibre)", "");
  l.push(
    `- Brut : ${ko(j.brut)} ; gzip niveau 9 : ${ko(j.gzip)} ; brotli 11 : ${ko(j.brotli)} (seuil : ${SEUILS.jsKo} Ko compressé).`,
  );
  for (const f of j.fichiers)
    l.push(
      f.externe
        ? `- ${f.url} (externe)`
        : `- \`${f.url}\`${f.maplibre ? " (MapLibre, exclu)" : ""} : ${ko(f.brut)} brut, ${ko(f.gzip)} gzip`,
    );
  l.push("");
  const verdicts = resultats.lighthouse.map(({ page, mediane: m }) => {
    const scores = [m.performance, m.accessibilite, m.bonnesPratiques, m.seo].every((s) => s >= SEUILS.score);
    return `- ${page} : scores ≥ ${SEUILS.score} ${ok(scores)} ; LCP < 2,0 s ${ok(m.lcpMs < SEUILS.lcp)} ; CLS < 0,05 ${ok(m.cls < SEUILS.cls)}`;
  });
  l.push(
    "### Seuils",
    "",
    ...verdicts,
    `- JS accueil ≤ 80 Ko compressé ${ok(j.gzip <= SEUILS.jsKo * 1024)}`,
    "",
  );
}

l.push("## Accessibilité (axe-core)", "");
l.push(
  "Règles WCAG 2.0, 2.1 et 2.2 niveaux A et AA : 390 px et 1440 px sans animation, puis 390 px avec animations.",
  "",
);
l.push("| Page | Largeur | Animations | Critiques | Sérieuses | Modérées | Mineures |");
l.push("|---|---|---|---|---|---|---|");
for (const a of resultats.axe)
  l.push(
    `| ${a.page} | ${a.largeur} | ${a.mouvement} | ${a.critical} | ${a.serious} | ${a.moderate} | ${a.minor} |`,
  );
const detail = resultats.axe.flatMap((a) =>
  a.violations.map(
    (v) =>
      `- ${a.page} @${a.largeur} (${a.mouvement}) : ${v.id} (${v.impact}, ${v.noeuds} nœud(s), ex. \`${v.exemple}\`)`,
  ),
);
l.push("", detail.length ? detail.join("\n") : "Aucune violation.", "");

const li = resultats.liens;
l.push("## Liens", "");
l.push(
  `- ${li.internesVerifies} URL internes vérifiées (liens, images, scripts, feuilles de style, PDF) : ${li.casses.length ? `cassées : ${li.casses.join(" ; ")}` : "toutes en 200"}.`,
);
l.push(
  `- ${li.ancresVerifiees} ancres vérifiées : ${li.ancresManquantes.length ? `manquantes : ${li.ancresManquantes.join(", ")}` : "toutes présentes"}.`,
);
l.push("- Anciennes adresses Wix :");
for (const a of li.anciennes)
  l.push(`  - \`${a.ancienne}\` → ${a.cible ?? "aucune redirection"} (statut ${a.statut})`);
l.push("- Liens externes de l'inventaire :");
for (const e of li.externes)
  l.push(`  - ${e.nom} : ${e.present ? "présent" : "**absent**"} (\`${e.motif}\`)`);
l.push("");

if (resultats.captures) {
  l.push("## Captures", "");
  l.push(
    `${resultats.captures.pages} pages × ${resultats.captures.largeurs.join(", ")} px dans \`docs/captures/nouveau/\`.`,
  );
  l.push(
    resultats.captures.debordements.length
      ? resultats.captures.debordements.map((d) => `- ${d}`).join("\n")
      : "Aucun défilement horizontal.",
    "",
  );
}

l.push("## Vérifications statiques", "");
const ac = resultats.astroCheck;
l.push(
  ac.erreurs !== undefined
    ? `- astro check : ${ac.erreurs} erreur(s), ${ac.avertissements} avertissement(s), ${ac.indices} indice(s) sur ${ac.fichiers} fichiers.`
    : `- astro check : sortie non reconnue, voir .cache/audit.json.`,
);
l.push(
  `- Biome : ${resultats.biome.erreurs} erreur(s), ${resultats.biome.avertissements} avertissement(s).`,
  "",
);

await writeFile("docs/AUDIT.md", `${l.join("\n")}\n`);
console.log(l.join("\n"));
if (journalServeur.includes("Error")) console.log("\nJournal du serveur :\n", journalServeur.slice(-2000));
process.exit(0);
