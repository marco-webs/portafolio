// Ajusta los saltos a la altura visible de la cabecera en pantallas pequeñas.
(function () {
  "use strict";
  const raiz = document.documentElement;
  const cabecera = document.querySelector(".header, .site-header, .cabecera");
  function medir() {
    if (cabecera) raiz.style.setProperty("--cabecera-movil", Math.ceil(cabecera.getBoundingClientRect().height) + "px");
  }
  medir();
  if (cabecera && "ResizeObserver" in window) new ResizeObserver(medir).observe(cabecera);
  window.addEventListener("resize", medir);
  const menus = document.querySelectorAll(".menu-movil, .mobile-nav, .nav-movil");
  menus.forEach(menu => {
    menu.querySelectorAll("a[href]").forEach(enlace => enlace.addEventListener("click", () => { menu.open = false; }));
    menu.addEventListener("keydown", evento => {
      if (evento.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
    document.addEventListener("click", evento => {
      if (menu.open && !menu.contains(evento.target)) menu.open = false;
    });
  });
})();
