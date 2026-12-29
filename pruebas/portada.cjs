const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const raiz = path.resolve(__dirname, "..");
const leer = nombre => fs.readFileSync(path.join(raiz, nombre), "utf8");
const botones = ["vista", "html", "css", "js"].map(file => ({
  dataset: { file }, attrs: {}, addEventListener(tipo, fn) { this[tipo] = fn; },
  setAttribute(nombre, valor) { this.attrs[nombre] = valor; }
}));
const elementos = {
  "#tema": { querySelector: () => ({}), addEventListener() {}, setAttribute() {} },
  "#source-description": {}, "#source-pre": { hidden: true }, "#source-code": {}
};
const contexto = {
  document: {
    querySelectorAll: selector => selector === "[data-file]" ? botones : [],
    documentElement: { dataset: {theme: "sistema"} },
    querySelector: selector => elementos[selector]
  }
};
contexto.window = contexto;
vm.createContext(contexto);
for (const nombre of ["source-data.js", "app.js"]) vm.runInContext(leer(nombre), contexto);
for (const [file, nombre] of Object.entries({ html: "index.html", css: "style.css", js: "app.js" })) {
  const boton = botones.find(b => b.dataset.file === file);
  boton.click();
  assert.equal(elementos["#source-code"].textContent, leer(nombre));
  assert.equal(elementos["#source-description"].textContent, nombre);
  assert.equal(elementos["#source-pre"].hidden, false);
  assert.equal(boton.attrs["aria-pressed"], "true");
  assert.equal(botones.filter(b => b.attrs["aria-pressed"] === "true").length, 1);
}
botones[0].click();
assert.equal(elementos["#source-pre"].hidden, true);
assert.equal(elementos["#source-code"].textContent, "");
console.log("Visor de portada y copias de código verificados.");
