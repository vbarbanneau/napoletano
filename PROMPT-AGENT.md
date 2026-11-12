# Mission : refonte haut de gamme d'un site existant

> - `URL_DU_SITE` = **https://www.napoletanodeauville.com/** (site Wix, titre « ACCUEIL | NAPOLETANO | RESTAURANT ITALIEN DEAUVILLE »)
> - `NOM` = **Napoletano**, restaurant italien à Deauville
>
> Le dossier de travail est la racine de ce dépôt (Windows, PowerShell et Git Bash disponibles).

---

## 1. Rôle et résultat attendu

Tu es un développeur front-end senior et un directeur artistique. Tu refais entièrement le site de `NOM` (`URL_DU_SITE`) pour proposer au propriétaire une version nettement meilleure.

Le résultat attendu, dès cette première session :

1. **Tout le contenu du site actuel est repris** : textes, carte et prix, horaires, adresse, contacts, photos, liens, mentions légales. Rien n'est perdu, et rien n'est inventé.
2. **Un nouveau site haut de gamme** tourne en local, avec rechargement à chaud. Le propriétaire du dossier suit le rendu en temps réel pendant que tu travailles.
3. Le site est **rapide, accessible, bien référencé et responsive** (du 360 px au 2560 px).
4. **Une documentation courte** : comment lancer le site, modifier la carte et les horaires, et la liste de ce qui manque.

Ne t'arrête pas pour demander une validation intermédiaire. Avance de bout en bout et fais un point bref à chaque fin de phase (section 7). Bloque seulement si `URL_DU_SITE` est vide ou injoignable.

---

## 2. Règles absolues

- **Aucun contenu inventé** : pas de faux avis, de récompenses, de chiffres, de prix, d'horaires, d'allergènes, de « depuis 19xx » ni de citations. Toute information absente du site actuel devient un marqueur `TODO(contenu): …` visible dans le code et listé dans `docs/TODO-CONTENU.md`. À l'écran, mets un emplacement sobre et neutre, jamais du lorem ipsum.
- **Prix, intitulés de plats et horaires repris mot pour mot.** Tu peux corriger une faute d'orthographe évidente, mais note chaque correction dans l'inventaire.
- **Pas de photo de banque d'images ni d'image générée par IA.** Utilise les photos du site actuel. Si elles sont trop petites ou trop peu nombreuses, mets la meilleure en valeur et note le besoin dans `TODO-CONTENU.md` (« shooting photo recommandé : … »).
- **Pas d'image chargée depuis l'ancien site** : tout est téléchargé, optimisé et servi en local.
- **Aucun traceur ni service tiers inutile** : pas de Google Fonts en CDN, d'Analytics ni de pixel. Sans traceur, il n'y a pas besoin de bandeau cookies.
- **Aucun déploiement, aucun compte externe, aucun push.** Tout reste en local. Mets un `git init` dans le dossier et fais des commits locaux aux jalons. N'ajoute pas de remote.
- **Aucune donnée privée** : la seule source est le site public `URL_DU_SITE`, plus ses PDF et ses pages liées.
- **Pas de copie du dépôt ni de fichier temporaire dans `%TEMP%`** ou `/tmp`. Tout reste dans le dossier du projet.
- **Système de réservation** : si le site actuel utilise un service de réservation (TheFork, Zenchef, Guestonline, Resy, téléphone…), garde exactement ce service et son lien. N'en invente pas d'autre et ne code pas de faux formulaire. Un formulaire de contact sans serveur devient un lien `mailto:` ou `tel:`.

---

## 3. Stack imposée

Installe la **dernière version stable** de chaque paquet, **épinglée exactement** (`npm i -E`, pas de `^`). Vérifie la version de Node (LTS ≥ 22) avant de commencer.

