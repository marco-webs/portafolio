// Requiere Playwright y Chromium. Sirve los archivos localmente y no envía mensajes.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const tipos = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".svg":"image/svg+xml", ".webp":"image/webp", ".png":"image/png", ".jpg":"image/jpeg" };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let file = path.resolve(root, "." + pathname);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, {"Content-Type": tipos[path.extname(file)] || "application/octet-stream"}).end(data);
  });
});
(async () => {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  let browser;
  try {
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args:["--no-sandbox"]});
    const page = await browser.newPage({viewport:{width:1440,height:900}});
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + "/proyectos/Web_Comercial/");
    assert.equal(await page.locator("[data-portfolio-return]").isVisible(), false);
    assert(await page.locator(".hero-art img").evaluate(img => img.complete && img.naturalWidth > 0));
    // Tamaño parecido al de las capturas de escritorio.
    await page.setViewportSize({width:1366,height:608});
    assert(await page.locator(".hero").evaluate(el => el.getBoundingClientRect().bottom <= innerHeight + 2));
    await page.click('.desktop-nav a[href="#servicios"]');
    await page.waitForFunction(() => Math.abs(document.querySelector("#servicios").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom) < 3);
    await page.click('.desktop-nav a[href="#proceso"]');
    await page.waitForFunction(() => Math.abs(document.querySelector("#proceso").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom) < 3);
    await page.click('.desktop-nav a[href="#proyectos"]');
    await page.waitForFunction(() => Math.abs(document.querySelector("#proyectos").getBoundingClientRect().top - document.querySelector(".site-header").getBoundingClientRect().bottom) < 3);
    await page.locator(".back-top").click();
    await page.waitForFunction(() => scrollY < 2);
    assert.equal(await page.locator("[data-portfolio-return]").isVisible(), false);
    await page.click("#sonido");
    assert.equal(await page.locator("#sonido").getAttribute("aria-pressed"), "true");
    await page.click("#sonido");
    assert.equal(await page.locator("#sonido").getAttribute("aria-pressed"), "false");
    await page.locator('#tab-css').click();
    assert((await page.locator("#source-code").textContent()).includes("--header-height"));
    await page.selectOption("#source-file", "../portfolio-return.css");
    assert((await page.locator("#source-code").textContent()).includes(".portfolio-return"));
    await page.locator('#tab-js').click();
    await page.selectOption("#source-file", "js/sonido.js");
    assert((await page.locator("#source-code").textContent()).includes("AudioContext"));
    await page.setViewportSize({width:1440,height:900});
    await page.locator(".back-top").click();
    await page.waitForFunction(() => scrollY < 2);
    await page.selectOption("#tema", "oscuro");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "oscuro");
    await page.reload();
    assert.equal(await page.locator("#tema").inputValue(), "oscuro");
    await page.selectOption("#tema", "claro");
    await page.click('[data-filter="servicios"]');
    await page.waitForFunction(() => document.querySelectorAll(".project-card:not([hidden])").length === 2);
    assert(await page.locator(".project-card:not([hidden])").filter({hasText:"Cuerpo y Loto"}).isVisible());
    await page.locator(".project-card:not([hidden]) [data-detail-button]").first().click();
    assert(await page.locator("#project-dialog").isVisible());
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#project-dialog").isVisible(), false);
    await page.click('[data-servicio="landing"]');
    assert.equal(await page.locator("#tipo").inputValue(), "landing");
    await page.fill("#nombre", "Ana");
    await page.fill("#detalle", "Necesito una página para mi negocio.");
    await page.click('#brief-form button[type="submit"]');
    assert(await page.locator("#brief-result").isVisible());
    assert((await page.locator("#enviar-email").getAttribute("href")).startsWith("mailto:"));
    await page.goto(base + "/");
    await page.locator('a[href*="Web_Comercial"]').click();
    assert(await page.locator("[data-portfolio-return]").isVisible());
    await page.locator(".back-top").click();
    await page.waitForFunction(() => scrollY < 2);
    assert(await page.locator("[data-portfolio-return] a").isVisible());
    await page.click('[data-filter="servicios"]');
    await page.locator('.project-card:not([hidden]) a').first().click();
    assert(await page.locator("[data-portfolio-return]").isVisible());
    await page.locator("[data-portfolio-return] a").click();
    assert(await page.locator("#proyectos").isVisible());
    const mobile = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:"reduce"});
    await mobile.goto(base + "/proyectos/Web_Comercial/");
    assert(await mobile.locator(".mobile-nav summary").isVisible());
    await mobile.click(".mobile-nav summary");
    await mobile.click('.mobile-nav a[href="#servicios"]');
    assert.equal(await mobile.locator(".mobile-nav").evaluate(e => e.open), false);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    assert.deepEqual(errors, []);
    console.log("PideTuWeb verificada en Chromium, escritorio y móvil. Sin envíos.");
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
