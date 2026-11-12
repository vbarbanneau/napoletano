# Direction artistique

## Concept

Une trattoria napolitaine dans une salle bleu marine de Deauville : murs marine, banquettes de bois, tables de marbre blanc et assiettes peintes accrochées au mur. Le site reprend ce décor (bleu nuit, lait chaud, rouge tomate des assiettes) ; les photos sont en très grand et la carte se lit comme un menu imprimé.

## Palette (tokens `@theme`, `src/styles/global.css`)

| Token | Valeur | Origine | Usage | Contraste vérifié (WCAG) |
|---|---|---|---|---|
| `marine` | `#0D3961` | fond de l'ancien site, murs | sections sombres, titres sur clair | 10,70 sur `lait` |
| `nuit` | `#092946` | pied de page de l'ancien site | pied de page, barre mobile | `lait` dessus : 13,40 |
| `lait` | `#F7F3EC` | nappes, assiettes | fond principal (pas de blanc pur) | — |
| `marbre` | `#EAE3D6` | tables de marbre | fonds secondaires, filets | `encre` dessus : 12,78 |
| `encre` | `#16212C` | — | texte courant (pas de noir pur) | 14,74 sur `lait` |
| `pomodoro` | `#B5381F` | rouge des assiettes peintes | accents, prix, bouton « Réserver » | 5,35 sur `lait` ; `lait` dessus : 5,35 |
| `limone` | `#E8C468` | jaune des assiettes | petits accents sur fond marine | 7,06 sur `marine`, 8,84 sur `nuit` |

Toutes les paires utilisées passent AA (≥ 4,5:1) ; `limone` n'est jamais employé sur fond clair.

## Typographie

- **Logotype** : *Barlet*, la police du mot « NAPOLETANO » sur l'ancien site et sur la carte imprimée (fichier de 4,5 Ko repris de Wix, capitales seules, une graisse). Réservée au nom du restaurant : en-tête, hero, pied de page. Toujours en graisse normale, sans gras synthétique.
- **Titres** : *Fraunces Variable* (axes `opsz`, `wght`, `SOFT`, `WONK`). C'est déjà la police de la citation de l'ancien site. Grands titres en graisse 300 à 400, italique pour les mots italiens.
- **Texte** : *Instrument Sans Variable*, une grotesque lisible ; les petites capitales espacées (devise, étiquettes) rappellent la Sackers Gothic de l'ancien logo.
- **Échelle fluide** (360 → 1440 px) : `xs` 0,78→0,83 rem · `sm` 0,88→0,95 · `base` 1→1,125 · `lg` 1,2→1,45 · `xl` 1,5→2,1 · `2xl` 2→3,2 · `3xl` 2,6→5 · `display` 3,4→9,5 rem, chacune en `clamp()`.
- **Règles françaises** : `lang="fr"`, guillemets « », espace fine insécable (U+202F) avant `; ! ?` et insécable avant `:`. La fonction `fr()` (`src/lib/typo-fr.mjs`) les ajoute aux textes venant des données ; les fichiers Markdown les contiennent directement. Titres en `text-wrap: balance`, paragraphes en `pretty`, chiffres tabulaires pour les prix.

## Grille et rythme

12 colonnes, gouttière `clamp(16px, 2vw, 32px)`, marges latérales `clamp(20px, 5vw, 96px)` et largeur maximale de 1600 px. Mises en page asymétriques : l'image déborde sur 7 colonnes, le texte en occupe 4 et une colonne reste vide. Espacement vertical sur l'échelle 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 px ; les sections sont espacées de `clamp(4rem, 3rem + 6vw, 10rem)`.

## Mouvement (4 animations signature, toutes coupées sous `prefers-reduced-motion`)

1. **Titres révélés ligne à ligne** (SplitText, lignes masquées, `yPercent` 105 → 0, 1,1 s `expo.out`, décalage 0,09 s), uniquement sur les grands titres et les phrases d'accroche.
2. **Photos dévoilées** au scroll : `clip-path` de haut en bas (`inset(0 0 100% 0)` vers `inset(0)`) et échelle 1,12 → 1, en 1,3 s `expo.out`.
3. **En-tête qui se compacte** : il est transparent sur le hero, puis passe en fond `lait` et en hauteur réduite après 80 px de scroll (0,6 s).
4. **Transition de page** : fondu avec léger glissement (View Transitions d'Astro, 0,6 s).

Lenis est branché sur le ticker GSAP (molette seulement ; le tactile reste natif, et Lenis s'efface dans PhotoSwipe et le menu mobile). Aucun texte n'est caché sans JavaScript : l'état de départ des animations n'est appliqué que par le script, et seulement aux éléments situés sous la ligne de flottaison à l'arrivée. Ce qui est déjà à l'écran n'est jamais masqué puis rejoué (ni clignotement, ni LCP retardé). Le hero a une entrée en CSS seul (fondu et glissement de 12 px, échelonnés sur 0,3 s) ; son titre, élément LCP, glisse sans partir de l'opacité zéro. GSAP, Lenis et la galerie ne se chargent qu'après l'événement `load`, pendant un temps mort du navigateur. Les petits éléments marqués `data-apparait` apparaissent par lots au scroll.

## Composants clés

- **Hero** : photo plein écran (la salle et ses assiettes murales), monogramme, « Napoletano » en display, devise en capitales espacées, boutons « Réserver » et « Voir la carte ».
- **Section carte** : quelques plats par catégorie, nom à gauche et prix aligné à droite avec des points de conduite, puis un lien vers la carte complète.
- **Bloc horaires** : services et jours en tableau, pastille « Ouvert maintenant / Fermé » calculée dans le fuseau Europe/Paris.
- **Galerie** : carrousel Embla glissable (jamais automatique), agrandissement PhotoSwipe.
- **Pied de page** : fond `nuit`, adresse, téléphone, horaires, liens légaux et crédit HBSTUDIO.
- **En-tête et barre mobile** : bouton « Réserver » sur toutes les pages ; sur mobile, une barre basse « Appeler · Itinéraire · Réserver ».

## Bibliothèques hors stack imposée

- `turndown` (outil de développement) : convertir le HTML aspiré de l'ancien site en Markdown pour l'inventaire et les collections.
- `unpdf` (outil de développement) : extraire le texte du PDF de la carte pendant l'aspiration, sans dépendance native.
- Changement : *Instrument Sans* (Fontsource) remplace *Inter*, installée au départ, pour un texte un peu plus chaleureux. Le rôle reste le même.
