(function () {
  "use strict";
  // El visor didáctico solo se activa cuando el regreso al portafolio está visible.
  const regreso = document.querySelector("[data-portfolio-return]");
  const seccion = document.querySelector("#codigo");
  if (!regreso || regreso.hidden || !seccion) return;
  seccion.hidden = false;
  const pestañas = [...document.querySelectorAll("[data-source]")];
  const panel = document.querySelector("#source-panel");
  const vista = document.querySelector("#source-overview");
  const archivos = document.querySelector("#source-files");
  const selector = document.querySelector("#source-file");
  const codigo = document.querySelector("#source-code");
  const estado = document.querySelector("#source-status");
  const copiar = document.querySelector("#source-copy");
  const fuentes = window.PIDETUWEB_FUENTES || [];
  let grupo = "vista";

  function mostrarArchivo() {
    const archivo = fuentes.find(item => item.ruta === selector.value && item.tipo === grupo);
    codigo.textContent = archivo ? archivo.codigo : "";
    estado.textContent = "";
  }
  function seleccionar(tipo, enfocar) {
    grupo = tipo;
    const pestaña = pestañas.find(item => item.dataset.source === tipo);
    if (!pestaña) return;
    pestañas.forEach(item => {
      const elegida = item === pestaña;
      item.setAttribute("aria-selected", String(elegida));
      item.tabIndex = elegida ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", pestaña.id);
    vista.hidden = tipo !== "vista";
    archivos.hidden = tipo === "vista";
    selector.replaceChildren();
    if (tipo !== "vista") {
      fuentes.filter(item => item.tipo === tipo).forEach(item => {
        const opcion = document.createElement("option");
        opcion.value = item.ruta;
        opcion.textContent = item.ruta;
        selector.appendChild(opcion);
      });
      mostrarArchivo();
    }
    if (enfocar) pestaña.focus();
  }
  pestañas.forEach((pestaña, indice) => {
    pestaña.addEventListener("click", () => seleccionar(pestaña.dataset.source, false));
    pestaña.addEventListener("keydown", evento => {
      let siguiente;
      if (evento.key === "ArrowRight") siguiente = (indice + 1) % pestañas.length;
      else if (evento.key === "ArrowLeft") siguiente = (indice + pestañas.length - 1) % pestañas.length;
      else if (evento.key === "Home") siguiente = 0;
      else if (evento.key === "End") siguiente = pestañas.length - 1;
      else return;
      evento.preventDefault();
      seleccionar(pestañas[siguiente].dataset.source, true);
    });
  });
  selector.addEventListener("change", mostrarArchivo);
  copiar.addEventListener("click", async () => {
    try {
      if (!navigator.clipboard) throw new Error("Portapapeles no disponible");
      await navigator.clipboard.writeText(codigo.textContent);
      estado.textContent = "Código copiado.";
    } catch (error) {
      const rango = document.createRange();
      rango.selectNodeContents(codigo);
      const seleccion = window.getSelection();
      if (seleccion) { seleccion.removeAllRanges(); seleccion.addRange(rango); }
      estado.textContent = "Código seleccionado. Usa Ctrl+C o la opción Copiar.";
    }
  });
  seleccionar("vista", false);
  document.querySelector(".source-tabs").hidden = false;
  panel.hidden = false;
})();