| Rôle | Choix | Pourquoi |
|---|---|---|
| Framework | **Astro** (TypeScript `strict`) | Site vitrine statique, zéro JS par défaut, îlots seulement où il faut, serveur de dev avec rechargement à chaud. |
| Styles | **Tailwind CSS v4** via `@tailwindcss/vite`, avec les design tokens dans `@theme` | Tokens centralisés, pas de CSS mort. |
| Animations | **GSAP** (ScrollTrigger, SplitText ; tous les plugins sont gratuits) | Animations au scroll précises et performantes. |
| Défilement | **Lenis**, branché sur le ticker GSAP | Défilement doux sans bloquer le scroll natif. |
| Transitions de page | **View Transitions d'Astro** (`<ClientRouter />`) | Navigation fluide entre les pages. |
| Polices | **Fontsource**, variables et auto-hébergées | Conforme au RGPD, pas d'appel à Google. |
| Images | **`astro:assets`** avec sharp : AVIF et WebP, `srcset` et dimensions explicites | LCP et CLS maîtrisés. |
| Galerie | **Embla Carousel** pour les carrousels et **PhotoSwipe 5** pour l'agrandissement | Légers, accessibles, gestes tactiles. |
| Icônes | **astro-icon** et `@iconify-json/lucide` | Icônes SVG intégrées dans le HTML, sans police d'icônes. |
| Carte | **MapLibre GL JS** avec les tuiles **OpenFreeMap** (sans clé), chargée seulement quand elle devient visible ; lien « Itinéraire » de secours | Carte stylée aux couleurs du site, sans clé ni traceur Google. |
| Contenu | **Content Collections** d'Astro avec des schémas Zod (carte, horaires, infos, pages) | La carte et les horaires se modifient dans des fichiers de données, sans toucher au code. |
| SEO | `@astrojs/sitemap`, JSON-LD `Restaurant` (avec `Menu`, `openingHoursSpecification`, `address`, `geo`), Open Graph, `robots.txt` | Résultats enrichis sur Google. |
| Qualité | **Biome** (lint et format), **Playwright** (aspiration et captures), **@axe-core/playwright** (accessibilité), **Lighthouse** en CLI | Vérifications automatiques, pas seulement à l'œil. |

N'ajoute aucune autre librairie sans une vraie raison. Si tu en ajoutes une, justifie-la en une ligne dans `docs/DESIGN.md`.

---

## 4. Déroulé

### Phase 0 : mise en place
- Vérifie Node et npm, lance `git init`, puis crée l'arborescence :

```
napoletano-site/
  _source/            # aspiration de l'ancien site (pages/, images/, pdf/, captures/), dans .gitignore sauf l'inventaire
  scripts/            # crawl.mjs, capture.mjs, audit.mjs
  src/content/        # carte, horaires, infos, pages (données éditables)
  src/components/  src/layouts/  src/pages/  src/styles/
  docs/               # DESIGN.md, CONTENT-INVENTORY.md, TODO-CONTENU.md, JOURNAL.md, captures/
```

### Phase 1 : aspirer et inventorier le site actuel
- Écris `scripts/crawl.mjs` avec Playwright (Chromium), parce que le site peut être rendu en JavaScript (Wix, Squarespace, WordPress plus constructeur de pages).
  - Pars de `URL_DU_SITE`, de `/sitemap.xml` s'il existe et de tous les liens internes. Respecte `robots.txt` et fais 1 requête par seconde au maximum.
  - Sur chaque page, fais défiler jusqu'en bas pour déclencher le chargement différé. Enregistre le HTML rendu, le texte converti en Markdown (avec `turndown`) et une capture pleine page en 390 px et en 1440 px.
  - Télécharge chaque image dans sa **plus grande variante** (lis `srcset` et `background-image`). Télécharge aussi chaque **PDF** : une carte de restaurant est souvent en PDF. Extrais-en le texte.
  - **Le site est sur Wix** : utilise `/sitemap.xml`, qui est un index de sous-sitemaps à parcourir. Les images sont servies par `static.wixstatic.com/media/<id>.<ext>/v1/fill/...`. Retire tout ce qui suit `/v1/` pour obtenir le fichier original en pleine résolution. Ignore les URL `?lightbox=`, interdites par le `robots.txt`. Les galeries Wix (pro-gallery) et les menus Wix Restaurants sont rendus en JavaScript : attends leur affichage complet, puis ouvre chaque onglet ou catégorie de la carte avant d'extraire le texte.
  - Relève les intégrations : widget de réservation, Instagram, carte, vidéos, liens vers les réseaux sociaux, plateformes de livraison.
  - Relève l'identité visuelle : logo (en SVG si possible), couleurs dominantes et polices utilisées.
