# Inventaire du contenu de l'ancien site

Source : <https://www.napoletanodeauville.com/> (Wix), aspiré le 11 novembre 2026 avec `scripts/crawl.mjs`.
Données brutes : `_source/` (hors Git, sauf `_source/inventaire.json`). Captures : `docs/captures/ancien/`.

**Légende du statut** : ✅ repris · 🔁 repris sous une autre forme · ⛔ écarté (avec la raison).

## Arborescence et redirections

| Ancienne URL | Titre Wix | Nouvelle URL | Statut |
|---|---|---|---|
| `/` | ACCUEIL \| NAPOLETANO \| RESTAURANT ITALIEN DEAUVILLE | `/` | ✅ |
| `/blank` | MENU \| NAPOLETANO | `/carte` (+ redirection) | ✅ |
| `/blank-1` | RESERVATION \| NAPOLETANO | `/reservation` (+ redirection) | ✅ |
| `/about` | A PROPOS \| NAPOLETANO | `/a-propos` (+ redirection) | ✅ |
| `/contact` | CONTACT \| NAPOLETANO | `/contact` | ✅ |
| `/blank-2` | NOUVEL AN \| NAPOLETANO (hors menu) | `/saint-sylvestre` (+ redirection) | ✅ |
| `/accessibility-statement` | Mentions légales \| NAPOLETANO | `/mentions-legales` (+ redirection) | ✅ |
| `/privacy-policy` | Politique de confidentialité \| NAPOLETANO | `/confidentialite` (+ redirection) | ✅ |
| — | — | `/galerie` (nouvelle : toutes les photos de l'accueil) | nouveau |
| — | — | `/404` | nouveau |

## Éléments communs à toutes les pages

| Bloc | Contenu | Nouveau site | Statut |
|---|---|---|---|
| Menu | ACCUEIL, MENU, RESERVATION, A PROPOS, CONTACT | En-tête : Accueil, La carte, À propos, Galerie, Contact + bouton « Réserver » | ✅ |
| Logo | Monogramme « N » (PNG 246×307, `IMG_1832_edited.png`) | `src/assets/brand/monogramme.png`, en-tête, pied de page, favicon | ✅ |
| Logotype | « NAPOLETANO » en police Barlet (texte Wix, pas d'image) | Texte en Barlet (fichier repris de Wix) : en-tête, hero, pied de page ; licence à vérifier (TODO) | ✅ |
| Devise | MANGIARE + BERE + DOLCE (bandeau défilant « mangiare / bere / dolce ») | Hero de l'accueil et pied de page (`infos.yaml` → `devise`) | ✅ |
| Horaires | TOUS LES JOURS 12:00 - 14:30, 19:00 - 22:30 · FERMÉ MERCREDI | `src/content/horaires.yaml` → pied de page, accueil, contact, JSON-LD, « Ouvert maintenant » | ✅ |
| Adresse | 44 RUE MIRABEAU 14800 DEAUVILLE | `infos.yaml` → pied de page, contact, JSON-LD | ✅ |
| Crédit | © 2025 by HBSTUDIO → <http://studiohbe.com/> | Pied de page : « Site d'origine : HBSTUDIO » avec le même lien | ✅ |
| Liens légaux | Politique de confidentialité, Mentions légales | Pied de page | ✅ |
| Bandeaux défilants | « CUCINA ITALIANA » et « NAPOLETANO » répétés | ⛔ animation décorative en boucle (règle : mouvement rare) ; les deux mots restent présents en titres | ⛔ |

## Accueil (`/`)

| Bloc | Contenu exact | Nouveau site | Statut |
|---|---|---|---|
| Hero | NAPOLETANO · mangiare + bere + dolce · boutons MENU, RÉSERVER | Hero plein écran, photo `salle-assiettes-murales.jpg` (même photo), boutons « Réserver » et « Voir la carte » | ✅ |
| À propos | « Une trattoria comme à Naples, où la tradition et la convivialité sont reines. Une cuisine simple et généreuse, des produits frais et une ambiance qui sent bon l'Italie. » + LIRE PLUS | Section « À propos » de l'accueil, lien vers `/a-propos` (`pages/accueil.md`) | ✅ |
| Le menu | « Chez NAPOLETANO, chaque bouchée est une escapade gourmande en Italie. Pizzas, pasta fresca, burrata fondante et dolci maison : une carte authentique, pensée pour partager (ou pas) la vraie dolce vita. 🍕🇮🇹 » + MENU | Section « La carte » + extraits de plats + lien `/carte` | 🔁 émojis retirés (charte : pas d'émoji) |
| Service | CUCINA ITALIANA · DÉJEUNER & DÎNER · « Le Napoletano vous accueille tous les jours pour le service du midi et du soir excepté le mercredi. » + RÉSERVATION | Section horaires de l'accueil (texte dans `horaires.yaml` → `resume`) | ✅ |
| Citation | « L'endroit parfait pour toutes les occasions » | Bloc citation éditorial de l'accueil | ✅ |
| Galerie | Carrousel de 18 photos (voir tableau des images) | Galerie de l'accueil (Embla + PhotoSwipe) et page `/galerie` | ✅ |
| Lien « MENU » (×2) | Vers le PDF `822ab5_581fe…pdf` et vers `/blank` | Vers `/carte` ; PDF lié depuis la carte | ✅ |

## La carte (`/blank` → `/carte`)

La carte de l'ancien site est **deux images PNG** (« 1.png », « 2.png »), sans texte lisible par Google. Elle est retranscrite en données (`src/content/carte/*.yaml`), plat par plat, prix compris.

| Bloc | Source | Nouveau fichier | Plats | Statut |
|---|---|---|---|---|
| ANTIPASTI | 1.png | `01-antipasti.yaml` | 10 | ✅ |
| INSALATA DI ANTIPASTI | 1.png | `02-insalata-di-antipasti.yaml` | 7 | ✅ |
| PASTA FRESCA (+ « Pâtes fraiches maison al bronzo - Sauces faites maison », « Supplément stracciatella +3€ ») | 2.png | `03-pasta-fresca.yaml` | 12 | ✅ |
| PIZZA NAPOLETANA | 2.png | `04-pizza-napoletana.yaml` | 14 | ✅ |
| SECONDI PIATTI | 2.png | `05-secondi-piatti.yaml` | 5 | ✅ |
| DOLCI (+ « Tous nos desserts sont faits maison ») | 2.png | `06-dolci.yaml` | 5 | ✅ |
| En-tête de carte : NAPOLETANO · CUCINA ITALIANA | 1.png | En-tête de la page `/carte` | — | ✅ |
| Pied de carte : www.napoletanodeauville.com · @napoletanodeauville | 1.png | Lien Instagram dans le pied de page (à confirmer) | — | 🔁 |
| Images PNG de la carte | 1.png, 2.png | ⛔ remplacées par le texte (lisible, imprimable, indexable) ; fichiers gardés dans `src/assets/documents/` | — | ⛔ |

### PDF de la carte (lié depuis l'accueil)

`/_files/ugd/822ab5_581fe89614104ed89e14623c712d790f.pdf` (Canva, créé le 4 avril 2025, 4 pages) → copié dans `public/documents/carte-napoletano-avril-2025.pdf` et lié depuis `/carte`.

| Page du PDF | Contenu | Nouveau site | Statut |
|---|---|---|---|
| 1 | Couverture NAPOLETANO DEAUVILLE | — (couverture) | ⛔ pas de contenu |
| 2 | Cuisine : antipasti, pasta fresca, pizza napoletana, secondi piatti, dolci | ⛔ **remplacé par la carte PNG, plus récente** (plus de plats, prix différents). Écarts listés dans `TODO-CONTENU.md` | ⛔ |
| 3 | VINI BIANCHI (5), VINI ROSATI (3), VINI ROSSI (9), FRIZZANTI (4), CHAMPAGNE (1) — prix 15 cl / 75 cl | `10-vini.yaml` (seule source des vins) | ✅ |
| 4 | Frizzanti 15 cl, Champagne 12 cl, Alcools 4 cl, Pressions, Bières, Cocktails, Bibite, Aperitivi, Digestivi, Caffetteria | `11-bevande.yaml` (frizzanti et champagne fusionnés avec la page 3) | ✅ |

## Réservation (`/blank-1` → `/reservation`)

| Bloc | Contenu | Nouveau site | Statut |
|---|---|---|---|
| Widget | iframe Wix → **Zenchef** (`data-restaurant="376247"`, `sdk.zenchef.com/v1/sdk.min.js`) | Même widget Zenchef, chargé seulement sur `/reservation` ; lien direct `bookings.zenchef.com/results?rid=376247` et `tel:` en secours | ✅ |

## À propos (`/about` → `/a-propos`)

| Bloc | Contenu | Nouveau site | Statut |
|---|---|---|---|
| Titre | A propos | `/a-propos` | ✅ |
| Texte (4 paragraphes) | « Au Napoletano, on ne fait pas que servir des pizzas… Bienvenue chez nous. Buon appetito. » | `pages/a-propos.md`, mot pour mot | ✅ |
| Citation | « On cuisine pour vous rendre heureux » | Citation de la page | ✅ |
| Photos | `table-pizza-biere.jpg`, `equipe-devanture.jpg` | Mêmes photos | ✅ |

## Contact (`/contact`)

| Bloc | Contenu | Nouveau site | Statut |
|---|---|---|---|
| Adresse | 44 RUE MIRABEAU, 14800 DEAUVILLE | `/contact` + lien Itinéraire | ✅ |
| Téléphone | 02 31 81 60 23 | Lien `tel:+33231816023` partout (en-tête mobile, contact, pied de page) | ✅ |
| Carte | iframe Google Maps | Carte MapLibre + OpenFreeMap (sans traceur), chargée à l'approche ; lien « Itinéraire » | 🔁 |

## Nouvel An (`/blank-2` → `/saint-sylvestre`)

| Bloc | Contenu | Nouveau site | Statut |
|---|---|---|---|
| Visuel | Image « NOUVEL AN NAPO.png » (menu sur napperon) | Image conservée + menu retranscrit en texte (`pages/saint-sylvestre.md`) | ✅ |
| Menu | Entrées : Carpaccio de boeuf, truffe noire / Crudo de thon rouge, sauce vierge · Plats : Linguine au caviar, crème citron / Ravioles maison au paleron, jus réduit · Desserts : Profitrole, sauce chocolat minute / Semifreddo myrtilles · 79€ | Texte de la page | ✅ |

## Mentions légales et confidentialité

| Page | Contenu | Nouveau site | Statut |
|---|---|---|---|
| `/accessibility-statement` | 5 articles (éditeur, SIRET 938 822 889, hébergement Wix, propriété intellectuelle, responsabilité, contact) | `/mentions-legales`, mot pour mot ; hébergeur à mettre à jour à la mise en ligne (TODO) | ✅ |
| `/privacy-policy` | Intro + 5 articles (collecte, utilisation, protection, cookies, droits) | `/confidentialite`, mot pour mot ; section cookies à relire (TODO) | ✅ |

## Images (22 fichiers, téléchargés en version originale)

| Fichier Wix (`822ab5_…`) | Alt Wix | Taille d'origine | Nouveau fichier (`src/assets/…`) | Utilisation |
|---|---|---|---|---|
| 90ca9c86…png | IMG_1832_edited.png | 246×307 | `brand/monogramme.png` | Logo, favicon, icônes |
| 42b4be98…jpg | IMG_1785.JPG | 5184×3888 | `photos/salle-assiettes-murales.jpg` | Hero accueil, OG |
| 8dde4bf0…jpg | Restaurant italien Deauville | 3560×4746 | `photos/salle-tableaux.jpg` | Accueil (carte), galerie |
| c099fadb…jpg | Tezza-0566.JPG | 4284×5712 | `photos/pizzas-vue-dessus.jpg` | Accueil, carte, galerie |
| 25d82f9a…jpg | Tezza-6383.JPG | 4284×5712 | `photos/pizzas-trio.jpg` | Accueil (service), galerie |
| 34dfeeec…jpg | NAPOLETANO pizzeria deauville | 3888×5184 | `photos/burrata-tomates-pesto.jpg` | Accueil, galerie |
| aee1379f…jpg | Restaurant italien Deauville | 3580×4774 | `photos/pizza-diavola.jpg` | Carte, galerie |
| 128efe05…jpg | Tezza-5967 2.JPG | 3888×5184 | `photos/antipasti-di-verdura.jpg` | Carte, galerie |
| 7b06225a…jpg | Tezza-3632.JPG | 3888×5184 | `photos/table-antipasti.jpg` | Galerie |
| f15c6a64…jpg | Tezza-2488.jpg | 3772×5029 | `photos/table-pizza-biere.jpg` | À propos, galerie |
| a5e2033a…jpg | Tezza-4643.jpg | 5067×3800 | `photos/equipe-devanture.jpg` | À propos, galerie |
| 97f94e14…jpg | NAPOLETANO pizzeria deauville | 3888×5184 | `photos/mozzarella-fritta.jpg` | Galerie |
| d34535e8…jpg | NAPOLETANO pizzeria deauville | 3888×5184 | `photos/pizza-biere.jpg` | Galerie |
| ac9b398e…jpg | Restaurant italien Deauville | 5184×3888 | `photos/salle-banquettes.jpg` | Contact, galerie |
| c27644fb…jpg | NAPOLETANO pizzeria deauville | 3888×5184 | `photos/table-bresaola-verdura.jpg` | Galerie |
| 0201cefc…jpg | Restaurant italien Deauville | 3888×5184 | `photos/salle-fenetre.jpg` | Galerie |
| 2977669f…jpg | NAPOLETANO pizzeria deauville | 3888×5184 | `photos/jambon-parme-burrata.jpg` | Galerie |
| cbe30e0c…jpg | Restaurant italien Deauville | 3888×5184 | `photos/salle-mur-assiettes.jpg` | Galerie |
| 756ae53d…jpg | (vide) | 3888×5184 | `photos/table-pizza-spritz.jpg` | Accueil, galerie |
| 7834aa7f…png | 1.png | 1414×2000 | `documents/carte-page-1.png` | ⛔ remplacée par le texte de la carte |
| 52c7683f…png | 2.png | 1414×2000 | `documents/carte-page-2.png` | ⛔ remplacée par le texte de la carte |
| f873470a…png | NOUVEL AN NAPO.png | 1080×1350 | `documents/menu-saint-sylvestre.png` | `/saint-sylvestre` |

Les photos sont réduites à 2400 px de côté (JPEG qualité 86) dans `src/assets/photos/`, puis déclinées en AVIF/WebP par `astro:assets` à la construction.

## Liens externes et intégrations

| Élément | Ancien site | Nouveau site | Statut |
|---|---|---|---|
| HBSTUDIO | <http://studiohbe.com/> (crédit) | Pied de page | ✅ |
| Zenchef | widget, restaurant 376247 | `/reservation` + boutons « Réserver » | ✅ |
| Google Maps | iframe sur `/contact` | ⛔ remplacée par MapLibre/OpenFreeMap (pas de traceur Google) ; lien Itinéraire vers Google Maps conservé | 🔁 |
| Instagram | pas de lien ; handle « @napoletanodeauville » imprimé sur la carte | Lien dans le pied de page (à confirmer, TODO) | 🔁 |
| Applis Wix « ShoutOut » | scripts Wix, sans contenu visible | ⛔ pas de contenu | ⛔ |
| Livraison, vidéo, avis | aucun | — | — |

## Identité visuelle relevée

- **Bleu marine** dominant : `rgb(13, 57, 97)` = `#0D3961` (fonds), `rgb(9, 41, 70)` = `#092946` (pied de page), bleu des murs sur les photos.
- **Blanc cassé** `#FDFCFA`, **vert sombre** `#33522D` (rare).
- **Polices** : Barlet (logotype, titres), Sackers Gothic (devise), Fraunces (citation en italique), Nunito Sans et DIN (textes).

## Corrections d'orthographe (intitulés et descriptions)

Les prix ne sont jamais modifiés. Corrections faites à la retranscription :

| Source | Corrigé | Où |
|---|---|---|
| FOCCACINA | Focaccina | Antipasti |
| Coeur | Cœur | Stracciatella |
| Buratta 200gr | Burrata 200 gr | Burrata tomates pesto |
| Tallegio / tallegio DOP | Taleggio / taleggio DOP | Paccheri quattro formaggi, 4 Formaggi |
| boeuf | bœuf | Conchiglie al ragu, Saint-Sylvestre |
| olives noirs | olives noires | Conchiglie alla strombolana |
| Ail rôtie | Ail rôti | Linguine aglio e olio |
| PACHHERI ALL ARRABIATA | Paccheri all'arrabbiata | Pasta fresca |
| CONCHIGLE AL FUNGHI | Conchiglie al funghi | Pasta fresca |
| pachheri | paccheri | Scaloppine al limone, Scaloppine al funghi |
| fraiches | fraîches | Intro Pasta fresca |
| des pouilles | des Pouilles | Pizzas |
| oignons rouge | oignons rouges | Tonno |
| FUOCCO E FORMAGGI | Fuoco e formaggi | Pizzas |
| BRIOCHE PERDU NOCIOLATA | Brioche perdue Nocciolata | Dolci |
| PANNA COTA | Panna cotta | Dolci |
| Mosco Mule, Belini | Moscow Mule, Bellini | Cocktails |
| panplemouse | pamplemousse | Jus de fruits |
| milesimato | millesimato | Prosecco |
| Profitrole | Profiterole | Saint-Sylvestre |
| Di Berardino -Bio | Di Berardino - Bio | Montepulciano |

Les capitales de la source (« ANTIPASTI », « VITELLO TONNATO ») sont rendues en casse normale ; la mise en capitales est faite par la typographie.

## Bilan

Décompte des lignes de ce document (hors arborescence et hors plats) :

- Lignes avec un statut : **56** — ✅ 43, 🔁 6, ⛔ 7 ; plus **20** images reprises sans colonne de statut.
- Total : **76** éléments, **69** repris, **7** écartés :
  1. bandeaux défilants (animation en boucle ; les mots restent en titres) ;
  2. couverture du PDF (sans contenu) ;
  3. page « cuisine » du PDF (remplacée par la carte PNG, plus récente) ;
  4. bloc « Images PNG de la carte » (remplacé par le texte) ;
  5. et 6. fichiers `1.png` et `2.png` (mêmes images, gardés dans `src/assets/documents/` mais non publiés) ;
  7. applis Wix « ShoutOut » (aucun contenu visible).
- Les trois 🔁 notables : iframe Google Maps → MapLibre, émojis retirés du texte « Le menu », handle Instagram imprimé → lien.
- Plats retranscrits : **53** en cuisine, **22** vins, **40** boissons.
