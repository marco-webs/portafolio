(function () {
  "use strict";
  const raiz = document.documentElement;
  const cabecera = document.querySelector(".site-header");
  const regreso = document.querySelector("[data-portfolio-return]");
  const enlaces = [...document.querySelectorAll(".desktop-nav a:not(.nav-cta)")];
  const secciones = [...document.querySelectorAll("main > section[id]")];
  const reducirMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function medir() {
    if (cabecera) raiz.style.setProperty("--header-height", cabecera.offsetHeight + "px");
    raiz.style.setProperty("--return-height", (regreso && !regreso.hidden ? regreso.offsetHeight : 0) + "px");
  }
  medir();
  if ("ResizeObserver" in window) {
    const observador = new ResizeObserver(medir);
    if (cabecera) observador.observe(cabecera);
    if (regreso) observador.observe(regreso);
  }
  window.addEventListener("resize", medir);

  document.querySelectorAll("[data-volver-arriba]").forEach(enlace => {
    enlace.addEventListener("click", evento => {
      if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      try {
        if (window.location.hash !== "#arriba")
          window.history.pushState({ ...window.history.state }, "", "#arriba");
      } catch (error) {}
      enlace.blur();
      window.scrollTo({ top: 0, behavior: reducirMovimiento() ? "auto" : "smooth" });
      const marca = document.querySelector(".site-header .brand");
      if (marca) marca.focus({ preventScroll: true });
    });
  });

  // Indica la sección que cruza el borde inferior de la cabecera.
  let pendiente = false;
  function actualizarActivo() {
    pendiente = false;
    const limite = (cabecera ? cabecera.getBoundingClientRect().bottom : 0) + 2;
    let actual = "";
    secciones.forEach(seccion => {
      if (!seccion.hidden && seccion.getBoundingClientRect().top <= limite) actual = seccion.id;
    });
    enlaces.forEach(enlace => {
      if (enlace.getAttribute("href") === "#" + actual) enlace.setAttribute("aria-current", "location");
      else enlace.removeAttribute("aria-current");
    });
  }
  function programar() {
    if (!pendiente) {
      pendiente = true;
      window.requestAnimationFrame(actualizarActivo);
    }
  }
  window.addEventListener("scroll", programar, { passive: true });
  window.addEventListener("resize", programar);
  actualizarActivo();
})();
