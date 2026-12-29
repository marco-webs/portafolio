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
      for (const ancho of [320, 375, 768, 1366, 1440]) {
        const pagina = await navegador.newPage({ viewport: { width: ancho, height: ancho === 1366 ? 600 : 900 } });
        const errores = [];
        pagina.on("pageerror", error => errores.push(error.message));
        await pagina.goto(url);
        assert.equal(await pagina.locator(".project-card").count(), 6);
        assert(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Desbordamiento a " + ancho);
        const resumen = pagina.locator(".acordeon summary").first();
        await resumen.focus();
        await pagina.keyboard.press("Enter");
        assert.equal(await pagina.locator(".acordeon details").first().getAttribute("open"), "");
        await pagina.keyboard.press("Enter");
        assert.equal(await pagina.locator(".acordeon details").first().getAttribute("open"), null);
        if (ancho === 1366) assert((await pagina.locator(".projects-grid").boundingBox()).y + (await pagina.locator(".projects-grid").boundingBox()).height <= 600, "Las seis tarjetas deben caber en 600px");
        const paneles = pagina.locator(".acordeon details");
        await paneles.nth(0).locator("summary").click();
        assert.equal(await paneles.nth(0).evaluate(e => e.open), true);
        await paneles.nth(1).locator("summary").click();
        assert.equal(await paneles.nth(0).evaluate(e => e.open), false);
        assert.equal(await paneles.nth(1).evaluate(e => e.open), true);
        await paneles.nth(1).locator("[data-perfil-cerrar]").click();
        assert.equal(await paneles.nth(1).evaluate(e => e.open), false);
        await paneles.nth(0).locator("summary").click();
        await pagina.keyboard.press("Escape");
        assert.equal(await paneles.nth(0).evaluate(e => e.open), false);
        if (ancho > 760) {
          const texto = await pagina.locator(".perfil-texto").boundingBox();
          const acordeon = await pagina.locator(".acordeon").boundingBox();
          assert(acordeon.x >= texto.x + texto.width, "Acordeón a la derecha");
          assert(Math.abs(texto.y - acordeon.y) < 3, "Alineación superior");
        }
        await pagina.locator("#tema").click();
        assert.equal(await pagina.locator("html").getAttribute("data-theme"), "claro");
        await pagina.locator("#tema").click();
        assert.equal(await pagina.locator("html").getAttribute("data-theme"), "oscuro");
        await pagina.locator('[data-dialog="laboratorio"]').click();
        assert(await pagina.locator("#laboratorio").isVisible());
        assert.equal(await pagina.locator("#laboratorio .exercise-list a").count(), 2);
        await pagina.keyboard.press("Escape");
        assert(await pagina.locator("#laboratorio").isHidden());
        await pagina.locator('[data-dialog="roce"]').click();
        assert(await pagina.locator("#roce").isVisible());
        assert((await pagina.locator("#roce a").getAttribute("href")).startsWith("https://wa.me/"));
        await pagina.locator("#roce [data-close]").click();
        assert(await pagina.locator("#roce").isHidden());
        await pagina.locator('[data-dialog="codigo"]').click();
        for (const [boton, archivo] of [["HTML","index.html"],["CSS","style.css"],["JS","app.js"]]) {
          await pagina.getByRole("button", { name: boton, exact: true }).click();
          assert.equal(await pagina.locator("#source-code").textContent(), fs.readFileSync(path.join(raiz, archivo), "utf8"));
        }
        await pagina.getByRole("button", { name: "Vista", exact: true }).click();
        assert(await pagina.locator("#source-pre").isHidden());
        await pagina.keyboard.press("Escape");
        const enlaces = await pagina.locator("a.project-card, #laboratorio a").evaluateAll(items => items.map(item => item.href));
        for (const enlace of enlaces) {
          const respuesta = await pagina.goto(enlace);
          if (respuesta) assert(respuesta.ok(), enlace);
          assert(await pagina.locator("h1").count(), "Falta título en " + enlace);
          const regreso = pagina.locator("[data-portfolio-return] a:visible, a[data-portfolio-return]:visible").first();
          await regreso.click();
          await pagina.waitForURL(new URL("index.html", url).href);
          assert.equal(await pagina.evaluate(() => window.scrollY), 0, "Regreso al inicio desde " + enlace);
          assert(await pagina.evaluate(() => {
            const perfil = document.querySelector("#sobre-mi").getBoundingClientRect();
            const header = document.querySelector(".header").getBoundingClientRect();
            return perfil.top >= header.bottom;
          }), "Sobre mí queda visible al volver desde " + enlace);
        }
        assert.deepEqual(errores, []);
        await pagina.close();
      }
    }
    const sinJs = await navegador.newPage({ javaScriptEnabled: false });
    await sinJs.goto(httpUrl);
    await sinJs.locator(".acordeon summary").first().click();
    assert.equal(await sinJs.locator(".acordeon details").first().getAttribute("open"), "");
    await sinJs.close();
    console.log("Portada comprobada en Chromium por HTTP y desde archivos locales, a 375, 768 y 1440 px.");
  } finally {
    if (navegador) await navegador.close();
    servidor.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
