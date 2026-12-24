"use strict";

// Límites del ejercicio. Se pueden cambiar aquí.
const MINIMO = 0;
const MAXIMO = 10;
const CLAVE = "marco-portafolio-contador-v1";
const valorElemento = document.querySelector("#valor");
const historicoElemento = document.querySelector("#historico");
const listaHistorial = document.querySelector("#lista-historial");
const estadoElemento = document.querySelector("#estado");
const sumar = document.querySelector("#sumar");
const restar = document.querySelector("#restar");
const reiniciar = document.querySelector("#reset");

let estado = { valor: MINIMO, clics: 0, historial: [] };

try {
  const guardado = JSON.parse(localStorage.getItem(CLAVE) || "null");
  if (guardado && Number.isInteger(guardado.valor) &&
      guardado.valor >= MINIMO && guardado.valor <= MAXIMO &&
      Number.isSafeInteger(guardado.clics) && guardado.clics >= 0 &&
      Array.isArray(guardado.historial)) {
    estado = {
      valor: guardado.valor,
      clics: guardado.clics,
      historial: guardado.historial.filter(item => typeof item === "string").slice(0, 10)
    };
  }
} catch {
  estadoElemento.textContent = "No se pudo recuperar el historial guardado.";
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    estadoElemento.textContent = "El navegador no permite guardar los datos localmente.";
  }
}

function mostrar() {
  valorElemento.textContent = "Valor actual: " + estado.valor;
  historicoElemento.textContent = "Clics totales: " + estado.clics;
  sumar.disabled = estado.valor >= MAXIMO;
  restar.disabled = estado.valor <= MINIMO;
  listaHistorial.replaceChildren();
  estado.historial.forEach(texto => {
    const item = document.createElement("li");
    item.textContent = texto;
    listaHistorial.appendChild(item);
  });
}

function cambiar(paso) {
  const siguiente = estado.valor + paso;
  if (siguiente < MINIMO || siguiente > MAXIMO) return;
  estado.valor = siguiente;
  estado.clics += 1;
  estado.historial.unshift((paso > 0 ? "+1" : "−1") + " → " + siguiente);
  estado.historial = estado.historial.slice(0, 10);
  mostrar();
  guardar();
}

sumar.addEventListener("click", () => cambiar(1));
restar.addEventListener("click", () => cambiar(-1));
reiniciar.addEventListener("click", () => {
  estado = { valor: MINIMO, clics: 0, historial: [] };
  mostrar();
  guardar();
});

mostrar();
