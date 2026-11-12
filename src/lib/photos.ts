import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ImageMetadata } from "astro";
import sharp from "sharp";

// TODO(contenu): photos horizontales (salle, façade, four) et crédit photo à fournir (point 14).
const fichiers = import.meta.glob<{ default: ImageMetadata }>("/src/assets/photos/*.jpg", { eager: true });

/** Textes alternatifs : description de ce que montre chaque photo de l'ancien site. */
export const ALTS = {
  "salle-assiettes-murales":
    "La salle du Napoletano : mur bleu marine orné d'assiettes peintes et d'un tableau doré, banquette en bois et tables de marbre blanc éclairées à la bougie",
  "salle-banquettes":
    "Banquettes en bois et tables de marbre sous un mur bleu marine décoré d'assiettes peintes",
  "salle-fenetre":
    "Table près de la fenêtre, suspension en verre ciselé et assiettes peintes sur le mur bleu",
  "salle-mur-assiettes":
    "Mur bleu marine couvert d'assiettes peintes de fruits et de motifs, près d'une fenêtre",
  "salle-tableaux": "Deux tableaux dans des cadres dorés au-dessus de banquettes en bois, mur bleu marine",
  "equipe-devanture": "L'équipe du Napoletano assise devant la devanture du restaurant, en noir et blanc",
  "antipasti-di-verdura":
    "Antipasti di verdura : poivrons et aubergines grillés, artichauts et roquette dans une assiette peinte",
  "burrata-tomates-pesto": "Burrata au pesto sur des tomates cerises, dans un bol jaune peint",
  "jambon-parme-burrata": "Assiette de jambon de Parme et burrata au pesto, avec spritz et vin rouge",
  "mozzarella-fritta": "Mozzarella fritta parsemée de parmesan, avec sa sauce tomate",
  "pizza-biere": "Pizza napolitaine aux oignons rouges et bière pression",
  "pizza-diavola": "Pizza diavola : saucisse piquante, oignons rouges et basilic",
  "pizzas-trio": "Pizzas napolitaines vues du dessus sur une table de marbre",
  "pizzas-vue-dessus": "Quatre pizzas napolitaines vues du dessus, dont une à la burrata et une au jambon",
  "table-antipasti": "Table dressée : jambon de Parme, burrata, spritz et vin rouge",
  "table-bresaola-verdura":
    "Table dressée : carpaccio de bresaola à la roquette, antipasti di verdura et burrata",
  "table-pizza-biere": "Pizza, bière et vin rouge sur une table de marbre devant une banquette en bois",
  "table-pizza-spritz": "Pizza margherita, spritz et vin rouge sur une table de marbre",
} as const;

export type NomPhoto = keyof typeof ALTS;

export function photo(nom: NomPhoto): ImageMetadata {
  const f = fichiers[`/src/assets/photos/${nom}.jpg`];
  if (!f) throw new Error(`Photo introuvable : src/assets/photos/${nom}.jpg`);
  return f.default;
}

const cacheLqip = new Map<string, string>();

/** Aperçu flou (LQIP) de 16 px en WebP, intégré en data URI pendant le chargement de l'image. */
export async function lqip(nom: NomPhoto): Promise<string> {
  const deja = cacheLqip.get(nom);
  if (deja) return deja;
  const brut = await readFile(join(process.cwd(), "src/assets/photos", `${nom}.jpg`));
  const petit = await sharp(brut).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  const uri = `data:image/webp;base64,${petit.toString("base64")}`;
  cacheLqip.set(nom, uri);
  return uri;
}

export const GALERIE: NomPhoto[] = [
  "pizzas-vue-dessus",
  "salle-mur-assiettes",
  "burrata-tomates-pesto",
  "table-pizza-spritz",
  "salle-tableaux",
  "pizza-diavola",
  "jambon-parme-burrata",
  "salle-fenetre",
  "mozzarella-fritta",
  "table-bresaola-verdura",
  "pizzas-trio",
  "antipasti-di-verdura",
  "table-antipasti",
  "pizza-biere",
  "salle-banquettes",
  "table-pizza-biere",
  "equipe-devanture",
  "salle-assiettes-murales",
];
