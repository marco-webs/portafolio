// Pruebas de lógica con un DOM simulado. No abren un navegador ni envían correos.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");

class Elemento {
  constructor() {
    this.value = "";
    this.textContent = "";
    this.children = [];
    this.events = {};
    this.attrs = {};
    this.dataset = {};
    const clases = new Set();
    this.classList = {
      add: (...xs) => xs.forEach(x => clases.add(x)),
      remove: (...xs) => xs.forEach(x => clases.delete(x)),
      contains: x => clases.has(x)
    };
  }
  addEventListener(tipo, fn) { (this.events[tipo] ??= []).push(fn); }
  setAttribute(nombre, valor) { this.attrs[nombre] = String(valor); }
  removeAttribute(nombre) { delete this.attrs[nombre]; if (nombre === "href") delete this.href; }
  appendChild(hijo) { this.children.push(hijo); return hijo; }
  replaceChildren(...hijos) { this.children = hijos; }
  focus() { this.focused = true; }
  emitir(tipo, extra = {}) {
    const evento = { target: this, preventDefault() { this.prevented = true; }, ...extra };
    (this.events[tipo] || []).forEach(fn => fn(evento));
    return evento;
  }
}
function entorno(almacen = {}) {
  const elementos = new Map();
  const buscar = selector => {
    if (!elementos.has(selector)) elementos.set(selector, new Elemento());
    return elementos.get(selector);
  };
  const document = {
    querySelector: buscar, querySelectorAll: () => [],
    createElement: () => new Elemento(), body: new Elemento(),
    addEventListener() {}
  };
  const localStorage = {
    getItem: clave => almacen[clave] ?? null,
    setItem: (clave, valor) => { almacen[clave] = String(valor); }
  };
  class IntersectionObserver { observe() {} unobserve() {} }
  const contexto = {
    document, localStorage, IntersectionObserver, location: { hash: "" }, encodeURIComponent,
    addEventListener() {}, requestAnimationFrame(fn) { fn(); },
    matchMedia() { return { matches: false }; }
  };
  contexto.window = contexto;
  const ejecutar = archivo => vm.runInNewContext(fs.readFileSync(path.join(root, archivo), "utf8"), contexto);
  return { buscar, ejecutar, contexto, almacen };
}
{
  const almacen = {};
  const t = entorno(almacen);
  t.ejecutar("proyectos/contador/app.js");
  assert.equal(t.buscar("#restar").disabled, true);
  t.buscar("#sumar").emitir("click");
  assert.equal(t.buscar("#valor").textContent, "Valor actual: 1");
  assert.equal(t.buscar("#historico").textContent, "Clics totales: 1");
  for (let i = 0; i < 15; i++) t.buscar("#sumar").emitir("click");
  assert.equal(t.buscar("#valor").textContent, "Valor actual: 10");
  assert.equal(t.buscar("#sumar").disabled, true);
  t.buscar("#restar").emitir("click");
  assert.equal(t.buscar("#valor").textContent, "Valor actual: 9");
  const recarga = entorno(almacen);
  recarga.ejecutar("proyectos/contador/app.js");
  assert.equal(recarga.buscar("#valor").textContent, "Valor actual: 9");
  recarga.buscar("#reset").emitir("click");
  assert.equal(recarga.buscar("#valor").textContent, "Valor actual: 0");
}
{
  const t = entorno();
  t.ejecutar("proyectos/Web_Comercial/app.js");
  t.buscar("#formulario").emitir("submit");
  assert(t.buscar("#errorNombre").textContent);
  t.buscar("#nombre").value = "Ana María-López";
  t.buscar("#correo").value = "ana@example.com";
  t.buscar("#mensaje").value = "Necesito una web para mi negocio";
  const evento = t.buscar("#formulario").emitir("submit");
  assert.equal(evento.prevented, true);
  const enlace = t.buscar("#abrirCorreo").href;
  assert(enlace.startsWith("mailto:marco.jimenez.abadia@gmail.com?"));
  assert(decodeURIComponent(enlace).includes("Ana María-López\nCorreo: ana@example.com\n\n"));
  assert.equal(t.buscar("#abrirCorreo").hidden, false);
  t.buscar("#formulario").emitir("input");
  assert.equal(t.buscar("#abrirCorreo").hidden, true);
  assert.equal(t.buscar("#mensaje").value, "Necesito una web para mi negocio");
}
{
  const t = entorno();
  const ids = ["hero", "servicios", "beneficios", "proceso", "proyectos", "contacto"];
  const posiciones = [0, 900, 2200, 3200, 4200, 5100];
  const secciones = ids.map((id, i) => ({
    id, getBoundingClientRect: () => ({ top: posiciones[i] - t.contexto.scrollY })
  }));
  const documento = t.contexto.document;
  documento.documentElement = { scrollHeight: 6100 };
  documento.querySelectorAll = selector => selector.startsWith("#hero,") ? secciones : [];
  t.buscar(".header").getBoundingClientRect = () => ({ bottom: 80 });
  const eventos = {};
  t.contexto.addEventListener = (tipo, fn) => { eventos[tipo] = fn; };
  t.ejecutar("proyectos/Web_Comercial/app.js");
  t.contexto.scrollY = 1300;
  eventos.scroll();
  assert(t.buscar('.nav a[href="#servicios"]').classList.contains("activo"));
  t.contexto.scrollY = 3300;
  eventos.scroll();
  assert(t.buscar('.nav a[href="#proceso"]').classList.contains("activo"));
}
{
  const t = entorno();
  t.ejecutar("proyectos/contador/fuentes.js");
  for (const [clave, archivo] of Object.entries({html:"index.html", css:"style.css", js:"app.js"})) {
    const original = fs.readFileSync(path.join(root, "proyectos/contador", archivo), "utf8")
      .replaceAll(String.fromCharCode(13, 10), String.fromCharCode(10));
    assert.equal(t.contexto.CONTADOR_FUENTES[clave], original);
  }
}
console.log("Pruebas de lógica superadas.");
