# Audit du site construit

Mesuré le 2026-11-11T16:17:49.329Z sur `npm run build` servi par `astro preview` (http://localhost:4322).
Chiffres reportés tels que mesurés, sans arrondi des métriques. Données complètes : `.cache/audit.json`.

## Lighthouse mobile

Profil mobile par défaut de Lighthouse 13.6.0 (Moto G Power émulé, réseau 4G lent simulé). 3 passes par page, passe médiane retenue.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT | FCP |
|---|---|---|---|---|---|---|---|---|
| / | 96 | 100 | 100 | 100 | 2784.6 ms | 0 | 35.5 ms | 909.6 ms |
| /carte | 100 | 100 | 100 | 100 | 1060.1 ms | 0 | 0.0 ms | 1060.1 ms |

Toutes les passes :

- /, passe 1 : 92 / 100 / 100 / 100, LCP 2789.2 ms, CLS 0, audits sous 0,9 : largest-contentful-paint (0.83), total-blocking-time (0.89), max-potential-fid (0.47), mainthread-work-breakdown (0), unused-javascript (0.5), forced-reflow-insight (0), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0.5)
- /, passe 2 : 100 / 100 / 100 / 100, LCP 911.5 ms, CLS 0, audits sous 0,9 : max-potential-fid (0.75), mainthread-work-breakdown (0), unused-javascript (0.5), forced-reflow-insight (0), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0)
- /, passe 3 : 96 / 100 / 100 / 100, LCP 2784.6 ms, CLS 0, audits sous 0,9 : largest-contentful-paint (0.83), mainthread-work-breakdown (0), unused-javascript (0.5), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0)
- /carte, passe 1 : 100 / 100 / 100 / 100, LCP 1059.7 ms, CLS 0, audits sous 0,9 : unused-javascript (0.5), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0)
- /carte, passe 2 : 100 / 100 / 100 / 100, LCP 1060.1 ms, CLS 0, audits sous 0,9 : unused-javascript (0.5), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0)
- /carte, passe 3 : 100 / 100 / 100 / 100, LCP 1061.1 ms, CLS 0, audits sous 0,9 : unused-javascript (0.5), image-delivery-insight (0.5), network-dependency-tree-insight (0), render-blocking-insight (0)

### JavaScript de l'accueil (hors MapLibre)

- Brut : 191.73 Ko ; gzip niveau 9 : 70.90 Ko ; brotli 11 : 64.06 Ko (seuil : 80 Ko compressé).
- `/_astro/ClientRouter.astro_astro_type_script_index_0_lang.CsrRgN14.js` : 13.85 Ko brut, 4.69 Ko gzip
- `/_astro/page.Bx2KSkeL.js` : 0.05 Ko brut, 0.07 Ko gzip
- `/_astro/Base.astro_astro_type_script_index_0_lang.KAOIb_9u.js` : 5.38 Ko brut, 2.36 Ko gzip
- `/_astro/prefetch.GJhwodf8.js` : 2.43 Ko brut, 1.10 Ko gzip
- `/_astro/galerie.C8x01EA4.js` : 32.71 Ko brut, 11.55 Ko gzip
- `/_astro/mouvement.CZIMrPSZ.js` : 137.31 Ko brut, 51.14 Ko gzip

### Seuils

- / : scores ≥ 95 oui ; LCP < 2,0 s **non** ; CLS < 0,05 oui
- /carte : scores ≥ 95 oui ; LCP < 2,0 s oui ; CLS < 0,05 oui
- JS accueil ≤ 80 Ko compressé oui

## Accessibilité (axe-core)

Règles WCAG 2.0, 2.1 et 2.2 niveaux A et AA : 390 px et 1440 px sans animation, puis 390 px avec animations.

