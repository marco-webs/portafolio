// Prueba de la lógica en DOM simulado: no abre enlaces ni envía pedidos.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const base = path.resolve(__dirname,"../proyectos/Beauty_Venus_Propuesta");
const html = fs.readFileSync(path.join(base,"index.html"),"utf8");
const css = fs.readFileSync(path.join(base,"style.css"),"utf8");
const script = fs.readFileSync(path.join(base,"app.js"),"utf8");
class Elemento {
  constructor(tag="div") {
    this.tag=tag;this.children=[];this.dataset={};this.events={};this.attrs={};
    this.classList={add(){},remove(){}};this.open=false;this.hidden=false;
  }
  addEventListener(tipo,fn){this.events[tipo]=fn}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  append(...children){this.children.push(...children)}
  replaceChildren(){this.children=[]}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
  focus(){this.focused=true}
  getBoundingClientRect(){return {top:0,bottom:70}}
  querySelectorAll(){return this.children.flatMap(x=>[x,...x.querySelectorAll()]).filter(x=>x.tag==="button")}
}
function probar(storage, falla=false) {
  const ids = new Map(), obtener = id => {
    if(!ids.has(id))ids.set(id,new Elemento());return ids.get(id);
  };
  const productos = [...html.matchAll(/data-id="(\d+)" data-producto="([^"]+)" data-precio="([^"]+)"/g)].map(m=>{
    const b=new Elemento("button");b.dataset={id:m[1],producto:m[2],precio:m[3]};return b;
  });
  assert.equal(productos.length,5);
  const doc = {getElementById:obtener, createElement:t=>new Elemento(t),
    body:new Elemento(), documentElement:{scrollHeight:1500},
    querySelectorAll:s=>s===".btn-carrito"?productos:[],querySelector:()=>new Elemento()};
  const win={scrollY:0,innerHeight:600,location:{hash:""},addEventListener(){},requestAnimationFrame:f=>f()};
  const localStorage={getItem(){if(falla)throw Error("bloqueado");return storage},setItem(k,v){if(falla)throw Error("bloqueado");storage=v}};
  const ctx=vm.createContext({document:doc,window:win,localStorage,Intl});
  vm.runInContext(script,ctx);
  return {obtener,productos,ejecutar:s=>vm.runInContext(s,ctx),guardado:()=>storage};
}
let t=probar(null);
const contador=()=>Number(t.obtener("contador-carrito").textContent);
assert.equal(contador(),0);
t.productos[0].events.click();
assert.equal(contador(),1);
assert.equal(t.obtener("panel-carrito").open,true);
assert.equal(t.obtener("abrir-carrito").attrs["aria-expanded"],"true");
t.ejecutar('modificar("1","aumentar")');
assert.equal(contador(),2);
assert.match(t.obtener("total-carrito").textContent,/79,90/);
t.ejecutar('modificar("1","disminuir")');
assert.equal(contador(),1);
t.obtener("cerrar-carrito").events.click();
assert.equal(t.obtener("panel-carrito").open,false);
assert.equal(t.productos[0].focused,true);
let s=t.guardado();
t=probar(s);assert.equal(contador(),1);
t.ejecutar('modificar("1","eliminar")');assert.equal(contador(),0);
t.productos[2].events.click();t.obtener("vaciar-carrito").events.click();assert.equal(contador(),0);
t=probar("JSON inválido");assert.equal(contador(),0);
t=probar(null,true);t.productos[1].events.click();assert.equal(contador(),1);
t=probar(JSON.stringify([{id:"1",cantidad:2,nombre:"manipulado",precio:0},{id:"x",cantidad:6}]));
assert.equal(contador(),2);assert.match(t.obtener("total-carrito").textContent,/79,90/);
assert.match(html,/<dialog class="panel-carrito"/);
assert.match(css,/scroll-padding-top:calc\(var\(--cabecera-movil\)/);
assert.doesNotMatch(html,/Valor de la propuesta|Convertir visitas|Convierte visitas|whatsapp-flotante/);
console.log("Beauty Venus: catálogo, cesta, cantidad, precio, persistencia, recuperación de errores y foco verificados en simulación.");
