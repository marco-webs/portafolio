// Requiere Playwright y Chromium. Comprueba la portada sin enviar datos externos.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { pathToFileURL } = require("node:url");
const raiz = path.resolve(__dirname, "..");
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };

const servidor = http.createServer((req, res) => {
  let ruta;
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    ruta = path.resolve(raiz, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!ruta.startsWith(raiz + path.sep)) throw new Error("Ruta inválida");
    if (fs.statSync(ruta).isDirectory()) ruta = path.join(ruta, "index.html");
    res.writeHead(200, { "Content-Type": tipos[path.extname(ruta)] || "application/octet-stream" });
    fs.createReadStream(ruta).pipe(res);
  } catch {
    res.writeHead(404);
    res.end("No encontrado");
  }
});

(async () => {
  await new Promise(resolve => servidor.listen(0, "127.0.0.1", resolve));
  let navegador;
  try {
    const ejecutable = process.env.CHROMIUM_PATH ||
      (fs.existsSync("/usr/lib/chromium/chromium") ? "/usr/bin/chromium" : undefined);
    navegador = await chromium.launch({ executablePath: ejecutable, headless: true });
    const httpUrl = "http://127.0.0.1:" + servidor.address().port + "/";
    const localUrl = pathToFileURL(path.join(raiz, "index.html")).href;
    for (const url of [httpUrl, localUrl]) {
      for (const ancho of [375, 768, 1440]) {
        const pagina = await navegador.newPage({ viewport: { width: ancho, height: 900 } });
        const errores = [];
        pagina.on("pageerror", error => errores.push(error.message));
        await pagina.goto(url);
        assert.equal(await pagina.locator(".project-card").count(), 6);
        assert(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Desbordamiento a " + ancho);
        const resumen = pagina.locator("summary").first();
        await resumen.focus();
        await pagina.keyboard.press("Enter");
        assert.equal(await pagina.locator("details").first().getAttribute("open"), "");
        await pagina.keyboard.press("Enter");
        assert.equal(await pagina.locator("details").first().getAttribute("open"), null);
        for (const [boton, archivo] of [["HTML","index.html"],["CSS","style.css"],["JS","app.js"]]) {
          await pagina.getByRole("button", { name: boton, exact: true }).click();
          assert.equal(await pagina.locator("#source-code").textContent(), fs.readFileSync(path.join(raiz, archivo), "utf8"));
        }
        await pagina.getByRole("button", { name: "Vista", exact: true }).click();
        assert(await pagina.locator("#source-pre").isHidden());
        const enlaces = await pagina.locator(".project-card").evaluateAll(items => items.map(item => item.href));
        for (const enlace of enlaces) {
          const respuesta = await pagina.goto(enlace);
          if (respuesta) assert(respuesta.ok(), enlace);
          assert(await pagina.locator("h1").count(), "Falta título en " + enlace);
        }
        assert.deepEqual(errores, []);
        await pagina.close();
      }
    }
    const sinJs = await navegador.newPage({ javaScriptEnabled: false });
    await sinJs.goto(httpUrl);
    await sinJs.locator("summary").first().click();
    assert.equal(await sinJs.locator("details").first().getAttribute("open"), "");
    await sinJs.close();
    console.log("Portada comprobada en Chromium por HTTP y desde archivos locales, a 375, 768 y 1440 px.");
  } finally {
    if (navegador) await navegador.close();
    servidor.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
