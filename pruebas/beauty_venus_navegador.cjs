// Prueba de interfaz real con Playwright + Chromium. No envía mensajes.
const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
const url=pathToFileURL(path.resolve(__dirname,"../proyectos/Beauty_Venus_Propuesta/index.html")).href;
(async()=>{
 let browser;
 try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
  for(const width of [320,390,760,1024,1366]) {
   const page=await browser.newPage({viewport:{width,height:width>=1024?608:844},reducedMotion:"reduce"});
   const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(url);
   assert.equal(await page.locator("[data-portfolio-return]").isVisible(),false);
   assert.equal(await page.locator(".categoria-card").count(),5);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Desbordamiento "+width);
   for(const id of ["categorias","ventajas","proceso","contacto","aviso-legal","inicio"]) {
    if(await page.locator(".menu-movil").isVisible()){
     await page.locator(".menu-movil summary").click();
     await page.locator('.menu-movil a[href="#'+id+'"]').click();
     assert.equal(await page.locator(".menu-movil").evaluate(el=>el.open),false);
    }else await page.locator('.nav a[href="#'+id+'"]').click();
    await page.waitForFunction(id=>{
     const target=document.getElementById(id).getBoundingClientRect();
     const header=document.querySelector(".header").getBoundingClientRect();
     return target.top>=header.bottom-2 && target.top<innerHeight;
    },id);
   }
   await page.locator(".btn-carrito").first().click();
   assert(await page.locator("#panel-carrito").isVisible());
   assert.equal(await page.locator("#contador-carrito").textContent(),"1");
   assert.match(await page.locator("#total-carrito").textContent(),/39,95/);
   await page.locator(".aumentar").click();
   assert.match(await page.locator("#total-carrito").textContent(),/79,90/);
   await page.locator("#btn-whatsapp-carrito").click();
   assert(await page.locator(".aviso-practica-dialogo").isVisible());
   await page.locator(".aviso-practica-dialogo button").click();
   await page.keyboard.press("Escape");
   assert.equal(await page.locator("#panel-carrito").isVisible(),false);
   assert(await page.locator(".btn-carrito").first().evaluate(e=>e===document.activeElement));
   await page.locator(".volver-arriba").click();
   await page.waitForFunction(()=>scrollY<2);
   await page.goto(url+"?origen=portafolio");
   assert(await page.locator("[data-portfolio-return]").isVisible());
   assert.deepEqual(errors,[]);
   await page.close();
   console.log("Beauty Venus verificada: "+width+" px");
  }
 }finally{if(browser)await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
