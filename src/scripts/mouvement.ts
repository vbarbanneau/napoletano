// Mouvement : rare et lent. Chargé seulement si l'utilisateur n'a pas demandé à réduire les animations.
// Les états de départ sont posés ici, en JavaScript : sans JS, tout le texte et toutes les photos restent visibles.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

const DEBUT = "top 90%";

// Ce qui est déjà à l'écran à l'arrivée n'est jamais masqué puis rejoué : pas de clignotement, LCP intact.
const sousLaLigne = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;
const cibles = <T extends Element>(selecteur: string) =>
  [...document.querySelectorAll<T & HTMLElement>(selecteur)].filter(sousLaLigne);

export function initMouvement() {
  // Défilement doux à la molette uniquement ; le tactile reste natif.
  const lenis = new Lenis({
    autoRaf: false,
    lerp: 0.12,
    prevent: (n: HTMLElement) => n.closest(".pswp, [popover]") !== null,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tic = (temps: number) => lenis.raf(temps * 1000);
  gsap.ticker.add(tic);
  gsap.ticker.lagSmoothing(0);

  const decoupes: SplitText[] = [];

  const ctx = gsap.context(() => {
    // Titres et phrases d'accroche : les lignes montent derrière un masque.
    for (const el of cibles("[data-titre-split]")) {
      decoupes.push(
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "ligne",
          // Découpe en lignes seulement : le texte reste lisible tel quel, sans aria-label (interdit sur un <p>).
          aria: "none",
          autoSplit: true,
          onSplit: (soi) =>
            gsap.from(soi.lines, {
              yPercent: 105,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: DEBUT, once: true },
            }),
        }),
      );
    }

    // Photos : dévoilement de haut en bas, l'image se pose en même temps.
    for (const bloc of cibles("[data-revele]")) {
      const img = bloc.querySelector("img");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: bloc, start: DEBUT, once: true },
        defaults: { duration: 1.3, ease: "expo.out" },
      });
      tl.fromTo(
        bloc,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" },
      );
      if (img) tl.fromTo(img, { scale: 1.12 }, { scale: 1, clearProps: "transform" }, 0);
    }

    // Petits éléments (surtitres, boutons, blocs de liste) : simple apparition, par lots.
    const elements = cibles("[data-apparait]");
    if (elements.length) {
      gsap.set(elements, { opacity: 0, y: 16 });
      ScrollTrigger.batch(elements, {
        start: DEBUT,
        once: true,
        onEnter: (lot) =>
          gsap.to(lot, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.08,
            clearProps: "transform",
          }),
      });
    }
  });

  return () => {
    ctx.revert();
    for (const d of decoupes) d.revert();
    gsap.ticker.remove(tic);
    lenis.destroy();
  };
}
