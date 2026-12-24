const assert = require("node:assert/strict");
const { enlaceWhatsApp } = require("../proyectos/Cuerpo_y_Loto/js/whatsapp.js");
assert.equal(enlaceWhatsApp("", "Hola"), "");
assert.equal(enlaceWhatsApp("+34 123", "Hola"), "");
assert.equal(enlaceWhatsApp("1234567890123456", "Hola"), "");
assert.equal(enlaceWhatsApp("12345678", "  "), "");
const enlace = enlaceWhatsApp("12345678", "Hola, ¿hay cita?");
assert.equal(new URL(enlace).hostname, "wa.me");
assert.equal(new URL(enlace).searchParams.get("text"), "Hola, ¿hay cita?");
console.log("Enlaces de WhatsApp: validación y codificación correctas.");

const fs = require("node:fs");
const vm = require("node:vm");
const ruta = require.resolve("../proyectos/Cuerpo_y_Loto/js/whatsapp.js");
class Elemento {
  constructor() { this.events = {}; this.dataset = {}; this.value = ""; }
  addEventListener(tipo, fn) { this.events[tipo] = fn; }
  setAttribute(nombre, valor) { this[nombre] = valor; }
  removeAttribute(nombre) { delete this[nombre]; }
  click() { this.events.click?.(); }
}
function simular(numero) {
  const ids = new Map();
  const id = nombre => {
    if (!ids.has(nombre)) ids.set(nombre, new Elemento());
    return ids.get(nombre);
  };
  const cita = new Elemento(), info = new Elemento();
  cita.dataset.motivo = "cita";
  info.dataset.motivo = "info";
  const document = {
    getElementById: id,
    querySelectorAll: selector => selector === "[data-motivo]" ? [cita, info] : []
  };
  id("mensaje-whatsapp").value = "Hola";
  vm.runInNewContext(fs.readFileSync(ruta, "utf8"), {
    document, window: { CUERPO_Y_LOTO_CONFIG: { whatsapp: numero } }
  });
  return { id, cita, info };
}
const demo = simular("");
assert.equal(demo.id("abrir-whatsapp").hidden, true);
demo.cita.click();
assert(demo.id("mensaje-whatsapp").value.includes("solicitar una cita"));
assert.equal(demo.cita["aria-pressed"], "true");
assert.equal(demo.info["aria-pressed"], "false");
const activo = simular("12345678");
assert.equal(activo.id("abrir-whatsapp").hidden, false);
activo.info.click();
assert(new URL(activo.id("abrir-whatsapp").href).searchParams.get("text").includes("información"));
activo.id("mensaje-whatsapp").value = "";
activo.id("mensaje-whatsapp").events.input();
assert.equal(activo.id("abrir-whatsapp").hidden, true);
console.log("Interfaz de WhatsApp comprobada en simulación.");
