// Typographie française : espace fine insécable (U+202F) avant ; ! ? et à l'intérieur des guillemets,
// espace insécable (U+00A0) avant les deux-points, et entre un nombre et « € » ou une unité courte.
const FINE = "\u202F";
const INSECABLE = "\u00A0";

/** @param {string} texte */
export function fr(texte) {
  if (!texte) return texte;
  return texte
    .replace(/[ \u00A0]([;!?])/g, `${FINE}$1`)
    .replace(/(\S) :(?=\s|$)/g, `$1${INSECABLE}:`)
    .replace(/« ?/g, `«${FINE}`)
    .replace(/ ?»/g, `${FINE}»`)
    .replace(/(\d) (€|cl|gr|g|kg|cm)(?=[\s,.;)]|$)/g, `$1${INSECABLE}$2`);
}
