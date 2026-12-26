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