- Produis `docs/CONTENT-INVENTORY.md`. Pour chaque page de l'ancien site, liste chaque bloc de contenu, chaque image et chaque lien, puis indique **où il se retrouve dans le nouveau site**. Ce tableau de correspondance prouve que rien n'est perdu.
- Ce qui n'existe pas encore mais qu'un site de restaurant haut de gamme devrait avoir (allergènes, accès, parking, etc.) va dans `docs/TODO-CONTENU.md`, sous forme de questions à poser au propriétaire.

### Phase 2 : direction artistique
Écris `docs/DESIGN.md` (une page au maximum) **avant** de coder les composants :
- **Concept** en deux phrases, tiré du lieu réel. Par exemple, pour une pizzeria napolitaine à Deauville : le savoir-faire napolitain (four, pâte, produits) rencontre le chic balnéaire normand. Adapte ce concept à ce que montre vraiment le site.
- **Palette** de 5 à 7 tokens, dérivée du logo et des photos existantes, avec des contrastes AA vérifiés. Fonds chauds plutôt que blanc pur et noir pur.
- **Typographie** : un couple titre éditorial (serif à caractère, variable) et texte (grotesque lisible). Définis une échelle fluide en `clamp()`. Respecte la typographie française : espaces insécables avant `; : ! ?`, guillemets « », `lang="fr"`.
- **Grille et rythme** : 12 colonnes, marges généreuses, espacement vertical sur une échelle fixe.
- **Principes de mouvement** : 3 ou 4 animations signature au maximum, toujours au service du contenu (révélation des titres avec SplitText, images qui se dévoilent avec un `clip-path` au scroll, en-tête qui se compacte, transitions de page). Durées de 0,6 à 1,2 s, courbes `expo.out` ou `power3.out`.
- **Composants clés** : hero, section carte, bloc horaires, galerie, pied de page.

### Phase 3 : squelette et serveur de dev
- Initialise Astro avec toute la stack. Lance **`npm run dev -- --host`** en tâche de fond, **dès maintenant**, et laisse-le tourner pendant toute la session.
- Donne l'URL locale (par défaut `http://localhost:4321`). Si l'environnement le permet (aperçu T3), ouvre-la.
- Construis d'abord la mise en page, l'en-tête, le pied de page et les tokens, puis une page d'accueil avec le vrai contenu, pour qu'un premier rendu soit visible vite. Ensuite, avance **une section à la fois** : chaque modification doit apparaître dans le navigateur ouvert.

### Phase 4 : les pages
Reprends toute l'arborescence de l'inventaire. Tu peux la réorganiser si c'est plus clair, en mettant la correspondance à jour. Pour un restaurant, l'ensemble attendu est :
- **Accueil** : hero plein écran avec la meilleure photo, la promesse, l'appel à l'action « Réserver » (le service existant) et l'appel « Voir la carte ». Puis quelques extraits de la carte, l'histoire ou le savoir-faire, la galerie, les horaires et l'accès.
- **La carte** : générée depuis `src/content/carte`. Catégories avec navigation collante, prix alignés, mentions végétarien et allergènes **seulement si elles existent dans la source**, et lien vers le PDF d'origine s'il y en a un. La carte doit rester lisible et imprimable (feuille de style `print`).
- **Le lieu / L'histoire**, **Galerie**, **Infos pratiques et contact** (horaires depuis les données, carte MapLibre, liens `tel:`, `mailto:` et itinéraire), **Réservation** si c'est une page dans l'ancien site, **Mentions légales** reprises de l'existant, **404** soignée.
- **L'en-tête** affiche un bouton « Réserver » sur toutes les pages. **Sur mobile**, ajoute une barre d'action basse avec « Appeler », « Itinéraire » et « Réserver ».
- **« Ouvert maintenant / Fermé »** est calculé côté client depuis les horaires, dans le fuseau `Europe/Paris`.

### Phase 5 : finitions et mouvement
- Mets en place les animations signature de `DESIGN.md`, avec Lenis et GSAP synchronisés. Nettoie les ScrollTrigger à chaque transition de page (`astro:before-swap` et `astro:page-load`).
- **`prefers-reduced-motion`** : coupe Lenis, SplitText et les animations au scroll. Le contenu reste entièrement visible.
- **Sans JavaScript**, tout le contenu reste lisible : aucun texte n'est caché par défaut en attendant une animation.
- Ajoute les états de survol et de focus partout, un focus visible au clavier, et un lien d'évitement « Aller au contenu ».
- Soigne les détails qui font le haut de gamme : alignements optiques, césures (`text-wrap: balance` pour les titres, `pretty` pour les paragraphes), images avec un fond flou (LQIP) pendant le chargement, favicon et icônes d'application dérivés du logo, et une image Open Graph par page.

