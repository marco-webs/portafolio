// Prueba opcional. Requiere Playwright y Chromium instalados.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const raiz = path.resolve(__dirname, "..");
const portada = pathToFileURL(path.join(raiz, "index.html")).href;
const proyecto = pathToFileURL(path.join(raiz, "proyectos/Brocha_Viva/index.html")).href;

(async () => {
  const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true });
  try {
    for (const width of [375, 768, 1440]) {
      const pagina = await navegador.newPage({ viewport: { width, height: 900 } });
      const errores = [];
      pagina.on("pageerror", e => errores.push(e.message));
      await pagina.goto(proyecto + "?origen=portafolio");
      assert(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Desbordamiento " + width);
      assert(await pagina.locator(".hero-art img").evaluate(img => img.complete && img.naturalWidth > 0));
      if (width <= 740) {
        await pagina.locator(".mobile-nav summary").click();
        await pagina.locator(".mobile-nav a").first().click();
        assert.equal(await pagina.locator(".mobile-nav").getAttribute("open"), null);
      }
      await pagina.getByRole("button", { name: "Acabados", exact: true }).click();
      assert.equal(await pagina.locator(".gallery figure:visible").count(), 2);
      await pagina.locator(".gallery figure:visible a").first().click();
      assert(await pagina.locator("#lightbox").isVisible());
      await pagina.getByRole("button", { name: "Siguiente" }).click();
      assert((await pagina.locator("#lightbox-caption").textContent()).includes("2 de 2"));
      await pagina.keyboard.press("Escape");
      assert(!(await pagina.locator("#lightbox").isVisible()));
      await pagina.locator("[data-servicio='Interiores']").click();
      assert.equal(await pagina.locator("#servicio").inputValue(), "Interiores");
      await pagina.locator("#zona").fill("Marchena");
      await pagina.locator("#detalle").fill("Pintar paredes y techos del salón.");
      await pagina.getByRole("button", { name: "Preparar mensaje" }).click();
      assert((await pagina.locator("#mensaje").inputValue()).includes("Marchena"));
      assert(await pagina.locator("#enviar").isHidden());
      await pagina.locator(".bar-inner a").click();
      assert.equal(pagina.url(), portada);
      assert.equal(await pagina.evaluate(() => window.scrollY), 0);
      assert.deepEqual(errores, []);
      await pagina.close();
    }
    console.log("Brocha Viva comprobada en Chromium a 375, 768 y 1440 px.");
  } finally { await navegador.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
