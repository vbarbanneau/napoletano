// Plan MapLibre + OpenFreeMap, chargé seulement quand le bloc approche de l'écran.
// Sans JavaScript (ou si le chargement échoue), l'adresse et les liens de repli restent affichés.

// Le worker MapLibre est empaqueté par Vite (sinon son URL relative casse une fois le module pré-optimisé).
import urlCss from "maplibre-gl/dist/maplibre-gl.css?url";
import urlWorker from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import logo from "@/assets/brand/monogramme.png";

const STYLE = "https://tiles.openfreemap.org/styles/positron";

export function initPlan() {
  const bloc = document.querySelector<HTMLElement>("[data-carte-plan]");
  if (!bloc) return () => {};
  let carte: { remove(): void } | null = null;
  let annule = false;

  const charger = async () => {
    // La feuille de style est insérée à la demande : importée comme module, Astro l'ajouterait à toutes les pages.
    if (!document.querySelector("link[data-maplibre]")) {
      const lien = Object.assign(document.createElement("link"), { rel: "stylesheet", href: urlCss });
      lien.dataset.maplibre = "";
      document.head.append(lien);
    }
    const maplibregl = await import("maplibre-gl");
    if (annule) return;
    maplibregl.setWorkerUrl(urlWorker);
    const lng = Number(bloc.dataset.lng);
    const lat = Number(bloc.dataset.lat);
    const conteneur = document.createElement("div");
    bloc.append(conteneur);
    const map = new maplibregl.Map({
      container: conteneur,
      style: STYLE,
      center: [lng, lat],
      zoom: 16,
      cooperativeGestures: true,
      attributionControl: false,
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Utilisez Ctrl + molette pour zoomer la carte",
        "CooperativeGesturesHandler.MacHelpText": "Utilisez ⌘ + molette pour zoomer la carte",
        "CooperativeGesturesHandler.MobileHelpText": "Utilisez deux doigts pour déplacer la carte",
        "NavigationControl.ZoomIn": "Zoomer",
        "NavigationControl.ZoomOut": "Dézoomer",
        "NavigationControl.ResetBearing": "Réorienter vers le nord",
      },
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    const el = document.createElement("div");
    el.className = "marqueur";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", bloc.dataset.nom ?? "Restaurant");
    const mono = document.createElement("span");
    mono.style.setProperty("--masque", `url(${logo.src})`);
    el.append(mono);
    new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    map.getCanvas().setAttribute("aria-label", "Plan du quartier autour du restaurant");
    carte = map;
  };

  const observateur = new IntersectionObserver(
    (entrees) => {
      if (entrees.some((e) => e.isIntersecting)) {
        observateur.disconnect();
        // En cas d'échec, le repli statique reste visible.
        charger().catch((e) => console.warn("Plan indisponible :", e));
      }
    },
    { rootMargin: "300px" },
  );
  observateur.observe(bloc);

  return () => {
    annule = true;
    observateur.disconnect();
    carte?.remove();
  };
}
