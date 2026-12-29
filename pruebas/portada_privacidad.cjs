const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname,"..");
const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
const cards = [...html.matchAll(/class="project-card"[\s\S]*?<\/(?:a|button)>/g)].map(m=>m[0]);
assert.equal(cards.length,6);
for (const [i,name] of ["PideTuWeb","Cuerpo y Loto","Brocha Viva","Beauty Venus","Roce","Laboratorio JS"].entries()) assert(cards[i].includes(name),name);
assert(!cards[4].includes("href="));
const roce = html.match(/<dialog id="roce"[\s\S]*?<\/dialog>/)[0];
const href = roce.match(/href="([^"]+)"/)[1];
const url = new URL(href);
assert.equal(url.hostname,"wa.me");
assert(url.searchParams.get("text").includes("solicitar acceso a Roce"));
assert(!fs.readdirSync(path.join(root,"proyectos")).some(x=>/roce/i.test(x)));
function control(dataset={}) {
  return {dataset,attrs:{},label:{}, addEventListener(type,fn){this[type]=fn;},querySelector(){return this.label;},setAttribute(key,value){this.attrs[key]=value;}};
}
const theme=control();
const targets = ["roce","laboratorio","codigo"].map(id=>({...control(),id,open:false,closeButton:control(),querySelector(){return this.closeButton;},showModal(){this.open=true;},close(){this.open=false;}}));
const buttons=targets.map(d=>control({dialog:d.id}));
const doc={documentElement:{dataset:{theme:"sistema"}},querySelectorAll:s=>s==="[data-dialog]"?buttons:s==="dialog"?targets:[],querySelector:s=>s==="#tema"?theme:null,getElementById:id=>targets.find(d=>d.id===id)};
const store={};
vm.runInNewContext(fs.readFileSync(path.join(root,"app.js"),"utf8"),{document:doc,window:{},localStorage:{setItem:(k,v)=>store[k]=v}});
for (let i=0;i<targets.length;i++){buttons[i].click();assert(targets[i].open);targets[i].closeButton.click();assert(!targets[i].open);}
for(const expected of ["claro","oscuro","sistema"]){theme.click();assert.equal(doc.documentElement.dataset.theme,expected);assert.equal(store["portafolio-tema"],expected);}
console.log("Orden, solicitud sin acceso público, diálogos y ciclo de tema verificados en simulación.");
