# Journal des décisions

Une ligne par décision, avec sa raison. Ordre chronologique.

## Phase 1 : contenu

- Aspiration de l'ancien site par script (`scripts/crawl.mjs`, Playwright) plutôt qu'à la main : rejouable, et le HTML brut reste dans `_source/` comme preuve.
- Photos téléchargées en version originale Wix (jusqu'à 5184 px), puis réduites à 2400 px : la source reste nette et le dépôt reste léger.
- Carte retranscrite en YAML, plat par plat, depuis les deux images PNG : texte lisible, indexable et imprimable ; les PNG ne sont plus publiés.
- Cuisine prise sur la page MENU, vins et boissons sur le PDF d'avril 2025 : la page MENU est plus récente, et le PDF est la seule source des boissons ; les écarts sont listés dans `TODO-CONTENU.md` (point 1).
- Orthographe des intitulés corrigée (Focaccina, Taleggio, Panna cotta…) mais jamais les prix : liste complète dans `CONTENT-INVENTORY.md`.
- Émojis retirés du texte « Le menu » : la charte n'en utilise aucun ; le texte reste mot pour mot.
- Bandeaux défilants « CUCINA ITALIANA / NAPOLETANO » écartés : animation en boucle contraire à la règle du mouvement rare ; les deux mots restent en titres.

## Phase 2-3 : direction artistique et accueil

- Palette tirée de la salle (marine des murs, rouge et jaune des assiettes peintes, marbre des tables) : le site ressemble au lieu.
- Fraunces pour les titres (déjà la police de la citation sur l'ancien site) et Instrument Sans pour le texte, plutôt qu'Inter (plus chaleureuse) ; toutes deux servies localement par Fontsource (pas de CDN Google Fonts).
- Hero sur la même photo que l'ancien site (salle aux assiettes murales) : c'est l'image la plus identifiable du lieu.
- Galerie Embla glissable, jamais en défilement automatique ; agrandissement PhotoSwipe : contrôle laissé au visiteur.
- Statut « Ouvert maintenant / Fermé » calculé dans le navigateur en heure de Paris, depuis `horaires.yaml` : une seule source pour les horaires.
- Barre basse mobile « Appeler · Itinéraire · Réserver » : ce sont les trois gestes d'un client sur téléphone.

## Phase 4 : pages intérieures

- Plan de `/contact` en MapLibre + OpenFreeMap au lieu de l'iframe Google Maps : aucun traceur ; le lien « Itinéraire » vers Google Maps reste.
- Plan chargé seulement à l'approche (IntersectionObserver), avec un repli statique (adresse, liens OpenStreetMap et Itinéraire) : MapLibre (1,1 Mo brut, 294 Ko en gzip, plus son worker) ne pèse ni sur les autres pages ni sur le haut de `/contact`.
- Module Zenchef gardé tel quel et chargé seulement sur `/reservation`, avec un vrai rechargement de page : le script tiers ne s'initialise qu'au chargement complet.
- Lien direct `bookings.zenchef.com` et téléphone affichés sous le module : la réservation reste possible si le script tiers est bloqué.
- Page `/galerie` ajoutée : l'ancien carrousel de 18 photos méritait une page ; les photos ne sont pas toutes visibles dans le carrousel de l'accueil.
- Redirections des anciennes adresses Wix (`/about`, `/blank`…) : les liens partagés et les résultats Google restent valides.
- Feuille d'impression pour `/carte` : la carte s'imprime en noir sur blanc, sans en-tête ni pied de page.

## Phase 5 : mouvement et finitions

- GSAP (ScrollTrigger, SplitText) et Lenis, chargés seulement sans `prefers-reduced-motion` : quatre animations signature, coupées pour qui le demande.
- Animations limitées aux éléments sous la ligne de flottaison à l'arrivée : ce qui est déjà à l'écran n'est jamais masqué puis rejoué (ni clignotement, ni LCP retardé).
- États de départ posés en JavaScript seulement : sans JS, tout le texte et toutes les photos restent visibles.
- Modules de page rattachés à une « génération » : un module qui finit de charger après une navigation est nettoyé aussitôt.
- Biome n'analyse plus les fichiers Markdown : son formateur aplatissait le front matter YAML des pages de contenu.
- Icônes Lucide limitées à la liste utilisée (`astro.config.mjs`) : le reste du jeu n'est pas embarqué.

## Phase 6 : audit et corrections

- Script `scripts/audit.mjs` unique (liens, axe, captures, Lighthouse, astro check, Biome) qui écrit `docs/AUDIT.md` : les chiffres du rapport sont rejouables et jamais recopiés à la main.
- axe passé aussi avec les animations actives : SplitText posait un `aria-label` sur des `<p>` (interdit), invisible dans la passe sans animation ; corrigé avec `aria: "none"` (découpe en lignes seulement, le texte reste lisible tel quel).
- Jours de fermeture du tableau des horaires en `italic opacity-75` au lieu de `opacity-60` : contraste insuffisant.
- Titre du hero animé par glissement seul, sans partir de l'opacité zéro : Chrome ne compte le LCP qu'une fois l'élément visible (1332 ms mesurés avec le fondu, 116 ms sans, en local).
- Feuille de style MapLibre importée en `?url` et ajoutée par le script du plan : Astro la remontait sinon dans le `<head>` de toutes les pages, où elle bloquait l'affichage.
- Modules galerie et mouvement chargés après l'événement `load` et un temps mort du navigateur : ils ne concurrencent plus le premier affichage.
- Photos en qualité 55 (60 pour l'image prioritaire) et largeurs 480 à 2400 px : poids divisé sans perte visible sur les captures ; la largeur 1440 sert les téléphones à forte densité.
- Monogramme du masque CSS en WebP 160 px (11 Ko au lieu de 55 Ko) : il est affiché à moins de 80 px.
- Titres d'accueil et de pages plafonnés selon la largeur d'écran : « Saint-Sylvestre » et « NAPOLETANO » débordaient de 2 px à 360 px.
- Police Fraunces italique préchargée comme les deux autres : utilisée dès le hero (devise), elle était découverte tard et retardait le premier affichage une fois sur deux ; la LCP Lighthouse de l'accueil oscillait entre 911 ms et 3026 ms selon la passe, et vaut 910 à 913 ms sur 4 passes après correction.
- Polices non sous-ensemblées ni figées sur un axe : le gain mesuré (≈ 1 Ko en sous-ensemble, 8 à 10 Ko en réduisant l'axe `opsz`) ne valait pas la perte de rendu aux petites tailles.
- axe attend la fin des animations d'entrée avant d'analyser : un bouton du hero saisi en plein fondu (contraste partiel) était signalé, alors que son état final passe AA.
- Icône du menu mobile en SVG intégré (`is:inline`) plutôt qu'en `<use>` : Chromium la rendait en marine sur le hero dans les captures pleine page, alors que sa couleur calculée était bien claire.
- Reste visible seulement dans les captures pleine page : la barre mobile fixe apparaît au milieu de la page, et la navigation de `/carte` est défilée vers « Bevande ». Les deux sont dus à la fenêtre agrandie à toute la hauteur pendant la capture ; à 390 × 844, la navigation reste au début et la barre en bas d'écran.
- LCP Lighthouse encore bimodale après le préchargement, sans action raisonnable restante : sur 6 passes de `/carte`, 5 donnent 1059 à 1074 ms et 1 donne 2408 ms, pour le même élément (le chapeau de la carte), le même réseau et une FCP identique (1058 ms). Dans la passe lente, l'horodatage de la LCP dépasse celui de la FCP de 1 µs (270781885294 contre 270781885293). Or Lantern (`LargestContentfulPaint.js` de `@paulirish/trace_engine`) ne réutilise l'estimation de la FCP que si les deux sont strictement égaux ; sinon il compte comme bloquant tout ce qui a fini avant la peinture, dont les 180 Ko de polices. Dans le navigateur, le texte est peint dès la première image (LCP observée = FCP observée). Supprimer l'italique de la devise du hero ferait gagner environ 80 Ko : on ne retire pas un élément de la charte pour un artefact de mesure. Les chiffres de `AUDIT.md` restent ceux mesurés.

## Retouches après relecture

- Logotype « NAPOLETANO » remis dans sa police d'origine, Barlet, à la demande du client : la Fraunces ne ressemblait plus au logo. Le fichier vient de Wix (`static.wixstatic.com/ufonts/ab220e_…`), où le propriétaire l'avait importé ; il pèse 4,5 Ko et il est préchargé, puisque le titre du hero est l'élément LCP.
- Barlet en graisse normale, pas en gras : l'ancien site la demandait en 700 alors qu'elle n'a qu'une graisse, et Chrome fabriquait un faux gras ; c'est ce faux gras qui dessinait un double contour autour des O. La carte imprimée, elle, utilise la graisse normale avec des O pleins : on suit la carte.
- Devise du logo laissée en Instrument Sans espacée : l'original est en Sackers Gothic (Monotype), une police commerciale dont la licence web n'est pas établie.
- LCP Lighthouse de l'accueil à 2785 ms dans l'audit après ce changement (2 passes sur 3), au lieu de 910 ms : même artefact de Lantern que pour `/carte` (LCP observée = FCP observée, horodatages séparés de 1 µs). Contre-mesure sur 6 passes chacune : avec Barlet, 4 passes vers 915 ms et 2 à 2789 ms ; sans Barlet (version précédente, rebâtie), 3 vers 915 ms et 3 entre 2711 et 2785 ms. La LCP observée reste sous 300 ms dans les deux cas : la police n'y est pour rien.
