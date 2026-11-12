import type { Horaires } from "./donnees";

export const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] as const;
const SCHEMA_JOURS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** « 12:00 » → « 12 h », « 14:30 » → « 14 h 30 » (usage français). */
export function heureFr(h: string) {
  const [hh, mm] = h.split(":");
  return mm === "00" ? `${Number(hh)}\u00A0h` : `${Number(hh)}\u00A0h\u00A0${mm}`;
}

export function joursOuverts(h: Horaires) {
  return JOURS.filter((j) => !h.joursFermes.includes(j));
}

/** Résumé des jours : « Tous les jours sauf le mercredi ». */
export function resumeJours(h: Horaires) {
  if (h.joursFermes.length === 0) return "Tous les jours";
  const fermes = h.joursFermes.join(", ").replace(/, ([^,]*)$/, " et $1");
  return `Tous les jours sauf le ${fermes}`;
}

/** Spécification schema.org pour le JSON-LD. */
export function openingHoursSpecification(h: Horaires) {
  const jours = joursOuverts(h).map((j) => SCHEMA_JOURS[JOURS.indexOf(j)]);
  return h.services.map((s) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: jours,
    opens: s.debut,
    closes: s.fin,
  }));
}

/** Données minimales envoyées au script « Ouvert maintenant ». */
export function horairesClient(h: Horaires) {
  return {
    services: h.services.map((s) => [s.debut, s.fin]),
    fermes: h.joursFermes.map((j) => JOURS.indexOf(j)),
    exceptions: h.exceptions,
  };
}
