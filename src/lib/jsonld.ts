import type { Horaires, Infos } from "./donnees";
import { openingHoursSpecification } from "./horaires";
import { lien } from "./liens";

export function jsonLdRestaurant(infos: Infos, horaires: Horaires, site: URL, image?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "@id": new URL(lien("/#restaurant"), site).href,
    name: infos.nom,
    description: infos.descriptionCourte,
    servesCuisine: ["Italienne", "Pizza napolitaine"],
    url: new URL(lien("/"), site).href,
    telephone: infos.telephoneInternational,
    ...(infos.email ? { email: infos.email } : {}),
    ...(image ? { image } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: infos.adresse.rue,
      postalCode: infos.adresse.codePostal,
      addressLocality: infos.adresse.ville,
      addressCountry: infos.adresse.pays,
    },
    geo: { "@type": "GeoCoordinates", latitude: infos.geo.lat, longitude: infos.geo.lng },
    openingHoursSpecification: openingHoursSpecification(horaires),
    hasMenu: new URL(lien("/carte"), site).href,
    acceptsReservations: infos.reservation.url,
    sameAs: infos.instagram ? [infos.instagram] : undefined,
  };
}

type PlatLd = { nom: string; prix: string | (string | null)[]; description?: string; detail?: string };
type RubriqueLd = { titre: string; plats?: PlatLd[]; sousSections?: { titre: string; plats: PlatLd[] }[] };

/** Prix numériques d'une ligne de carte (« 9/12 », « 5 - 10 », [« 6 », « 26 »] → plusieurs offres). */
function offres(prix: PlatLd["prix"]) {
  const valeurs = (Array.isArray(prix) ? prix : [prix])
    .flatMap((p) => (p ? p.split(/[-/]/) : []))
    .map((p) => p.trim().replace(",", "."))
    .filter((p) => /^\d+(\.\d+)?$/.test(p));
  return valeurs.map((price) => ({ "@type": "Offer", price, priceCurrency: "EUR" }));
}

function elements(plats: PlatLd[]) {
  return plats.map((p) => ({
    "@type": "MenuItem",
    name: p.nom,
    ...(p.description || p.detail ? { description: p.description ?? p.detail } : {}),
    offers: offres(p.prix),
  }));
}

export function jsonLdMenu(rubriques: RubriqueLd[], site: URL) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": new URL(lien("/carte#menu"), site).href,
    name: "La carte du Napoletano",
    inLanguage: "fr",
    hasMenuSection: rubriques.map((r) => ({
      "@type": "MenuSection",
      name: r.titre,
      ...(r.plats ? { hasMenuItem: elements(r.plats) } : {}),
      ...(r.sousSections
        ? {
            hasMenuSection: r.sousSections.map((s) => ({
              "@type": "MenuSection",
              name: s.titre,
              hasMenuItem: elements(s.plats),
            })),
          }
        : {}),
    })),
  };
}
