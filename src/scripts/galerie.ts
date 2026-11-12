// Carrousel Embla (glissable, jamais automatique) et agrandissement PhotoSwipe.
import EmblaCarousel from "embla-carousel";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";

export function initGaleries() {
  const nettoyages: (() => void)[] = [];

  for (const racine of document.querySelectorAll<HTMLElement>('[data-galerie="carrousel"]')) {
    const fenetre = racine.querySelector<HTMLElement>("[data-embla]");
    if (!fenetre) continue;
    fenetre.dataset.emblaPret = "";
    const embla = EmblaCarousel(fenetre, { align: "start", containScroll: "trimSnaps", dragFree: true });
    const commandes = racine.querySelector<HTMLElement>("[data-commandes]");
    const prec = racine.querySelector<HTMLButtonElement>("[data-precedent]");
    const suiv = racine.querySelector<HTMLButtonElement>("[data-suivant]");
    const maj = () => {
      if (prec) prec.disabled = !embla.canScrollPrev();
      if (suiv) suiv.disabled = !embla.canScrollNext();
    };
    if (commandes) commandes.hidden = false;
    prec?.addEventListener("click", () => embla.scrollPrev());
    suiv?.addEventListener("click", () => embla.scrollNext());
    embla.on("select", maj).on("reInit", maj).on("init", maj);
    maj();
    nettoyages.push(() => embla.destroy());
  }

  for (const racine of document.querySelectorAll<HTMLElement>("[data-galerie]")) {
    const lightbox = new PhotoSwipeLightbox({
      gallery: racine,
      children: "a[data-pswp-width]",
      pswpModule: () => import("photoswipe"),
      bgOpacity: 0.94,
      showHideAnimationType: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "zoom",
      closeTitle: "Fermer",
      zoomTitle: "Zoomer",
      arrowPrevTitle: "Photo précédente",
      arrowNextTitle: "Photo suivante",
      errorMsg: "L’image n’a pas pu être chargée.",
    });
    // Embla bloque déjà le clic qui suit un glissement (capture sur la piste) : pas d'ouverture parasite.
    lightbox.init();
    nettoyages.push(() => lightbox.destroy());
  }

  return () => {
    for (const n of nettoyages) n();
  };
}
