// Muestra el regreso solo al entrar desde un enlace del portafolio.
(function () {
  "use strict";
  const script = document.currentScript;
  const base = new URL(".", script.src);
  const pagina = new URL(window.location.href);
  const desdePortafolio = pagina.searchParams.get("origen") === "portafolio" ||
    window.history.state?.desdePortafolio === true;

  if (!desdePortafolio) return;

  // Conserva el origen al recargar y deja una URL limpia para compartir.
  if (pagina.searchParams.get("origen") === "portafolio") {
    pagina.searchParams.delete("origen");
    try {
      window.history.replaceState({ ...window.history.state, desdePortafolio: true }, "", pagina.href);
    } catch (error) {
      // Algunos navegadores restringen replaceState en archivos locales.
    }
  }

  // Los saltos a secciones pueden crear una entrada nueva en el historial.
  window.addEventListener("hashchange", () => {
    try {
      window.history.replaceState({ ...window.history.state, desdePortafolio: true }, "", window.location.href);
    } catch (error) {
      // La navegación sigue funcionando si el navegador restringe el historial.
    }
  });

  document.querySelectorAll("[data-portfolio-return]").forEach(elemento => { elemento.hidden = false; });

  function conservarOrigen(enlace) {
    if (!enlace || enlace.closest("[data-portfolio-return]")) return;
    const href = enlace.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    const destino = new URL(href, window.location.href);
    if (destino.protocol !== base.protocol || destino.host !== base.host ||
        !destino.pathname.startsWith(base.pathname) || !destino.pathname.endsWith(".html")) return;
    destino.searchParams.set("origen", "portafolio");
    enlace.href = destino.href;
  }

  document.querySelectorAll("a[href]").forEach(conservarOrigen);
  // También cubre enlaces creados después, como los del visor de Web Comercial.
  for (const evento of ["click", "auxclick", "contextmenu"]) {
    document.addEventListener(evento, e => conservarOrigen(e.target.closest?.("a[href]")), true);
  }
})();
