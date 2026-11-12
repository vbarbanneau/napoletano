// @ts-check
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import icon from "astro-icon";

// Aperçu GitHub Pages (APERCU=1, voir scripts/publier-apercu.mjs) : servi sous /napoletano-site/, non indexé.
const apercu = process.env.APERCU === "1";

export default defineConfig({
  site: apercu ? "https://vbarbanneau.github.io" : "https://www.napoletanodeauville.com",
  base: apercu ? "/napoletano-site" : "/",
  integrations: [
    // Seules les icônes utilisées sont embarquées.
    icon({
      include: {
        lucide: [
          "arrow-right",
          "arrow-up-right",
          "calendar-check",
          "chevron-left",
          "chevron-right",
          "file-down",
          "instagram",
          "map-pin",
          "menu",
          "navigation",
          "phone",
          "x",
        ],
      },
    }),
    sitemap({ filter: (page) => !page.includes("/404") }),
  ],
  // Anciennes adresses Wix → nouvelles pages (liens partagés, résultats Google).
  // Inutiles (et cassées, Astro ne leur ajoute pas la base) sur l'aperçu.
  redirects: apercu
    ? {}
    : {
        "/blank": "/carte",
        "/blank-1": "/reservation",
        "/blank-2": "/saint-sylvestre",
        "/about": "/a-propos",
        "/accessibility-statement": "/mentions-legales",
        "/privacy-policy": "/confidentialite",
      },
  // Port fixe : 4321 est pris par un autre projet sur ce poste, et 6666 est refusé par les navigateurs.
  server: { port: 6660 },
  devToolbar: { enabled: false },
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  image: { responsiveStyles: false },
  // Worker MapLibre en module ES (il importe du code partagé).
  vite: { plugins: [tailwindcss()], worker: { format: "es" } },
});
