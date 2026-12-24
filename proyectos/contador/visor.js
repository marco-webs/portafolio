"use strict";

const tipo = document.currentScript.dataset.fuente;
const codigo = document.querySelector("#code");
if (codigo && window.CONTADOR_FUENTES && typeof window.CONTADOR_FUENTES[tipo] === "string") {
  codigo.textContent = window.CONTADOR_FUENTES[tipo];
} else if (codigo) {
  codigo.textContent = "No se pudo cargar el código.";
}
