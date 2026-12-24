const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const archivo = path.join(__dirname, "../proyectos/Cuerpo_y_Loto/js/app.js");
const { fechaLocal, leerFecha, validarSolicitud } = require(archivo);

assert.equal(fechaLocal(new Date(2026, 11, 24, 12)), "2026-12-24");
assert(leerFecha("2028-02-29"));
assert.equal(leerFecha("2027-02-29"), null);
assert.equal(leerFecha("2026-13-01"), null);
const datos = { nombre: "Ana", servicio: "pies", fecha: "2026-12-24", hora: "10:00" };
assert.equal(validarSolicitud(datos, "2026-12-24"), "");
for (const cambio of [
  { nombre: "  " }, { servicio: "__proto__" }, { fecha: "2026-12-23" },
  { fecha: "2026-02-30" }, { hora: "25:00" }
]) assert(validarSolicitud({ ...datos, ...cambio }, "2026-12-24"));

class Elemento {
  constructor() { this.events = {}; this.value = ""; this.hidden = true; this.dataset = {}; }
  addEventListener(tipo, fn) { this.events[tipo] = fn; }
  querySelectorAll() { return []; }
  querySelector() { return new Elemento(); }
  focus() { this.focused = true; }
  emitir(tipo) {
    const evento = { preventDefault() { this.prevented = true; } };
    this.events[tipo]?.(evento);
    return evento;
  }
}
const elementos = new Map();
const obtener = id => {
  if (!elementos.has(id)) elementos.set(id, new Elemento());
  return elementos.get(id);
};
const enlace = new Elemento();
enlace.dataset.servicio = "pies";
const menu = new Elemento();
const document = {
  getElementById: obtener,
  querySelector: () => menu,
  querySelectorAll: () => [enlace]
};
vm.runInNewContext(fs.readFileSync(archivo, "utf8"), { document, Date, Intl });
assert.equal(obtener("campos-cita").disabled, false);
enlace.emitir("click");
assert.equal(obtener("servicio").value, "pies");
obtener("nombre").value = "  Ana  ";
obtener("fecha").value = obtener("fecha").min;
obtener("hora").value = "10:00";
assert(obtener("form-cita").emitir("submit").prevented);
assert.equal(obtener("res-nombre").textContent, "Ana");
assert.equal(obtener("res-servicio").textContent, "Pies");
assert.equal(obtener("res-hora").textContent, "10:00");
assert.equal(obtener("resumen").hidden, false);
assert.equal(obtener("resumen").focused, true);
obtener("form-cita").emitir("input");
assert.equal(obtener("resumen").hidden, true);
obtener("nombre").value = " ";
obtener("form-cita").emitir("submit");
assert.equal(obtener("error-cita").hidden, false);
obtener("editar").emitir("click");
assert.equal(obtener("nombre").focused, true);
console.log("Cuerpo y Loto: fechas, validación e interacciones correctas en simulación.");