### Phase 6 : vérifications (obligatoires avant de dire « fini »)
Écris `scripts/audit.mjs` et lance-le contre `npm run build && npm run preview` :
- **Captures Playwright** de chaque page en 360, 390, 768, 1024, 1440 et 1920 px, dans `docs/captures/nouveau/`. Mets-les à côté des captures de l'ancien site (`docs/captures/ancien/`). **Regarde-les vraiment** et corrige tout débordement, chevauchement, texte coupé ou défilement horizontal.
- **axe-core** : 0 violation `serious` ou `critical` sur toutes les pages.
- **Lighthouse mobile** sur l'accueil et la carte : au moins 95 en Performance, Accessibilité, Bonnes pratiques et SEO. LCP sous 2,0 s, CLS sous 0,05, et au plus 80 Ko de JS compressé sur l'accueil, carte MapLibre exclue.
- **Liens** : aucun lien interne cassé, et tous les liens externes de l'inventaire sont présents.
- **Correspondance** : relis `CONTENT-INVENTORY.md` ligne par ligne. Chaque élément de l'ancien site est soit présent dans le nouveau, soit explicitement écarté avec sa raison.
- Lance `astro check` et Biome : 0 erreur.

Si un seuil n'est pas atteint, corrige le problème et relance. Si tu ne peux vraiment pas l'atteindre, dis-le avec le chiffre mesuré. N'arrondis jamais un résultat.

### Phase 7 : livraison
- **`README.md`** en français, court : lancer le site (`npm install`, `npm run dev`), modifier la carte, les horaires et les photos (quels fichiers, avec un exemple), construire le site (`npm run build`) et la liste des commandes.
- **`docs/JOURNAL.md`** : les décisions prises et leur raison, en une ligne chacune.
- **`docs/TODO-CONTENU.md`** : les questions pour le propriétaire, par ordre d'importance.
- Un commit local par jalon, avec des messages clairs en français.
- **Le serveur de dev reste lancé** à la fin. Donne son URL.

---

## 5. Ce qui distingue un site haut de gamme d'un modèle

À faire :
- La photo et la nourriture sont les héroïnes. Grandes images, beaucoup d'air, peu de mots par écran.
- Une typographie qui a du caractère, avec de vrais contrastes d'échelle entre titres et texte.
- Des mises en page éditoriales : blocs asymétriques, débords d'images, légendes.
- Un mouvement rare et précis : chaque animation a une raison d'être.
- Les informations utiles (horaires, téléphone, réserver, adresse) se trouvent en moins de 2 secondes sur mobile.

À éviter :
- Les sections empilées en cartes identiques façon modèle SaaS, les dégradés violets, les ombres partout et les émojis.
- Un carrousel automatique dans le hero, la vidéo ou le son en lecture automatique, le scroll qui détourne la molette et le parallaxe sur chaque section.
- Les textes creux (« Une expérience culinaire unique ») : n'utilise que les mots du propriétaire.
- Un écran de chargement, ou une animation qui retarde l'accès au contenu.

---

## 6. Environnement Windows

- Utilise le PowerShell 5.1 (pas de `&&`) ou Git Bash. Chemins avec guillemets.
- Lance le serveur de dev en **tâche de fond**, sans bloquer la session, et ne le tue pas entre deux étapes.
- Si le port 4321 est pris, utilise le port suivant et donne la bonne URL.
- Playwright : `npx playwright install chromium` une seule fois.

---

## 7. Format des points d'étape

À la fin de chaque phase, écris 3 à 5 lignes au maximum : ce qui est fait, ce qui est visible à quelle URL, le prochain pas et les éventuels blocages.

Le rapport final contient :
- L'URL locale.
- Le tableau des scores Lighthouse et axe **mesurés**.
- Le nombre d'éléments de l'inventaire repris et le nombre d'éléments écartés, avec leur raison.
- Le nombre de `TODO(contenu)`.
- Les 3 améliorations les plus visibles par rapport à l'ancien site.
- Les chemins de `README.md`, `docs/TODO-CONTENU.md` et `docs/captures/`.
