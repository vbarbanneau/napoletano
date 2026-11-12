// Aspiration de l'ancien site (Wix) : pages rendues, texte Markdown, captures,
// images en pleine résolution, PDF, intégrations et identité visuelle.
// Usage : node scripts/crawl.mjs
// Respecte robots.txt (pas d'URL ?lightbox=) et 1 requête par seconde au maximum.
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import TurndownService from "turndown";

const BASE = "https://www.napoletanodeauville.com";
const OUT = path.resolve("_source");
const DELAY = 1100; // ms entre deux requêtes
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let last = 0;
async function throttle() {
  const wait = last + DELAY - Date.now();
  if (wait > 0) await sleep(wait);
  last = Date.now();
}

const allowed = (u) =>
  !u.includes("?lightbox=") && !u.includes("/_partials") && !u.includes("/pro-gallery-webapp/v1/galleries/");

function slugOf(u) {
  const p = new URL(u).pathname.replace(/^\/|\/$/g, "");
  return p === "" ? "accueil" : p.replace(/\//g, "_");
}

/** Variante originale d'une image Wix : on coupe tout ce qui suit /v1/. */
function originalImage(u) {
  try {
    const url = new URL(u, BASE);
    if (url.hostname === "static.wixstatic.com") {
      const i = url.pathname.indexOf("/v1/");
      return `https://static.wixstatic.com${i > -1 ? url.pathname.slice(0, i) : url.pathname}`;
    }
    return url.href;
  } catch {
    return null;
  }
}

async function sitemapUrls() {
  await throttle();
  const idx = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const subs = [...idx.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const urls = [];
  for (const s of subs) {
    await throttle();
    const xml = await (await fetch(s)).text();
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  }
  return urls;
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = 400;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 800));
    window.scrollTo(0, 0);
  });
}

const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });
turndown.remove(["script", "style", "noscript", "svg"]);

