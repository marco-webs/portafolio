// Pruebas de interacción con DOM y Web Audio simulados. No reproducen sonido.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const base = path.resolve(__dirname, "../proyectos/Web_Comercial");
const ejecutar = (ruta, contexto) => vm.runInNewContext(fs.readFileSync(path.join(base, ruta), "utf8"), contexto);
class Elemento {
  constructor(datos = {}) { Object.assign(this, datos); this.eventos = {}; this.attrs = {}; this.style = { setProperty: (k,v) => {this[k]=v;} }; }
  addEventListener(tipo, fn) { this.eventos[tipo] = fn; }
  setAttribute(k,v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  focus() { this.focused = true; }
  blur() { this.focused = false; }
  emitir(tipo, datos={}) { this.eventos[tipo]?.({target:this, preventDefault(){this.prevented=true;}, ...datos}); }
}
async function probar() {
  const fuentes = {};
  fuentes.window = fuentes;
  ejecutar("js/fuentes.js", fuentes);
  for (const fuente of fuentes.PIDETUWEB_FUENTES) {
    assert.equal(fuente.codigo, fs.readFileSync(path.resolve(base, fuente.ruta), "utf8"), "Fuente desactualizada: " + fuente.ruta);
  }
  assert(fuentes.PIDETUWEB_FUENTES.some(f => f.ruta === "js/sonido.js"));
  assert(fuentes.PIDETUWEB_FUENTES.some(f => f.ruta === "css/style.css"));

  const pestañas = ["vista","html","css","js"].map(source => new Elemento({dataset:{source},id:"tab-"+source}));
  const elementos = new Map();
  const buscar = s => {
    if (!elementos.has(s)) elementos.set(s, new Elemento({
      replaceChildren() { this.children=[]; this.value=""; },
      appendChild(o) { (this.children ??= []).push(o); if (this.children.length===1) this.value=o.value; }
    }));
    return elementos.get(s);
  };
  const doc = {querySelector:buscar, querySelectorAll:() => pestañas,
    createElement:() => new Elemento()};
  let copiado = "";
  const ventana = {PIDETUWEB_FUENTES:fuentes.PIDETUWEB_FUENTES};
  buscar("[data-portfolio-return]").hidden = true;
  buscar("#codigo").hidden = true;
  ejecutar("js/visor.js", {document:doc, window:ventana});
  assert.equal(buscar("#codigo").hidden, true);
  assert.equal(pestañas[2].eventos.click, undefined);
  buscar("[data-portfolio-return]").hidden = false;
  ejecutar("js/visor.js", {document:doc, window:ventana, navigator:{clipboard:{writeText:async t => {copiado=t;}}}});
  assert.equal(buscar("#codigo").hidden, false);
  pestañas[2].emitir("click");
  assert.equal(buscar("#source-panel").attrs["aria-labelledby"], "tab-css");
  assert.equal(buscar("#source-code").textContent, fs.readFileSync(path.join(base,"css/style.css"),"utf8"));
  buscar("#source-file").value = "../portfolio-return.css";
  buscar("#source-file").emitir("change");
  assert.equal(buscar("#source-code").textContent, fs.readFileSync(path.join(base,"../portfolio-return.css"),"utf8"));
  buscar("#source-copy").emitir("click");
  await Promise.resolve();
  assert(copiado.includes(".portfolio-return"));
  pestañas[2].emitir("keydown",{key:"ArrowRight"});
  assert.equal(pestañas[3].attrs["aria-selected"],"true");
  assert.equal(pestañas[3].focused,true);
  pestañas[3].emitir("keydown",{key:"Home"});
  assert.equal(buscar("#source-files").hidden,true);

  const control = new Elemento(), indicador = new Elemento(), documento = new Elemento();
  control.querySelector = () => indicador;
  documento.querySelector = () => control;
  let tonos = 0, contexto;
  class Audio {
    constructor() { contexto=this; this.state="running"; this.currentTime=1; this.destination={}; }
    createOscillator() { return {frequency:{setValueAtTime(){}},connect(){},disconnect(){},start(){tonos++;},stop(){}}; }
    createGain() { return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}; }
  }
  ejecutar("js/sonido.js", {document:documento,window:{AudioContext:Audio}});
  assert.equal(control.attrs["aria-pressed"],"false");
  control.emitir("click",{isTrusted:true});
  assert.equal(control.attrs["aria-pressed"],"true");
  assert.equal(tonos,1);
  const boton = {closest:s => s === "[data-sin-sonido]" ? null : boton};
  documento.emitir("click",{target:boton,isTrusted:true});
  assert.equal(tonos,2);
  control.emitir("click",{isTrusted:true});
  documento.emitir("click",{target:boton,isTrusted:true});
  assert.equal(tonos,2);
  assert(contexto);
  console.log("Fuentes sincronizadas, pestañas, copia y sonido opcional verificados en simulación.");
}
probar().catch(error => { console.error(error); process.exitCode=1; });
