const assert = require("node:assert/strict");
const { crearResumen, crearEnlaces } = require("../proyectos/Web_Comercial/app.js");
assert(crearResumen({}).error);
assert(crearResumen({tipo:"landing", nombre:"Ana", detalle:"corto"}).error);
const { texto } = crearResumen({tipo:"landing", nombre:" Ana ", negocio:"Taller", detalle:"Necesito una página para mi taller."});
assert(texto.includes("Servicio: Landing page"));
assert(texto.includes("Nombre: Ana"));
assert(texto.includes("Negocio: Taller"));
const enlaces = crearEnlaces({email:"ana@example.com", whatsapp:"+34 600 000 000"}, texto);
assert(enlaces.email.startsWith("mailto:ana@example.com?"));
assert(enlaces.whatsapp.startsWith("https://wa.me/34600000000?text="));
assert(decodeURIComponent(enlaces.whatsapp).includes(texto));
assert.deepEqual(crearEnlaces({email:"incorrecto", whatsapp:"abc"}, texto), {});
console.log("PideTuWeb: validación, resumen y enlaces comprobados sin enviar mensajes.");

// Simulación de los controles principales del DOM.
const fs = require("node:fs");
const vm = require("node:vm");
class Elemento {
  constructor(dataset = {}) { this.dataset = dataset; this.eventos = {}; this.attrs = {}; this.hidden = false; this.value = ""; }
  addEventListener(tipo, fn) { this.eventos[tipo] = fn; }
  setAttribute(nombre, valor) { this.attrs[nombre] = valor; }
  removeAttribute(nombre) { delete this[nombre]; }
  focus() { this.focused = true; }
  emitir(tipo) { this.eventos[tipo]?.({preventDefault() {}}); }
}
const elementos = new Map();
const buscar = s => {
  if (!elementos.has(s)) elementos.set(s, new Elemento());
  return elementos.get(s);
};
const botones = ["todos","servicios","comercio"].map(filter => new Elemento({filter}));
const tarjetas = ["servicios","comercio","servicios"].map(category => new Elemento({category, detail:"Detalle"}));
const servicio = new Elemento({servicio:"landing"});
const botonDetalle = new Elemento();
const camposTarjeta = {"h3":{textContent:"Cuerpo y Loto"}, ".category":{textContent:"Servicios"}, ".card-actions a":{href:"https://example.com/"}};
botonDetalle.closest = () => ({dataset:{detail:"Descripción"}, querySelector:s => camposTarjeta[s]});
const dialogCampos = new Map();
const dialogo = buscar("#project-dialog");
dialogo.showModal = () => { dialogo.abierto = true; };
dialogo.querySelector = s => {
  if (!dialogCampos.has(s)) dialogCampos.set(s, new Elemento());
  return dialogCampos.get(s);
};
buscar(".filters").querySelectorAll = () => botones;
buscar(".mobile-nav").querySelectorAll = () => [];
const documento = {
  documentElement:{dataset:{theme:"sistema"}},
  querySelector:buscar,
  querySelectorAll:s => ({".project-card":tarjetas, "[data-servicio]":[servicio], "[data-detail-button]":[botonDetalle]}[s] || [])
};
const almacen = {};
const contexto = {document:documento, window:{PIDETUWEB_CONTACTO:{email:"ana@example.com", whatsapp:"34600000000"}},
  localStorage:{setItem:(k,v) => {almacen[k] = v;}}, matchMedia:() => ({matches:true}), encodeURIComponent};
vm.runInNewContext(fs.readFileSync(require.resolve("../proyectos/Web_Comercial/app.js"),"utf8"),contexto);
botones[1].emitir("click");
assert.deepEqual(tarjetas.map(t => t.hidden), [false,true,false]);
assert.equal(botones[1].attrs["aria-pressed"], "true");
botones[2].emitir("click");
assert.deepEqual(tarjetas.map(t => t.hidden), [true,false,true]);
botones[0].emitir("click");
assert.deepEqual(tarjetas.map(t => t.hidden), [false,false,false]);
botonDetalle.emitir("click");
assert.equal(dialogo.abierto, true);
assert.equal(dialogCampos.get("#dialog-title").textContent, "Cuerpo y Loto");
dialogo.emitir("close");
assert.equal(botonDetalle.focused, true);
buscar("#tema").value = "oscuro";
buscar("#tema").emitir("change");
assert.equal(almacen["pidetuweb-tema"], "oscuro");
servicio.emitir("click");
buscar("#tipo").value = "landing";
buscar("#nombre").value = "Ana";
buscar("#detalle").value = "Necesito una página para mi negocio.";
buscar("#brief-form").emitir("submit");
assert.equal(buscar("#brief-result").hidden, false);
assert(buscar("#enviar-email").href.startsWith("mailto:"));
assert(buscar("#enviar-wa").href.startsWith("https://wa.me/"));
console.log("Filtros, diálogo, tema y formulario verificados en DOM simulado.");