async function main() {
  for (const d of ["pages", "images", "pdf", "captures"]) await mkdir(path.join(OUT, d), { recursive: true });
  await mkdir("docs/captures/ancien", { recursive: true });

  const queue = [...new Set([BASE, ...(await sitemapUrls())].map((u) => u.replace(/\/$/, "")))];
  const seen = new Set();
  const inventory = {
    base: BASE,
    crawledAt: new Date().toISOString(),
    pages: [],
    images: {},
    pdfs: {},
    external: {},
    iframes: [],
    identity: {},
  };

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ locale: "fr-FR", userAgent: undefined });
  const page = await ctx.newPage();

  while (queue.length) {
    const url = queue.shift();
    if (seen.has(url) || !allowed(url)) continue;
    seen.add(url);
    const slug = slugOf(url);
    console.log("→", url);
    await throttle();
    await page.setViewportSize({ width: 1440, height: 900 });
    const resp = await page
      .goto(url, { waitUntil: "load", timeout: 60000 })
      .catch((e) => (console.warn(e.message), null));
    if (!resp) continue;
    await autoScroll(page);
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
    await sleep(1500);

    // Menus Wix Restaurants : ouvrir chaque onglet / catégorie.
    const tabTexts = [];
    const tabs = await page.$$('[role="tab"], [data-hook*="menu"] button, [data-hook*="section-tab"]');
    for (const t of tabs) {
      try {
        await t.click({ timeout: 2000 });
        await sleep(800);
        tabTexts.push(await page.evaluate(() => document.body.innerText));
      } catch {}
    }

    const html = await page.content();
    const data = await page.evaluate(() => {
      const abs = (u) => {
        try {
          return new URL(u, location.href).href;
        } catch {
          return null;
        }
      };
      const imgs = new Set();
      for (const img of document.querySelectorAll("img")) {
        if (img.currentSrc) imgs.add(img.currentSrc);
        if (img.src) imgs.add(img.src);
        for (const part of (img.getAttribute("srcset") || "").split(",")) {
          const u = part.trim().split(/\s+/)[0];
          if (u) imgs.add(abs(u));
        }
      }
      for (const el of document.querySelectorAll("*")) {
        const bg = getComputedStyle(el).backgroundImage;
        for (const m of bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)) imgs.add(abs(m[1]));
      }
      const links = [...document.querySelectorAll("a[href]")].map((a) => ({
        href: a.href,
        text: (a.innerText || a.getAttribute("aria-label") || "").trim(),
      }));
      const iframes = [...document.querySelectorAll("iframe")].map((f) => ({ src: f.src, title: f.title }));
      const cs = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          font: s.fontFamily,
          size: s.fontSize,
          weight: s.fontWeight,
          color: s.color,
          bg: s.backgroundColor,
        };
      };
      const colors = {};
      for (const el of document.querySelectorAll("body *")) {
        const s = getComputedStyle(el);
        for (const c of [s.color, s.backgroundColor])
          if (c && c !== "rgba(0, 0, 0, 0)") colors[c] = (colors[c] || 0) + 1;
      }
      return {
        title: document.title,
        description: document.querySelector('meta[name="description"]')?.content || "",
        ogImage: document.querySelector('meta[property="og:image"]')?.content || "",
        text: document.body.innerText,
        imgs: [...imgs].filter(Boolean),
        links,
        iframes,
        identity: { h1: cs("h1"), h2: cs("h2"), p: cs("p"), body: cs("body") },
        colors,
        alts: [...document.querySelectorAll("img")].map((i) => ({
          src: i.currentSrc || i.src,
          alt: i.alt,
          w: i.naturalWidth,
          h: i.naturalHeight,
        })),
      };
    });

    // Toutes les URL wixstatic présentes dans le HTML (galeries, arrière-plans).
    for (const m of html.matchAll(/https:\/\/static\.wixstatic\.com\/media\/[A-Za-z0-9_~.%-]+/g))
      data.imgs.push(m[0]);
    for (const m of html.matchAll(/https?:\/\/[^"'\s)]+\.pdf/gi))
      data.links.push({ href: m[0], text: "pdf (html)" });

    await writeFile(path.join(OUT, "pages", `${slug}.html`), html);
    const md = turndown.turndown(
      await page.evaluate(() => document.querySelector("#SITE_CONTAINER, main, body").innerHTML),
    );
    await writeFile(path.join(OUT, "pages", `${slug}.md`), `# ${data.title}\n\nSource : ${url}\n\n${md}`);
    await writeFile(path.join(OUT, "pages", `${slug}.txt`), [data.text, ...tabTexts].join("\n\n-----\n\n"));

    for (const w of [1440, 390]) {
      await page.setViewportSize({ width: w, height: 900 });
      await sleep(1200);
      await autoScroll(page);
      const file = `${slug}-${w}.png`;
      await page.screenshot({ path: path.join(OUT, "captures", file), fullPage: true });
      await page.screenshot({ path: path.join("docs/captures/ancien", file), fullPage: true });
    }

    const pageImgs = new Set();
    for (const u of data.imgs) {
      const o = originalImage(u);
      if (!o || o.startsWith("data:") || !/^https?:/.test(o)) continue;
      if (!/wixstatic|\.(jpe?g|png|webp|avif|gif|svg)/i.test(o)) continue;
      pageImgs.add(o);
      inventory.images[o] ??= { pages: [] };
      if (!inventory.images[o].pages.includes(slug)) inventory.images[o].pages.push(slug);
    }
    for (const a of data.alts) {
      const o = originalImage(a.src);
      if (o && inventory.images[o] && a.alt) inventory.images[o].alt = a.alt;
    }

    for (const l of data.links) {
      let u;
      try {
        u = new URL(l.href);
      } catch {
        continue;
      }
      if (/\.pdf($|\?)/i.test(u.pathname) || u.pathname.includes("/ugd/")) inventory.pdfs[u.href] = l.text;
      if (u.hostname === new URL(BASE).hostname) {
        const clean = `${u.origin}${u.pathname}`.replace(/\/$/, "");
        const isFile = /\.pdf$/i.test(clean) || clean.includes("/_files/");
        if (allowed(u.href) && !isFile && !seen.has(clean) && !queue.includes(clean)) queue.push(clean);
      } else {
        inventory.external[l.href] ??= { text: l.text, pages: [] };
        if (!inventory.external[l.href].pages.includes(slug)) inventory.external[l.href].pages.push(slug);
      }
    }
    inventory.iframes.push(...data.iframes.map((f) => ({ ...f, page: slug })));
    inventory.pages.push({
      url,
      slug,
      title: data.title,
      description: data.description,
      ogImage: data.ogImage,
      images: [...pageImgs],
      tabsOpened: tabTexts.length,
    });
    if (slug === "accueil")
      inventory.identity = {
        ...data.identity,
        topColors: Object.entries(data.colors)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 15),
      };
  }
  await browser.close();

  // Téléchargement des images (original pleine résolution).
  for (const u of Object.keys(inventory.images)) {
    const name = `${createHash("sha1").update(u).digest("hex").slice(0, 8)}-${decodeURIComponent(u.split("/").pop()).replace(/[^\w.-]/g, "_")}`;
    await throttle();
    try {
      const r = await fetch(u);
      if (!r.ok) throw new Error(String(r.status));
      const buf = Buffer.from(await r.arrayBuffer());
      await writeFile(path.join(OUT, "images", name), buf);
      inventory.images[u].file = name;
      inventory.images[u].bytes = buf.length;
      console.log("  img", name, buf.length);
    } catch (e) {
      inventory.images[u].error = e.message;
    }
  }

  // PDF + extraction du texte.
  for (const u of Object.keys(inventory.pdfs)) {
    await throttle();
    try {
      const r = await fetch(u);
      const buf = Buffer.from(await r.arrayBuffer());
      const name = `${createHash("sha1").update(u).digest("hex").slice(0, 8)}.pdf`;
      await writeFile(path.join(OUT, "pdf", name), buf);
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(buf));
      const { text } = await extractText(pdf, { mergePages: true });
      await writeFile(path.join(OUT, "pdf", name.replace(".pdf", ".txt")), text);
      inventory.pdfs[u] = { text: inventory.pdfs[u], file: name };
    } catch (e) {
      inventory.pdfs[u] = { text: inventory.pdfs[u], error: e.message };
    }
  }

  await writeFile(path.join(OUT, "inventaire.json"), JSON.stringify(inventory, null, 2));
  console.log(
    `Pages : ${inventory.pages.length}, images : ${Object.keys(inventory.images).length}, PDF : ${Object.keys(inventory.pdfs).length}`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
