// El acordeón usa details y summary, disponibles también sin JavaScript.
// El visor muestra copias locales generadas por herramientas/generar_fuentes.py.
const botonesFuente = document.querySelectorAll("[data-file]");
const descripcionFuente = document.querySelector("#source-description");
const bloqueFuente = document.querySelector("#source-pre");
const codigoFuente = document.querySelector("#source-code");
const nombresFuente = { html: "index.html", css: "style.css", js: "app.js" };

botonesFuente.forEach((boton) => {
  boton.addEventListener("click", () => {
    const archivo = boton.dataset.file;
    botonesFuente.forEach((otro) => otro.setAttribute("aria-pressed", String(otro === boton)));
    const fuente = window.PORTFOLIO_SOURCES?.[archivo];
    const disponible = archivo !== "vista" && typeof fuente === "string";
    descripcionFuente.textContent = archivo === "vista"
      ? "Selecciona un archivo para consultar su código."
      : disponible ? nombresFuente[archivo] : "No se pudo cargar el archivo.";
    bloqueFuente.hidden = !disponible;
    codigoFuente.textContent = disponible ? fuente : "";
    bloqueFuente.scrollTop = 0;
  });
});

// Diálogos nativos: conservan la posición de la página y restauran el foco al cerrar.
document.querySelectorAll("[data-dialog]").forEach(boton => {
  boton.addEventListener("click", () => {
    const dialogo = document.getElementById(boton.dataset.dialog);
    if (!dialogo || dialogo.open) return;
    dialogo.showModal();
  });
});
document.querySelectorAll("dialog").forEach(dialogo => {
  dialogo.querySelector("[data-close]").addEventListener("click", () => dialogo.close());
});
const controlTema = document.querySelector("#tema");
const raiz = document.documentElement;
const temas = ["sistema", "claro", "oscuro"];
function mostrarTema() {
  const tema = raiz.dataset.theme || "sistema";
  const nombre = tema.charAt(0).toUpperCase() + tema.slice(1);
  controlTema.querySelector(".tool-label").textContent = nombre;
  controlTema.setAttribute("aria-label", "Tema: " + tema + ". Cambiar tema");
  controlTema.title = "Tema: " + tema + ". Cambiar tema";
}
controlTema.addEventListener("click", () => {
  raiz.dataset.theme = temas[(temas.indexOf(raiz.dataset.theme) + 1) % temas.length];
  try { localStorage.setItem("portafolio-tema", raiz.dataset.theme); } catch {}
  mostrarTema();
});
mostrarTema();

// Confirmación sonora opcional; se inicia solo tras una interacción.
(function () {
  "use strict";
  const control = document.querySelector("#sonido");
  if (!control) return;
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) {
    control.disabled = true;
    control.title = "Audio no disponible en este navegador";
    return;
  }

  let activo = false;
  let contexto;
  const indicador = control.querySelector(".tool-label");
  function mostrarEstado() {
    control.setAttribute("aria-pressed", String(activo));
    control.title = activo ? "Desactivar confirmación sonora" : "Activar confirmación sonora";
    control.setAttribute("aria-label", control.title);
    if (indicador) indicador.textContent = activo ? "Sonido sí" : "Sonido";
  }
  async function confirmar() {
    if (!activo) return;
    try {
      if (!contexto || contexto.state === "closed") contexto = new Contexto();
      if (contexto.state === "suspended") await contexto.resume();
      if (!activo || contexto.state !== "running") return;
      const inicio = contexto.currentTime;
      const tono = contexto.createOscillator();
      const volumen = contexto.createGain();
      tono.type = "sine";
      tono.frequency.setValueAtTime(740, inicio);
      volumen.gain.setValueAtTime(0.0001, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.018, inicio + 0.008);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.055);
      tono.connect(volumen);
      volumen.connect(contexto.destination);
      tono.onended = () => { tono.disconnect(); volumen.disconnect(); };
      tono.start(inicio);
      tono.stop(inicio + 0.06);
    } catch (error) {
      activo = false;
      mostrarEstado();
    }
  }
  control.addEventListener("click", evento => {
    if (!evento.isTrusted) return;
    activo = !activo;
    mostrarEstado();
    if (activo) confirmar();
  });
  document.addEventListener("click", evento => {
    if (!activo || !evento.isTrusted) return;
    const elemento = evento.target.closest?.("button, a[href], summary");
    if (!elemento || elemento === control || elemento.disabled || elemento.closest("[data-sin-sonido]")) return;
    confirmar();
  });
  mostrarEstado();
})();

// Acordeón exclusivo del perfil. El atributo name mantiene la exclusividad
// nativa cuando está disponible; JS ofrece el mismo comportamiento y cierre.
(() => {
  const grupos = document.querySelectorAll("[data-perfil-acordeon]");
  for (const grupo of grupos) {
    const paneles = Array.from(grupo.querySelectorAll("details"));
    const resumenDe = panel => panel.querySelector("summary");

    function mostrarResumen(resumen) {
      // Solo ajustar la vista si la cabecera oculta el control o queda fuera.
      const cabecera = document.querySelector(".header");
      const limite = cabecera ? cabecera.getBoundingClientRect().bottom + 8 : 8;
      const rect = resumen.getBoundingClientRect();
      if (rect.top < limite || rect.bottom > window.innerHeight) {
        resumen.scrollIntoView({ block: "nearest", behavior: "auto" });
      }
    }

    function cerrar(panel) {
      const resumen = resumenDe(panel);
      panel.open = false;
      resumen.focus({ preventScroll: true });
      mostrarResumen(resumen);
    }

    for (const panel of paneles) {
      const resumen = resumenDe(panel);
      const boton = panel.querySelector("[data-perfil-cerrar]");
      boton.hidden = false;
      resumen.addEventListener("click", evento => {
        evento.preventDefault();
        if (panel.open) {
          cerrar(panel);
          return;
        }
        for (const otro of paneles) {
          if (otro !== panel) otro.open = false;
        }
        panel.open = true;
        mostrarResumen(resumen);
      });
      boton.addEventListener("click", () => cerrar(panel));
    }
    grupo.addEventListener("keydown", evento => {
      if (evento.key !== "Escape") return;
      const abierto = paneles.find(panel => panel.open);
      if (abierto) {
        evento.preventDefault();
        evento.stopPropagation();
        cerrar(abierto);
      }
    });
  }
})();
