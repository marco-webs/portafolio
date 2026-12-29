"use strict";

// Los productos se leen del catálogo visible, que es la fuente de sus precios.
const botonesCarrito = [...document.querySelectorAll(".btn-carrito")];
const catalogo = new Map(botonesCarrito.map(boton => [boton.dataset.id, {
  id: boton.dataset.id, nombre: boton.dataset.producto, precio: Number(boton.dataset.precio)
}]));
const porId = id => document.getElementById(id);
const panel = porId("panel-carrito");
const abrir = porId("abrir-carrito");
const cerrar = porId("cerrar-carrito");
const lista = porId("lista-carrito");
const contador = porId("contador-carrito");
const total = porId("total-carrito");
const vacio = porId("carrito-vacio");
const vaciar = porId("vaciar-carrito");
const clave = "carritoBeautyVenus";
let ultimoControl = null;

function cargarCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    if (!Array.isArray(guardado)) return [];
    const cantidades = new Map();
    for (const item of guardado) {
      const id = String(item?.id);
      if (!catalogo.has(id) || !Number.isSafeInteger(item.cantidad) || item.cantidad < 1) continue;
      cantidades.set(id, Math.min(99, (cantidades.get(id) || 0) + item.cantidad));
    }
    return [...cantidades].map(([id, cantidad]) => ({...catalogo.get(id), cantidad}));
  } catch { return []; }
}
let carrito = cargarCarrito();
function guardarCarrito() {
  try { localStorage.setItem(clave, JSON.stringify(carrito)); } catch { /* El carrito sigue funcionando en memoria. */ }
}
const euros = valor => new Intl.NumberFormat("es-ES", {style:"currency",currency:"EUR"}).format(valor);
function crear(tag, clase, texto) {
  const nodo = document.createElement(tag);
  if (clase) nodo.className = clase;
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}
function control(producto, accion, texto, clase, etiqueta) {
  const boton = crear("button", clase, texto);
  boton.type = "button";
  boton.dataset.id = producto.id;
  boton.dataset.accion = accion;
  boton.setAttribute("aria-label", etiqueta + " " + producto.nombre);
  return boton;
}
function renderizarCarrito() {
  lista.replaceChildren();
  let cantidad = 0, importe = 0;
  for (const producto of carrito) {
    cantidad += producto.cantidad;
    importe += Math.round(producto.precio * 100) * producto.cantidad;
    const li = crear("li","item-carrito");
    const arriba = crear("div","item-carrito-superior");
    const detalle = crear("div");
    detalle.append(crear("h3","item-carrito-titulo",producto.nombre),
      crear("p","item-carrito-precio",euros(producto.precio)+" / unidad"));
    arriba.append(detalle, crear("strong","item-carrito-subtotal",euros(producto.precio * producto.cantidad)));
    const abajo = crear("div","item-carrito-inferior");
    const controles = crear("div","controles-cantidad");
    const menos = control(producto,"disminuir","−","btn-cantidad disminuir","Reducir cantidad de");
    const mas = control(producto,"aumentar","+","btn-cantidad aumentar","Aumentar cantidad de");
    mas.disabled = producto.cantidad >= 99;
    controles.append(menos, crear("span","cantidad-producto",String(producto.cantidad)), mas);
    abajo.append(controles, control(producto,"eliminar","Eliminar","btn-eliminar","Eliminar"));
    li.append(arriba, abajo);
    lista.append(li);
  }
  contador.textContent = cantidad;
  total.textContent = euros(importe / 100);
  vacio.hidden = carrito.length !== 0;
  vaciar.disabled = carrito.length === 0;
  guardarCarrito();
}
function modificar(id, accion) {
  const item = carrito.find(p=>p.id === id);
  if (!item) return;
  if (accion === "aumentar") item.cantidad = Math.min(99, item.cantidad + 1);
  if (accion === "disminuir") item.cantidad--;
  if (accion === "eliminar" || item.cantidad <= 0) carrito = carrito.filter(p=>p.id !== id);
  renderizarCarrito();
}
function abrirCarrito(controlOrigen) {
  if (panel.open) return;
  ultimoControl = controlOrigen;
  document.querySelectorAll(".menu-movil[open]").forEach(menu => menu.open = false);
  panel.showModal();
  document.body.classList.add("carrito-abierto");
  abrir.setAttribute("aria-expanded","true");
  cerrar.focus({preventScroll:true});
}
function cerrarCarrito() { if (panel.open) panel.close(); }
panel.addEventListener("close", () => {
  document.body.classList.remove("carrito-abierto");
  abrir.setAttribute("aria-expanded","false");
  (ultimoControl || abrir).focus({preventScroll:true});
});
panel.addEventListener("click", e => {
  if (e.target !== panel) return;
  const r = panel.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrarCarrito();
});
botonesCarrito.forEach(boton => boton.addEventListener("click", () => {
  const producto = catalogo.get(boton.dataset.id);
  const existente = carrito.find(p=>p.id===producto.id);
  if (existente) existente.cantidad = Math.min(99, existente.cantidad+1);
  else carrito.push({...producto,cantidad:1});
  renderizarCarrito();
  abrirCarrito(boton);
}));
lista.addEventListener("click", e => {
  const boton = e.target.closest("button[data-accion]");
  if (!boton) return;
  const {id, accion} = boton.dataset;
  modificar(id, accion);
  const siguiente = [...lista.querySelectorAll("button[data-accion]")].find(b=>b.dataset.id===id && b.dataset.accion===accion && !b.disabled);
  (siguiente || cerrar).focus({preventScroll:true});
});
vaciar.addEventListener("click", () => { carrito=[]; renderizarCarrito(); cerrar.focus({preventScroll:true}); });
abrir.addEventListener("click", () => abrirCarrito(abrir));
cerrar.addEventListener("click", cerrarCarrito);

// Navegación: la medición compartida actualiza --cabecera-movil también en escritorio.
// El menú móvil se cierra antes de ejecutar el salto nativo al ancla.
const cabecera = document.querySelector(".header");
const secciones = [...document.querySelectorAll("main section[id]")];
const enlaces = [...document.querySelectorAll(".header nav a[href^='#']")];
let pendiente = false;
function actualizarNavegacion() {
  pendiente=false;
  const borde = cabecera.getBoundingClientRect().bottom + 20;
  let actual = "inicio";
  for (const seccion of secciones) {
    if (seccion.getBoundingClientRect().top <= borde) actual = seccion.id;
  }
  // Al final del documento, los últimos apartados pueden verse sin llegar arriba.
  if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight-2) {
    const solicitada = secciones.find(s => "#"+s.id === window.location.hash);
    const posicion = solicitada?.getBoundingClientRect().top;
    actual = solicitada && posicion >= cabecera.getBoundingClientRect().bottom && posicion < window.innerHeight
      ? solicitada.id : secciones.at(-1).id;
  }
  enlaces.forEach(enlace => {
    if (enlace.hash === "#"+actual) enlace.setAttribute("aria-current","location");
    else enlace.removeAttribute("aria-current");
  });
}
function programarNavegacion() {
  if (!pendiente) { pendiente=true; window.requestAnimationFrame(actualizarNavegacion); }
}
window.addEventListener("scroll",programarNavegacion,{passive:true});
window.addEventListener("resize",programarNavegacion);
window.addEventListener("hashchange",programarNavegacion);
renderizarCarrito();
actualizarNavegacion();
