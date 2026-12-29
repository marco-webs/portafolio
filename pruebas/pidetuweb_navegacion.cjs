const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const codigo = fs.readFileSync(path.resolve(__dirname,"../proyectos/Web_Comercial/js/navegacion.js"),"utf8");
const raiz = {style:{setProperty(k,v){this[k]=v;}}};
const cabecera = {offsetHeight:76,getBoundingClientRect:()=>({bottom:76})};
const regreso = {hidden:false,offsetHeight:42};
const secciones = ["inicio","servicios","proceso","proyectos","contacto","codigo"].map((id,i)=>({
  id, top:i*500, getBoundingClientRect(){return {top:this.top};}
}));
const enlaces = ["servicios","proceso","proyectos","contacto"].map(id=>({
  attrs:{}, getAttribute(){return "#"+id;},
  setAttribute(k,v){this.attrs[k]=v;}, removeAttribute(k){delete this.attrs[k];}
}));
const arriba = {addEventListener(t,fn){this[t]=fn;},blur(){}};
const marca = {focus(opciones){this.opciones=opciones;}};
const documento = {
  documentElement:raiz,
  querySelector:s=>({".site-header":cabecera,"[data-portfolio-return]":regreso,".site-header .brand":marca}[s]),
  querySelectorAll:s=>({".desktop-nav a:not(.nav-cta)":enlaces,"main > section[id]":secciones,"[data-volver-arriba]":[arriba]}[s] || [])
};
const ventana = {
  location:{hash:""}, history:{state:{desdePortafolio:true},pushState(s,t,h){this.guardado=s; ventana.location.hash=h;}},
  eventos:{},addEventListener(t,fn){(this.eventos[t] ??= []).push(fn);},
  matchMedia:()=>({matches:true}),requestAnimationFrame:fn=>fn(),scrollTo(opciones){this.scroll=opciones;}
};
vm.runInNewContext(codigo,{document:documento,window:ventana});
assert.equal(raiz.style["--header-height"],"76px");
assert.equal(raiz.style["--return-height"],"42px");
secciones[1].top=76; ventana.eventos.scroll.forEach(fn=>fn());
assert.equal(enlaces[0].attrs["aria-current"],"location");
// Un visor oculto no puede alterar la sección activa.
secciones[5].hidden=true; secciones[5].top=0;
ventana.eventos.scroll.forEach(fn=>fn());
assert.equal(enlaces[0].attrs["aria-current"],"location");
regreso.hidden=true; ventana.eventos.resize.forEach(fn=>fn());
assert.equal(raiz.style["--return-height"],"0px");
let cancelado=false;
arriba.click({button:0,preventDefault(){cancelado=true;}});
assert(cancelado);
assert.equal(ventana.scroll.top,0);
assert.equal(ventana.scroll.behavior,"auto");
assert.equal(ventana.history.guardado.desdePortafolio,true);
assert.equal(marca.opciones.preventScroll,true);
console.log("Navegación, alturas y regreso arriba verificados en simulación.");
