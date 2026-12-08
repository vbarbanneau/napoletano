# Napoletano : site du restaurant

Refonte du site de Napoletano, restaurant italien au 44 rue Mirabeau à Deauville (ancien site Wix : <https://www.napoletanodeauville.com/>).
Site statique Astro : aucune base de données, aucun compte. Tout le contenu se modifie dans des fichiers texte de `src/content/`.

## Installer

Il faut Node.js 22 ou plus récent.

```sh
npm install
```

## Travailler en local

```sh
npm run dev
```

Le site s'ouvre sur <http://localhost:6660/>. Chaque fichier enregistré met la page à jour aussitôt.

## Modifier le contenu

### La carte

Une rubrique = un fichier dans `src/content/carte/` (`01-antipasti.yaml`, `04-pizza-napoletana.yaml`, `10-vini.yaml`…).
Le numéro du nom de fichier n'a pas d'effet : c'est le champ `ordre` qui fixe la position de la rubrique.

Pour ajouter une pizza, copier un bloc et changer les valeurs :

```yaml
plats:
  - nom: Margherita
    prix: "12"
    description: Tomates des Pouilles, Mozzarella fior di latte, huile d’olive basilic, parmesan DOP
  - nom: Nouvelle pizza   # ← ajout
    prix: "15"
    description: Ingrédients, séparés par des virgules
```

- Mettre toujours le prix entre guillemets, sans le signe € (le site l'ajoute).
- Pour les vins servis au verre et en bouteille, la rubrique déclare ses `colonnes` (par exemple `["15 cl", "75 cl"]`) et chaque prix devient une liste : `prix: ["7", "32"]`. Mettre `~` si un format n’existe pas (exemple : `prix: [~, "28"]`, vin servi seulement en bouteille).
- Pour retirer un plat, supprimer son bloc (les trois lignes).

Le PDF téléchargeable est `public/documents/carte-napoletano-avril-2025.pdf`. Pour le remplacer, déposer le nouveau fichier dans `public/documents/`, puis mettre à jour le nom, le libellé et le poids dans `src/pages/carte.astro` (constante `PDF`).

### Les horaires

Fichier `src/content/horaires.yaml`. Il alimente l'accueil, le contact, le pied de page, la pastille « Ouvert maintenant » et les données Google.

```yaml
semaine:
  services:
    - nom: Déjeuner
      debut: "12:00"
      fin: "14:30"
    - nom: Dîner
      debut: "19:00"
      fin: "22:30"
  joursFermes: [mercredi]
  exceptions:
    - date: "2026-12-24"        # fermeture exceptionnelle
      ferme: true
      note: Fermeture exceptionnelle
    - date: "2026-12-31"        # horaires spéciaux ce jour-là
      services: [{ debut: "19:00", fin: "23:59" }]
```

### Les informations générales

Fichier `src/content/infos.yaml` : téléphone, adresse, Instagram, identifiant Zenchef, etc.
Les textes des pages (à propos, Saint-Sylvestre, mentions légales, confidentialité) sont dans `src/content/pages/*.md`.

### Les photos

1. Déposer la photo en JPEG dans `src/assets/photos/`, avec un nom en minuscules et des tirets, par exemple `four-a-bois.jpg`. Le format d'origine suffit (2400 px de large au plus est idéal) : le site produit lui-même les versions AVIF et WebP de chaque taille.
2. Dans `src/lib/photos.ts`, ajouter son texte alternatif (ce que montre la photo) dans `ALTS` :

   ```ts
   "four-a-bois": "Le four à bois du Napoletano, pizza en train de cuire",
   ```

3. Pour la montrer dans la galerie, ajouter `"four-a-bois"` à la liste `GALERIE` du même fichier, à la place voulue.

## Construire le site

```sh
npm run build     # produit le site final dans dist/
npm run preview   # sert dist/ sur http://localhost:6660/ pour le vérifier
```

Le dossier `dist/` contient des fichiers statiques à copier chez n'importe quel hébergeur. Il inclut des redirections depuis les anciennes adresses Wix (`/about`, `/blank`…).

## Aperçu en ligne (GitHub Pages)

```sh
npm run publier:apercu
```

Construit le site sous `/napoletano/`, chiffre chaque page HTML avec un mot de passe ([StatiCrypt](https://github.com/robinmoisson/staticrypt) 3.5.4) et pousse le résultat sur la branche `gh-pages`. L'aperçu est visible sur <https://vbarbanneau.github.io/napoletano/>, **après saisie du mot de passe**. Il n'est pas indexé par les moteurs de recherche (`noindex` et `robots.txt` fermé) et n'a pas les redirections Wix.

- Le mot de passe est lu dans `%USERPROFILE%\.sites-apercus\napoletano.txt`. Il n'est jamais dans le dépôt.
- L'écran de mot de passe est `scripts/apercu-protege.html`. « Se souvenir de moi » (coché par défaut) évite de le ressaisir sur les autres pages.
- Les CSS, scripts et images ne sont pas chiffrés : ils restent lisibles par qui connaît leur adresse.
- `npm run publier:apercu -- --local` prépare l'aperçu chiffré dans `_apercu/` sans le publier.
- `.staticrypt.json` contient le sel du chiffrement (pas un secret) : le garder fixe évite de redemander le mot de passe après chaque publication.

Dans le code, un lien interne passe toujours par `lien("/chemin")` (`src/lib/liens.ts`), sinon il casse sur l'aperçu.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Construction du site dans `dist/` |
| `npm run preview` | Sert le site construit |
| `npm run check` | Vérification des types et des contenus (`astro check`) |
| `npm run lint` | Vérification du code (Biome) |
| `npm run format` | Mise en forme automatique du code (Biome) |
| `npm run audit` | Audit complet du site construit : liens, axe, captures, Lighthouse ; résultats dans `docs/AUDIT.md` (lancer `npm run build` avant) |
| `npm run publier:apercu` | Publie l'aperçu sur GitHub Pages (branche `gh-pages`) |
| `npm run crawl` | Ré-aspire l'ancien site Wix dans `_source/` (sert seulement à l'inventaire) |

## Documents

- `docs/TODO-CONTENU.md` : les questions pour le propriétaire (informations manquantes), par ordre d'importance.
- `docs/CONTENT-INVENTORY.md` : tout le contenu de l'ancien site et où il se trouve dans le nouveau.
- `docs/DESIGN.md` : direction artistique (couleurs, typographie, mouvement).
- `docs/JOURNAL.md` : les décisions prises et leur raison.
- `docs/AUDIT.md` : les derniers résultats mesurés.
- `docs/captures/` : captures de l'ancien site (`ancien/`) et du nouveau (`nouveau/`).
