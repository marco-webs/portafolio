// Comprobaciones de navegación móvil con Playwright. No se envían mensajes.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const mime = {".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".svg":"image/svg+xml", ".webp":"image/webp", ".png":"image/png", ".jpg":"image/jpeg"};
const server = http.createServer((req,res) => {
  let file = path.resolve(root, "." + decodeURIComponent(new URL(req.url,"http://localhost").pathname));
  if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,"index.html");
  fs.readFile(file,(err,data) => err ? res.writeHead(404).end() : res.writeHead(200,{"Content-Type":mime[path.extname(file)] || "application/octet-stream"}).end(data));
});
(async () => {
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  let browser;
  try {
    browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:["--no-sandbox"]});
    const base = "http://127.0.0.1:" + server.address().port;
    const pages = ["", ...["Web_Comercial","Cuerpo_y_Loto","Brocha_Viva","Beauty_Venus_Propuesta","contador","Acordeon_JS"].map(x=>"proyectos/"+x+"/")];
    for (const width of [320,390,760]) {
      const page = await browser.newPage({viewport:{width,height:780},reducedMotion:"reduce"});
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      for (const route of pages) {
        await page.goto(base + "/" + route);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true,"Desbordamiento "+route+" "+width);
        const menu=page.locator(".menu-movil, .mobile-nav, .nav-movil").first();
        if (await menu.count() && await menu.isVisible()) {
          await menu.locator("summary").click();
          const target=menu.locator('a[href^="#"]').first();
          const href=await target.getAttribute("href");
          await target.click();
          assert.equal(await menu.evaluate(e=>e.open),false,"Menú abierto "+route);
          const position=await page.evaluate(hash=>{
            const target=document.getElementById(hash.slice(1));
            const header=document.querySelector(".header, .site-header, .cabecera");
            return target && header ? {top:target.getBoundingClientRect().top, bottom:header.getBoundingClientRect().bottom}:null;
          },href);
          if(position) assert(position.top >= position.bottom - 2,"Cabecera tapa "+route+" "+href+" "+JSON.stringify(position));
        }
      }
      await page.goto(base+"/");
      await page.locator('a[href*="Web_Comercial"]').click();
      assert(await page.locator("[data-portfolio-return]").isVisible());
      await page.goto(base+"/proyectos/Web_Comercial/");
      assert.equal(await page.locator("[data-portfolio-return]").isVisible(),false);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log("Móvil correcto: "+width+" px");
    }
  } finally { if(browser) await browser.close(); server.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
