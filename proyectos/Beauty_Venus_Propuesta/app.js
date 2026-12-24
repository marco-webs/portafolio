const botonesCarrito = document.querySelectorAll('.btn-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const listaCarrito = document.getElementById('lista-carrito');
const totalCarrito = document.getElementById('total-carrito');
const carritoVacio = document.getElementById('carrito-vacio');
const vaciarCarritoBtn = document.getElementById('vaciar-carrito');
const btnWhatsappCarrito = document.getElementById('btn-whatsapp-carrito');

const abrirCarritoBtn = document.getElementById('abrir-carrito');
const cerrarCarritoBtn = document.getElementById('cerrar-carrito');
const panelCarrito = document.getElementById('panel-carrito');
const overlayCarrito = document.getElementById('overlay-carrito');

let carrito = JSON.parse(localStorage.getItem('carritoBeautyVenus')) || [];

function guardarCarrito() {
  localStorage.setItem('carritoBeautyVenus', JSON.stringify(carrito));
}

function formatearPrecio(precio) {
  return `${precio.toFixed(2).replace('.', ',')} €`;
}

function calcularCantidadTotal() {
  return carrito.reduce((total, producto) => total + producto.cantidad, 0);
}

function calcularTotal() {
  return carrito.reduce((total, producto) => total + producto.precio * producto.cantidad, 0);
}

function actualizarContador() {
  contadorCarrito.textContent = calcularCantidadTotal();
}

function actualizarEstadoVacio() {
  if (carrito.length === 0) {
    carritoVacio.style.display = 'block';
  } else {
    carritoVacio.style.display = 'none';
  }
}

// En esta demostración el carrito funciona localmente y no abre WhatsApp.
function actualizarBotonWhatsApp() {
  btnWhatsappCarrito.href = "#aviso-practica";
  btnWhatsappCarrito.setAttribute("data-contacto-practica", "");
}

function renderizarCarrito() {
  listaCarrito.innerHTML = '';

  carrito.forEach((producto) => {
    const li = document.createElement('li');
    li.classList.add('item-carrito');

    li.innerHTML = `
      <div class="item-carrito-superior">
        <div>
          <h3 class="item-carrito-titulo">${producto.nombre}</h3>
          <p class="item-carrito-precio">${formatearPrecio(producto.precio)} / unidad</p>
        </div>

        <strong class="item-carrito-subtotal">
          ${formatearPrecio(producto.precio * producto.cantidad)}
        </strong>
      </div>

      <div class="item-carrito-inferior">
        <div class="controles-cantidad">
          <button class="btn-cantidad disminuir" type="button" data-id="${producto.id}">-</button>
          <span class="cantidad-producto">${producto.cantidad}</span>
          <button class="btn-cantidad aumentar" type="button" data-id="${producto.id}">+</button>
        </div>
      </div>

      <button class="btn-eliminar" type="button" data-id="${producto.id}">
        Eliminar
      </button>
    `;

    listaCarrito.appendChild(li);
  });

  totalCarrito.textContent = formatearPrecio(calcularTotal());
  actualizarContador();
  actualizarEstadoVacio();
  actualizarBotonWhatsApp();
  guardarCarrito();
}

function anadirProducto(productoNuevo) {
  const productoExistente = carrito.find((producto) => producto.id === productoNuevo.id);

  if (productoExistente) {
    productoExistente.cantidad += 1;
  } else {
    carrito.push({
      ...productoNuevo,
      cantidad: 1,
    });
  }

  renderizarCarrito();
  abrirCarrito();
}

function aumentarCantidad(id) {
  const producto = carrito.find((item) => item.id === id);

  if (!producto) return;

  producto.cantidad += 1;
  renderizarCarrito();
}

function disminuirCantidad(id) {
  const producto = carrito.find((item) => item.id === id);

  if (!producto) return;

  producto.cantidad -= 1;

  if (producto.cantidad <= 0) {
    carrito = carrito.filter((item) => item.id !== id);
  }

  renderizarCarrito();
}

function eliminarProducto(id) {
  carrito = carrito.filter((producto) => producto.id !== id);
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  renderizarCarrito();
}

function abrirCarrito() {
  panelCarrito.classList.add('abierto');
  overlayCarrito.classList.add('activo');
  panelCarrito.setAttribute('aria-hidden', 'false');
  document.body.classList.add('carrito-abierto');
}

function cerrarCarrito() {
  panelCarrito.classList.remove('abierto');
  overlayCarrito.classList.remove('activo');
  panelCarrito.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('carrito-abierto');
}

botonesCarrito.forEach((boton) => {
  boton.addEventListener('click', () => {
    const producto = {
      id: boton.dataset.id,
      nombre: boton.dataset.producto,
      precio: Number(boton.dataset.precio),
    };

    anadirProducto(producto);
  });
});

listaCarrito.addEventListener('click', (evento) => {
  const id = evento.target.dataset.id;

  if (!id) return;

  if (evento.target.classList.contains('aumentar')) {
    aumentarCantidad(id);
  }

  if (evento.target.classList.contains('disminuir')) {
    disminuirCantidad(id);
  }

  if (evento.target.classList.contains('btn-eliminar')) {
    eliminarProducto(id);
  }
});

vaciarCarritoBtn.addEventListener('click', vaciarCarrito);
abrirCarritoBtn.addEventListener('click', abrirCarrito);
cerrarCarritoBtn.addEventListener('click', cerrarCarrito);
overlayCarrito.addEventListener('click', cerrarCarrito);

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') {
    cerrarCarrito();
  }
});

renderizarCarrito();
