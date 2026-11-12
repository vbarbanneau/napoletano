// Point d'entrée commun à toutes les pages (rejoué à chaque navigation par le ClientRouter).
import { lien } from "@/lib/liens";
import { afficherStatut } from "./statut";

const mouvementAutorise = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let nettoyages: (() => void)[] = [];

function enteteCompact() {
  const entete = document.querySelector<HTMLElement>("[data-entete]");
  if (!entete) return;
  const maj = () => entete.classList.toggle("est-compact", window.scrollY > 80);
  maj();
  window.addEventListener("scroll", maj, { passive: true });
  nettoyages.push(() => window.removeEventListener("scroll", maj));
}

function fermerMenuMobile() {
  const menu = document.getElementById("menu-mobile");
  if (menu?.matches(":popover-open")) menu.hidePopover();
}

// Le module Zenchef est un script tiers qui s'initialise au chargement complet d'une page :
// les liens vers /reservation font donc un vrai rechargement plutôt qu'une transition.
function rechargerReservation() {
  // En quittant /reservation aussi, pour ne pas laisser le module tiers actif sur les pages suivantes.
  const surReservation = document.querySelector(".zc-widget-config") !== null;
  const selecteur = surReservation ? 'a[href^="/"]' : `a[href="${lien("/reservation")}"]`;
  for (const a of document.querySelectorAll<HTMLAnchorElement>(selecteur)) {
    a.setAttribute("data-astro-reload", "");
  }
}

// Les modules secondaires (mouvement, galerie) attendent la fin du chargement et un temps mort du navigateur :
// ils ne concurrencent jamais le premier affichage (LCP), ni sur un téléphone lent.
const auRepos = () =>
  new Promise<void>((fini) => {
    const attendre = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(() => fini(), { timeout: 1500 })
        : setTimeout(fini, 200);
    if (document.readyState === "complete") attendre();
    else window.addEventListener("load", attendre, { once: true });
  });

// Chaque page a sa génération : un module chargé après le départ de la page est nettoyé aussitôt.
let generation = 0;

async function brancher(gen: number, init: () => Promise<() => void>, differe = false) {
  if (differe) {
    await auRepos();
    if (gen !== generation) return;
  }
  const nettoyer = await init();
  if (gen === generation) nettoyages.push(nettoyer);
  else nettoyer();
}

async function initialiser() {
  const gen = generation;
  rechargerReservation();
  enteteCompact();
  afficherStatut();
  const minute = window.setInterval(afficherStatut, 60_000);
  nettoyages.push(() => window.clearInterval(minute));

  const modules: Promise<void>[] = [];
  if (document.querySelector("[data-galerie]")) {
    modules.push(brancher(gen, async () => (await import("./galerie")).initGaleries(), true));
  }
  if (document.querySelector("[data-carte-plan]")) {
    modules.push(brancher(gen, async () => (await import("./plan")).initPlan()));
  }
  if (document.querySelector("[data-carte-nav]")) {
    modules.push(brancher(gen, async () => (await import("./nav-carte")).initNavCarte()));
  }
  if (mouvementAutorise()) {
    modules.push(brancher(gen, async () => (await import("./mouvement")).initMouvement(), true));
  }
  await Promise.all(modules);
}

document.addEventListener("astro:page-load", () => {
  initialiser();
});

document.addEventListener("astro:before-swap", () => {
  generation++;
  fermerMenuMobile();
  for (const n of nettoyages) n();
  nettoyages = [];
});
