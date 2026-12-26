const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const codigo = fs.readFileSync(path.join(__dirname, "../proyectos/portfolio-return.js"), "utf8");

function probar(direccion, estado = null) {
  const barra = { hidden: true };
  const enlace = {
    href: "../contador/index.html",
    getAttribute() { return this.href; },
    closest() { return null; }
  };
  const externo = {
    href: "https://example.com/",
    getAttribute() { return this.href; },
    closest() { return null; }
  };
  const history = {
    state: estado,
    replaceState(nuevo, _, url) { this.state = nuevo; window.location.href = url; }
  };
  const window = { location: { href: direccion }, history, addEventListener() {} };
  const document = {
    currentScript: { src: "https://marco-webs.github.io/portafolio/proyectos/portfolio-return.js" },
    querySelectorAll: selector => selector === "[data-portfolio-return]" ? [barra] : [enlace, externo],
    addEventListener() {}
  };
  vm.runInNewContext(codigo, { window, document, URL });
  return { barra, enlace, externo, window };
}
const directa = probar("https://marco-webs.github.io/portafolio/proyectos/Cuerpo_y_Loto/");
assert.equal(directa.barra.hidden, true);
assert.equal(directa.enlace.href, "../contador/index.html");
const entrada = probar("https://marco-webs.github.io/portafolio/proyectos/Cuerpo_y_Loto/index.html?origen=portafolio#inicio");
assert.equal(entrada.barra.hidden, false);
assert.equal(entrada.window.history.state.desdePortafolio, true);
assert(!entrada.window.location.href.includes("origen="));
assert(entrada.enlace.href.includes("origen=portafolio"));
assert.equal(entrada.externo.href, "https://example.com/");
const recarga = probar("https://marco-webs.github.io/portafolio/proyectos/Cuerpo_y_Loto/index.html", { desdePortafolio: true });
assert.equal(recarga.barra.hidden, false);
console.log("Acceso directo, acceso desde portafolio y recarga verificados en simulación.");
