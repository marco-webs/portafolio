const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const archivo = path.join(__dirname, "../proyectos/Brocha_Viva/js/app.js");
const { prepararMensaje, crearEnlace } = require(archivo);
const datos = { servicio: "Interiores", zona: "Marchena", detalle: "Pintar paredes y techos" };
assert(prepararMensaje({ ...datos, servicio: "__proto__" }).error);
assert(prepararMensaje({ ...datos, zona: "  " }).error);
assert(prepararMensaje({ ...datos, detalle: "   " }).error);
const mensaje = prepararMensaje(datos).texto;
assert(mensaje.includes("Marchena"));
assert.equal(crearEnlace({}, mensaje), null);
assert.equal(crearEnlace({ whatsapp: "000" }, mensaje), null);
const wa = crearEnlace({ whatsapp: "34612345678" }, mensaje);
assert.equal(new URL(wa.href).searchParams.get("text"), mensaje);
assert(crearEnlace({ email: "ejemplo@example.com" }, mensaje).href.startsWith("mailto:"));

class Elemento {
  constructor() { this.events = {}; this.dataset = {}; this.attrs = {}; this.hidden = false; this.value = ""; }
  addEventListener(tipo, fn) { (this.events[tipo] ??= []).push(fn); }
  setAttribute(nombre, valor) { this.attrs[nombre] = valor; }
  removeAttribute(nombre) { delete this[nombre]; }
  focus() { this.focused = true; }
  select() { this.selected = true; }
  emitir(tipo, datos = {}) {
    const evento = { target: this, preventDefault() { this.prevented = true; }, ...datos };
    for (const fn of this.events[tipo] || []) fn(evento);
    return evento;
  }
}
const elementos = new Map();
const id = nombre => {
  if (!elementos.has(nombre)) elementos.set(nombre, new Elemento());
  return elementos.get(nombre);
};
const filtros = ["todas", "preparacion", "acabados"].map(filter => {
  const b = new Elemento(); b.dataset.filter = filter; return b;
});
const figuras = ["preparacion", "preparacion", "acabados"].map((category, i) => {
  const f = new Elemento(); f.dataset.category = category;
  const enlace = new Elemento(), imagen = { src: "foto" + i, alt: "Referencia " + i };
  f.querySelector = selector => selector === "img" ? imagen :
    selector === "strong" ? { textContent: "Foto " + i } : enlace;
  f.enlace = enlace;
  return f;
});
const servicio = new Elemento(); servicio.dataset.servicio = "Exteriores";
const grupo = new Elemento();
const dialogo = id("lightbox");
dialogo.showModal = () => { dialogo.open = true; };
dialogo.close = () => { dialogo.open = false; dialogo.emitir("close"); };
const document = {
  getElementById: id,
  querySelector: selector => selector === ".filters" ? grupo : null,
  querySelectorAll: selector => selector === "[data-filter]" ? filtros :
    selector === ".gallery figure" ? figuras : selector === "[data-servicio]" ? [servicio] : []
};
vm.runInNewContext(fs.readFileSync(archivo, "utf8"), { document, window: {} });
assert.equal(id("quote-fields").disabled, false);
filtros[2].emitir("click");
assert.equal(figuras[0].hidden, true);
assert.equal(figuras[2].hidden, false);
assert(figuras[2].enlace.emitir("click").prevented);
assert.equal(dialogo.open, true);
assert.equal(id("lightbox-img").src, "foto2");
id("siguiente").emitir("click");
assert.equal(id("lightbox-img").src, "foto2");
id("cerrar").emitir("click");
assert(figuras[2].enlace.focused);
servicio.emitir("click");
assert.equal(id("servicio").value, "Exteriores");
id("zona").value = datos.zona;
id("detalle").value = datos.detalle;
assert(id("quote-form").emitir("submit").prevented);
assert(id("mensaje").value.includes("exteriores"));
assert.equal(id("quote-result").hidden, false);
assert.equal(id("enviar").hidden, true);
id("quote-form").emitir("input", { target: id("zona") });
assert.equal(id("quote-result").hidden, true);
console.log("Brocha Viva: validación, contacto, filtros, visor y formulario comprobados.");