| Page | Largeur | Animations | Critiques | Sérieuses | Modérées | Mineures |
|---|---|---|---|---|---|---|
| / | 390 | réduit | 0 | 0 | 0 | 0 |
| /carte | 390 | réduit | 0 | 0 | 0 | 0 |
| /a-propos | 390 | réduit | 0 | 0 | 0 | 0 |
| /galerie | 390 | réduit | 0 | 0 | 0 | 0 |
| /contact | 390 | réduit | 0 | 0 | 0 | 0 |
| /reservation | 390 | réduit | 0 | 0 | 0 | 0 |
| /saint-sylvestre | 390 | réduit | 0 | 0 | 0 | 0 |
| /mentions-legales | 390 | réduit | 0 | 0 | 0 | 0 |
| /confidentialite | 390 | réduit | 0 | 0 | 0 | 0 |
| /404 | 390 | réduit | 0 | 0 | 0 | 0 |
| / | 1440 | réduit | 0 | 0 | 0 | 0 |
| /carte | 1440 | réduit | 0 | 0 | 0 | 0 |
| /a-propos | 1440 | réduit | 0 | 0 | 0 | 0 |
| /galerie | 1440 | réduit | 0 | 0 | 0 | 0 |
| /contact | 1440 | réduit | 0 | 0 | 0 | 0 |
| /reservation | 1440 | réduit | 0 | 0 | 0 | 0 |
| /saint-sylvestre | 1440 | réduit | 0 | 0 | 0 | 0 |
| /mentions-legales | 1440 | réduit | 0 | 0 | 0 | 0 |
| /confidentialite | 1440 | réduit | 0 | 0 | 0 | 0 |
| /404 | 1440 | réduit | 0 | 0 | 0 | 0 |
| / | 390 | actif | 0 | 0 | 0 | 0 |
| /carte | 390 | actif | 0 | 0 | 0 | 0 |
| /a-propos | 390 | actif | 0 | 0 | 0 | 0 |
| /galerie | 390 | actif | 0 | 0 | 0 | 0 |
| /contact | 390 | actif | 0 | 0 | 0 | 0 |
| /reservation | 390 | actif | 0 | 0 | 0 | 0 |
| /saint-sylvestre | 390 | actif | 0 | 0 | 0 | 0 |
| /mentions-legales | 390 | actif | 0 | 0 | 0 | 0 |
| /confidentialite | 390 | actif | 0 | 0 | 0 | 0 |
| /404 | 390 | actif | 0 | 0 | 0 | 0 |

Aucune violation.

## Liens

- 429 URL internes vérifiées (liens, images, scripts, feuilles de style, PDF) : toutes en 200.
- 22 ancres vérifiées : toutes présentes.
- Anciennes adresses Wix :
  - `/about` → /a-propos (statut 200)
  - `/blank` → /carte (statut 200)
  - `/blank-1` → /reservation (statut 200)
  - `/blank-2` → /saint-sylvestre (statut 200)
  - `/privacy-policy` → /confidentialite (statut 200)
  - `/accessibility-statement` → /mentions-legales (statut 200)
- Liens externes de l'inventaire :
  - Crédit HBSTUDIO (pied de page) : présent (`http://studiohbe.com/`)
  - Zenchef : SDK du module : présent (`https://sdk.zenchef.com/v1/sdk.min.js`)
  - Zenchef : identifiant du restaurant : présent (`data-restaurant="376247"`)
  - Zenchef : page de réservation : présent (`https://bookings.zenchef.com/results?rid=376247`)
  - Itinéraire Google Maps : présent (`https://www.google.com/maps/dir/`)
  - Instagram : présent (`https://www.instagram.com/napoletanodeauville/`)

## Captures

10 pages × 360, 390, 768, 1024, 1440, 1920 px dans `docs/captures/nouveau/`.
Aucun défilement horizontal.

## Vérifications statiques

- astro check : 0 erreur(s), 0 avertissement(s), 0 indice(s) sur 46 fichiers.
- Biome : 0 erreur(s), 9 avertissement(s).

