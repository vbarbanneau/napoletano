import { getCollection, getEntry } from "astro:content";

export async function getInfos() {
  const entree = await getEntry("infos", "restaurant");
  if (!entree) throw new Error("src/content/infos.yaml : clé « restaurant » introuvable");
  return entree.data;
}

export async function getHoraires() {
  const entree = await getEntry("horaires", "semaine");
  if (!entree) throw new Error("src/content/horaires.yaml : clé « semaine » introuvable");
  return entree.data;
}

export async function getCarte() {
  const categories = await getCollection("carte");
  return categories.sort((a, b) => a.data.ordre - b.data.ordre);
}

export type Infos = Awaited<ReturnType<typeof getInfos>>;
export type Horaires = Awaited<ReturnType<typeof getHoraires>>;
export type Categorie = Awaited<ReturnType<typeof getCarte>>[number];
