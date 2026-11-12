import { fr } from "./typo-fr.mjs";

/** « 12 » → « 12 € » ; « 5 - 10 » → « 5 – 10 € » ; « 9/12 » → « 9 / 12 € ». Le prix lui-même n'est jamais modifié. */
export function prixAffiche(prix: string | null | undefined) {
  if (!prix) return "";
  const p = prix
    .trim()
    .replace(/\s*-\s*/g, " – ")
    .replace(/\s*\/\s*/g, " / ");
  return /€$/.test(p) ? p : `${p} €`;
}

/** Version lue par les lecteurs d'écran : « 12 euros ». */
export function prixLu(prix: string | null | undefined) {
  if (!prix) return "";
  return `${prix
    .replace(/\s*-\s*/g, " à ")
    .replace(/\s*\/\s*/g, " ou ")
    .replace(/€$/, "")} euros`;
}

export { fr };
