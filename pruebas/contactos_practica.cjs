const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
let click, dialogo, alerta, enfocado = false;
class Elemento {
  constructor(tag) { this.tag = tag; this.events = {}; this.children = []; this.open = false; }
  setAttribute() {}
  append(...hijos) { this.children.push(...hijos); }
  appendChild(hijo) { this.children.push(hijo); if (hijo.tag === "dialog") dialogo = hijo; }
  addEventListener(tipo, fn) { this.events[tipo] = fn; }
  showModal() { this.open = true; }
  close() { this.open = false; this.events.close?.(); }
}
const document = {
  body: new Elemento("body"),
  createElement: tag => new Elemento(tag),
  addEventListener: (tipo, fn) => { if (tipo === "click") click = fn; }
};
const source = fs.readFileSync(path.join(root, "proyectos/contacto-practica.js"), "utf8");
vm.runInNewContext(source, { document, HTMLDialogElement: class {}, window: { alert: m => { alerta = m; } } });
const control = { focus() { enfocado = true; } };
let cancelado = false;
click({ target: { closest: () => control }, preventDefault() { cancelado = true; } });
assert.equal(cancelado, true);
assert.equal(dialogo.open, true);
assert(dialogo.children[1].textContent.includes("no se enviará"));
dialogo.children[2].events.click();
assert.equal(dialogo.open, false);
assert.equal(enfocado, true);
cancelado = false;
click({ target: { closest: () => null }, preventDefault() { cancelado = true; } });
assert.equal(cancelado, false);
console.log("Aviso de prácticas correcto en simulación.");
