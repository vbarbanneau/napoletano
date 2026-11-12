// « Ouvert maintenant / Fermé », calculé dans le navigateur à l'heure de Paris.
type Exception = { date: string; ferme?: boolean; services?: { debut: string; fin: string }[] };
type Donnees = { services: [string, string][]; fermes: number[]; exceptions: Exception[] };

const NOMS_JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

function maintenantParis(decalageJours = 0) {
  const d = new Date(Date.now() + decalageJours * 86_400_000);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  const jour = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.weekday);
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    jour,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

const enMinutes = (h: string) => {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};
const heureFr = (h: string) => {
  const [hh, mm] = h.split(":");
  return mm === "00" ? `${Number(hh)}\u00A0h` : `${Number(hh)}\u00A0h\u00A0${mm}`;
};

function servicesDuJour(d: Donnees, date: string, jour: number): [string, string][] {
  const ex = d.exceptions.find((e) => e.date === date);
  if (ex?.ferme) return [];
  if (ex?.services) return ex.services.map((s) => [s.debut, s.fin]);
  return d.fermes.includes(jour) ? [] : d.services;
}

export function calculerStatut(d: Donnees) {
  const now = maintenantParis();
  const aujourdhui = servicesDuJour(d, now.date, now.jour);
  for (const [debut, fin] of aujourdhui) {
    if (now.minutes >= enMinutes(debut) && now.minutes < enMinutes(fin)) {
      return { ouvert: true, etat: "Ouvert maintenant", detail: `jusqu’à ${heureFr(fin)}` };
    }
  }
  const prochain = aujourdhui.find(([debut]) => enMinutes(debut) > now.minutes);
  if (prochain) return { ouvert: false, etat: "Fermé", detail: `ouvre à ${heureFr(prochain[0])}` };
  for (let i = 1; i <= 7; i++) {
    const j = maintenantParis(i);
    const s = servicesDuJour(d, j.date, j.jour);
    if (s.length) {
      const quand = i === 1 ? "demain" : NOMS_JOURS[j.jour];
      return { ouvert: false, etat: "Fermé", detail: `ouvre ${quand} à ${heureFr(s[0][0])}` };
    }
  }
  return { ouvert: false, etat: "Fermé", detail: "" };
}

export function afficherStatut() {
  const source = document.getElementById("donnees-horaires");
  const cibles = document.querySelectorAll<HTMLElement>("[data-statut]");
  if (!source || cibles.length === 0) return;
  const statut = calculerStatut(JSON.parse(source.textContent || "{}") as Donnees);
  for (const el of cibles) {
    const etat = el.querySelector("[data-statut-etat]");
    const detail = el.querySelector("[data-statut-detail]");
    if (etat) etat.textContent = statut.etat;
    if (detail) detail.textContent = statut.detail;
    el.dataset.etat = statut.ouvert ? "ouvert" : "ferme";
    el.hidden = false;
  }
}
