import type { Infos } from "./donnees";

export function adresseUneLigne(i: Infos) {
  return `${i.adresse.rue}, ${i.adresse.codePostal} ${i.adresse.ville}`;
}

/** Lien « Itinéraire » : ouvre l'application de cartes du téléphone (Google Maps sur le web). */
export function lienItineraire(i: Infos) {
  const destination = encodeURIComponent(`${i.nom}, ${adresseUneLigne(i)}`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}

/**
 * Chemin interne préfixé par la base du site : « / » en local et sur le vrai domaine,
 * « /napoletano-site/ » sur l'aperçu GitHub Pages. Toujours passer par ici pour un lien interne.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
export const lien = (chemin: string) => `${BASE}${chemin}`;

/** Chemin de la page courante sans la base, pour comparer avec les liens de navigation. */
export const sansBase = (chemin: string) => chemin.slice(BASE.length) || "/";

/** Vrai sur l'aperçu GitHub Pages (servi sous un sous-dossier) : la page ne doit pas être indexée. */
export const estApercu = BASE !== "";
