const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
const app = fs.readFileSync(path.join(root,"app.js"),"utf8");
assert.equal((html.match(/<details name="perfil">/g)||[]).length,2);
assert.equal((html.match(/<dt>/g)||[]).length,6);
assert(html.includes("Más allá del código"));
assert(!html.includes("frontend en formación"));
function control() {
  return {
    addEventListener(type, fn) { this[type] = fn; },
    focus(opts) { this.focused = opts; },
    getBoundingClientRect() { return this.rect || {top:100,bottom:140}; },
    scrollIntoView(opts) { this.scrolled = opts; }
  };
}
const panels = Array.from({length:2},()=> {
  const summary=control(), button=control();
  button.hidden=true;
  return {open:false, summary, button, querySelector(s){return s==="summary"?summary:button;}};
});
const group={...control(),querySelectorAll(){return panels;}};
const theme={...control(),querySelector(){return {};},setAttribute(){}};
const doc={documentElement:{dataset:{theme:"sistema"}},querySelectorAll:s=>s==="[data-perfil-acordeon]"?[group]:[],querySelector:s=>s==="#tema"?theme:s===".header"?{getBoundingClientRect(){return {bottom:72};}}:null};
vm.runInNewContext(app,{document:doc,window:{innerHeight:600},localStorage:{setItem(){}}});
const event=()=>({preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;}});
assert(panels.every(p=>!p.button.hidden && !p.open));
panels[0].summary.click(event());assert(panels[0].open && !panels[1].open);
panels[1].summary.click(event());assert(!panels[0].open && panels[1].open);
panels[1].button.click();assert(!panels[1].open && panels[1].summary.focused.preventScroll);
panels[0].summary.click(event());panels[0].summary.click(event());assert(!panels[0].open);
panels[1].summary.rect={top:40,bottom:80};
panels[1].summary.click(event());assert.equal(panels[1].summary.scrolled.block,"nearest");
const key={...event(),key:"Escape"};group.keydown(key);assert(!panels[1].open && key.prevented && key.stopped);
console.log("Perfil: exclusividad, cierre inferior, nuevo clic, Escape, foco y ajuste de posición verificados en simulación.");
