const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const codigo = fs.readFileSync(path.join(__dirname,"../proyectos/movil.js"),"utf8");
const eventos = {};
const enlace = { addEventListener(tipo,fn) { this[tipo]=fn; } };
const resumen = { focus() { this.enfocado=true; } };
const menu = {
  open:true, querySelectorAll:()=>[enlace], querySelector:()=>resumen,
  addEventListener(tipo,fn) { this[tipo]=fn; }, contains:elemento=>elemento===enlace
};
const estilos = {};
const cabecera = { altura:64.2, getBoundingClientRect() { return {height:this.altura}; } };
let observar;
class ResizeObserver { constructor(fn) { observar=fn; } observe(elemento) { assert.equal(elemento,cabecera); } }
const document = {
  documentElement:{style:{setProperty:(k,v)=>{estilos[k]=v;}}},
  querySelector:()=>cabecera, querySelectorAll:()=>[menu],
  addEventListener:(tipo,fn)=>{eventos[tipo]=fn;}
};
const window={ResizeObserver,addEventListener:(tipo,fn)=>{eventos[tipo]=fn;}};
vm.runInNewContext(codigo,{document,window,ResizeObserver,Math});
assert.equal(estilos["--cabecera-movil"],"65px");
cabecera.altura=82; observar(); assert.equal(estilos["--cabecera-movil"],"82px");
enlace.click(); assert.equal(menu.open,false);
menu.open=true; menu.keydown({key:"Escape"}); assert.equal(menu.open,false); assert(resumen.enfocado);
menu.open=true; eventos.click({target:{}}); assert.equal(menu.open,false);
console.log("Medición de cabecera y cierre del menú comprobados en simulación.");
