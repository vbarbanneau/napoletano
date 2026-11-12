// Navigation collante de la carte : souligne la rubrique en cours de lecture
// et la garde visible dans la barre (défilement horizontal sur mobile).
export function initNavCarte() {
  const nav = document.querySelector<HTMLElement>("[data-carte-nav]");
  if (!nav) return () => {};
  const liens = [...nav.querySelectorAll<HTMLAnchorElement>("a[data-cible]")];
  const sections = liens
    .map((a) => document.getElementById(a.dataset.cible ?? ""))
    .filter((s): s is HTMLElement => s !== null);

  let actif = "";
  const activer = (id: string) => {
    if (id === actif) return;
    actif = id;
    for (const a of liens) {
      const courant = a.dataset.cible === id;
      if (courant) {
        a.setAttribute("aria-current", "true");
        const liste = a.closest("ul");
        if (liste) {
          const cible = a.offsetLeft - (liste.clientWidth - a.offsetWidth) / 2;
          liste.scrollTo({ left: cible, behavior: "smooth" });
        }
      } else {
        a.removeAttribute("aria-current");
      }
    }
  };

  // La rubrique active est la dernière dont le haut a franchi le tiers supérieur de l'écran.
  const visibles = new Set<string>();
  const observateur = new IntersectionObserver(
    (entrees) => {
      for (const e of entrees) {
        if (e.isIntersecting) visibles.add(e.target.id);
        else visibles.delete(e.target.id);
      }
      const courante = sections.find((s) => visibles.has(s.id));
      if (courante) activer(courante.id);
    },
    { rootMargin: "-30% 0px -60% 0px" },
  );
  for (const s of sections) observateur.observe(s);

  return () => observateur.disconnect();
}
