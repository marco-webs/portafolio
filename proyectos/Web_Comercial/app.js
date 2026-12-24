/* =====================================================
   CONFIGURACIÓN GENERAL DEL BOTÓN DE WHATSAPP
===================================================== */

const botonWhatsappPrincipal = document.querySelector('#botonWhatsappPrincipal'); // Seleccionamos el botón principal de WhatsApp.
const numeroWhatsapp = '34601863083'; // Guardamos el número una sola vez para reutilizarlo.
const enlacesNav = document.querySelectorAll('.nav a'); // Seleccionamos todos los enlaces del menú.

const mensajesWhatsapp = {
  hero: 'Hola, he visto tu web y quiero pedir información sobre una página web para mi negocio.', // Mensaje general inicial.
  servicios:
    'Hola, he visto tus servicios y quiero información sobre qué tipo de página web me recomendarías.', // Mensaje para servicios.
  beneficios:
    'Hola, he visto las ventajas de tener una web y quiero saber cómo podría ayudar a mi negocio.', // Mensaje para beneficios.
  proceso:
    'Hola, he visto cómo trabajas y quiero saber cuáles serían los siguientes pasos para hacer mi web.', // Mensaje para proceso.
  proyectos:
    'Hola, he visto tus ejemplos de proyectos y quiero información sobre una web parecida para mi negocio.', // Mensaje para proyectos.
  contacto:
    'Hola, he llegado a la sección de contacto y quiero hablar contigo sobre mi proyecto web.', // Mensaje para contacto.
}; // Objeto que relaciona secciones con mensajes.

/* =====================================================
   FUNCIONES DEL BOTÓN DE WHATSAPP
===================================================== */

const construirEnlaceWhatsapp = (mensaje) => {
  const mensajeCodificado = encodeURIComponent(mensaje); // Codificamos el texto para usarlo dentro de una URL.
  return `https://wa.me/${numeroWhatsapp}?text=${mensajeCodificado}`; // Devolvemos el enlace completo.
}; // Función que construye la URL final.

const actualizarBotonWhatsapp = (seccion) => {
  if (!botonWhatsappPrincipal) return; // Si no existe el botón, salimos para no generar errores.

  const mensaje = mensajesWhatsapp[seccion] || mensajesWhatsapp.hero; // Buscamos el mensaje de la sección o usamos el del hero.
  const enlace = construirEnlaceWhatsapp(mensaje); // Generamos el nuevo enlace.

  botonWhatsappPrincipal.href = enlace; // Actualizamos el href del botón.
  botonWhatsappPrincipal.setAttribute('data-seccion-activa', seccion); // Guardamos la sección activa como dato.
  botonWhatsappPrincipal.setAttribute('aria-label', `Abrir WhatsApp para la sección ${seccion}`); // Mejoramos accesibilidad.
}; // Función que adapta el botón a cada sección.

const detectarSeccionInicial = () => {
  const hashActual = window.location.hash.replace('#', ''); // Leemos el hash actual quitando el símbolo #.

  if (hashActual && mensajesWhatsapp[hashActual]) {
    actualizarBotonWhatsapp(hashActual); // Si el hash coincide con una sección válida, usamos ese mensaje.
  } else {
    actualizarBotonWhatsapp('hero'); // Si no, dejamos el mensaje general del hero.
  }
}; // Función para dejar el botón bien al cargar.

detectarSeccionInicial(); // Ejecutamos la detección inicial.

/* =====================================================
   MENÚ ACTIVO
===================================================== */

const quitarActivoNav = () => {
  enlacesNav.forEach((enlace) => {
    enlace.classList.remove('activo'); // Quitamos la clase activo de todos los enlaces del menú.
  });
}; // Función para limpiar el enlace activo del menú.

const marcarEnlaceActivo = (idSeccion) => {
  quitarActivoNav(); // Primero limpiamos cualquier enlace activo anterior.

  const enlaceActivo = document.querySelector(`.nav a[href="#${idSeccion}"]`); // Buscamos el enlace que apunta a la sección visible.

  if (enlaceActivo) {
    enlaceActivo.classList.add('activo'); // Si existe, lo marcamos como activo.
  }
}; // Función que marca en el menú la sección actual.

/* =====================================================
   OBSERVADOR DE SECCIONES
===================================================== */

const seccionesObservables = document.querySelectorAll(
  '#hero, #servicios, #beneficios, #proceso, #proyectos, #contacto'
); // Seleccionamos solo las secciones reales de la página.

// La sección activa depende de su posición, incluso si es más alta que la pantalla.
let actualizacionPendiente = false;
const cabecera = document.querySelector(".header");

const actualizarSeccionVisible = () => {
  actualizacionPendiente = false;
  if (!seccionesObservables.length) return;
  const limite = Math.max(0, cabecera?.getBoundingClientRect().bottom || 0) + 32;
  let actual = seccionesObservables[0];
  for (const seccion of seccionesObservables) {
    if (seccion.getBoundingClientRect().top <= limite) actual = seccion;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    actual = seccionesObservables[seccionesObservables.length - 1];
  }
  actualizarBotonWhatsapp(actual.id);
  marcarEnlaceActivo(actual.id);
};

const solicitarActualizacion = () => {
  if (actualizacionPendiente) return;
  actualizacionPendiente = true;
  window.requestAnimationFrame(actualizarSeccionVisible);
};

window.addEventListener("scroll", solicitarActualizacion, { passive: true });
window.addEventListener("resize", solicitarActualizacion);
solicitarActualizacion();

enlacesNav.forEach((enlace) => {
  enlace.addEventListener('click', () => {
    const destino = enlace.getAttribute('href'); // Leemos el destino del enlace.

    if (!destino || !destino.startsWith('#')) return; // Si no apunta a una sección interna, salimos.

    const idSeccion = destino.replace('#', ''); // Quitamos el símbolo # para quedarnos solo con el id.

    if (mensajesWhatsapp[idSeccion]) {
      actualizarBotonWhatsapp(idSeccion); // Actualizamos el botón antes de que termine el desplazamiento.
      marcarEnlaceActivo(idSeccion); // Marcamos también el enlace del menú al hacer clic.
    }
  });
});

/* =====================================================
   FILTRO DE PROYECTOS
===================================================== */

const botonesFiltro = document.querySelectorAll('.boton-filtro'); // Seleccionamos todos los botones de filtro.
const tarjetasProyecto = document.querySelectorAll('.tarjeta-proyecto'); // Seleccionamos todas las tarjetas de proyecto.

const quitarActivoFiltros = () => {
  botonesFiltro.forEach((boton) => {
    boton.classList.remove('activo'); // Quitamos la clase activo de todos los botones.
  });
}; // Función para limpiar el estado activo.

const filtrarProyectos = (categoria) => {
  tarjetasProyecto.forEach((tarjeta) => {
    const categoriaTarjeta = tarjeta.dataset.categoria; // Leemos la categoría guardada en el HTML.

    if (categoria === 'todos' || categoria === categoriaTarjeta) {
      tarjeta.classList.remove('oculto'); // Si coincide o estamos en "todos", mostramos la tarjeta.
    } else {
      tarjeta.classList.add('oculto'); // Si no coincide, ocultamos la tarjeta.
    }
  });
}; // Función principal del filtrado.

botonesFiltro.forEach((boton) => {
  boton.addEventListener('click', () => {
    const filtroSeleccionado = boton.dataset.filtro; // Leemos el valor del filtro pulsado.

    quitarActivoFiltros(); // Quitamos el estado activo anterior.
    boton.classList.add('activo'); // Marcamos como activo el botón pulsado.

    filtrarProyectos(filtroSeleccionado); // Aplicamos el filtro correspondiente.
  });
});

/* =====================================================
   MODAL DE PROYECTOS
===================================================== */

const modalProyecto = document.querySelector('#modalProyecto'); // Seleccionamos el contenedor principal de la modal.
const modalOverlay = document.querySelector('#modalOverlay'); // Seleccionamos el fondo oscuro de la modal.
const modalCerrar = document.querySelector('#modalCerrar'); // Seleccionamos el botón de cerrar.
const modalImagen = document.querySelector('#modalImagen'); // Seleccionamos la imagen de la modal.
const modalTitulo = document.querySelector('#modalTitulo'); // Seleccionamos el título de la modal.
const modalDescripcion = document.querySelector('#modalDescripcion'); // Seleccionamos la descripción general de la modal.
const modalTipo = document.querySelector('#modalTipo'); // Seleccionamos la etiqueta del tipo de proyecto.
const modalProblema = document.querySelector('#modalProblema'); // Seleccionamos el texto del problema que resuelve.
const modalListaBeneficios = document.querySelector('#modalListaBeneficios'); // Seleccionamos la lista de beneficios.
const modalEnlace = document.querySelector('#modalEnlace'); // Seleccionamos el botón enlace de la modal.
const modalWhatsapp = document.querySelector('#modalWhatsapp'); // Seleccionamos el botón de WhatsApp de la modal.
const botonesVerDetalles = document.querySelectorAll('.boton-ver-detalles'); // Seleccionamos solo los botones que deben abrir la modal.

const abrirModalProyecto = (tarjeta) => {
  const titulo = tarjeta.dataset.titulo; // Leemos el título del proyecto desde el HTML.
  const descripcion = tarjeta.dataset.descripcion; // Leemos la descripción del proyecto desde el HTML.
  const imagen = tarjeta.dataset.imagen; // Leemos la ruta de la imagen desde el HTML.
  const enlace = tarjeta.dataset.enlace; // Leemos el enlace del proyecto desde el HTML.
  const tipo = tarjeta.dataset.tipo; // Leemos el tipo de proyecto.
  const problema = tarjeta.dataset.problema; // Leemos el problema que ayuda a resolver.
  const beneficio1 = tarjeta.dataset.beneficio1; // Leemos el primer beneficio.
  const beneficio2 = tarjeta.dataset.beneficio2; // Leemos el segundo beneficio.
  const beneficio3 = tarjeta.dataset.beneficio3; // Leemos el tercer beneficio.
  const mensajeWhatsapp = tarjeta.dataset.whatsapp; // Leemos el mensaje personalizado de WhatsApp.

  modalTitulo.textContent = titulo; // Insertamos el título en la modal.
  modalDescripcion.textContent = descripcion; // Insertamos la descripción en la modal.
  modalImagen.src = imagen; // Insertamos la imagen en la modal.
  modalImagen.alt = `Vista previa de ${titulo}`; // Añadimos un texto alternativo adecuado.
  modalTipo.textContent = tipo; // Insertamos el tipo de proyecto.
  modalProblema.textContent = problema; // Insertamos el problema que ayuda a resolver.
  modalEnlace.href = enlace; // Insertamos el enlace del proyecto.
  modalEnlace.textContent = 'Ver proyecto'; // Mostramos siempre un texto claro y directo.
  modalWhatsapp.href = construirEnlaceWhatsapp(mensajeWhatsapp); // Construimos el enlace de WhatsApp con el mensaje personalizado.

  modalListaBeneficios.innerHTML = ''; // Limpiamos la lista antes de volver a llenarla.

  const beneficios = [beneficio1, beneficio2, beneficio3]; // Agrupamos los beneficios en un array.

  beneficios.forEach((beneficio) => {
    if (!beneficio) return; // Si algún beneficio no existe, lo ignoramos.

    const item = document.createElement('li'); // Creamos un nuevo elemento de lista.
    item.textContent = beneficio; // Asignamos el texto del beneficio.
    modalListaBeneficios.appendChild(item); // Añadimos el beneficio a la lista.
  });

  modalProyecto.classList.add('abierta'); // Mostramos la modal.
  modalProyecto.setAttribute('aria-hidden', 'false'); // Indicamos que ya no está oculta para accesibilidad.
  document.body.classList.add('modal-abierta'); // Bloqueamos el desplazamiento del body.
}; // Función que abre la modal con datos dinámicos.

const cerrarModalProyecto = () => {
  modalProyecto.classList.remove('abierta'); // Ocultamos la modal.
  modalProyecto.setAttribute('aria-hidden', 'true'); // Indicamos que vuelve a estar oculta.
  document.body.classList.remove('modal-abierta'); // Recuperamos el desplazamiento normal del body.
}; // Función que cierra la modal.

botonesVerDetalles.forEach((boton) => {
  boton.addEventListener('click', (evento) => {
    evento.preventDefault(); // Evitamos comportamientos no deseados del botón.

    const tarjeta = boton.closest('.tarjeta-proyecto'); // Buscamos la tarjeta contenedora más cercana.

    if (!tarjeta) return; // Si no encontramos tarjeta, salimos por seguridad.

    abrirModalProyecto(tarjeta); // Abrimos la modal solo desde el botón "Ver detalles".
  });
});

modalCerrar.addEventListener('click', cerrarModalProyecto); // Cerramos la modal al pulsar el botón ×.
modalOverlay.addEventListener('click', cerrarModalProyecto); // Cerramos la modal al pulsar fuera del contenido.

document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && modalProyecto.classList.contains('abierta')) {
    cerrarModalProyecto(); // Cerramos la modal si el usuario pulsa Escape.
  }
});

/* =====================================================
   SELECCIÓN DE ELEMENTOS DEL FORMULARIO
===================================================== */

const formulario = document.querySelector('#formulario'); // Seleccionamos el formulario completo.
const nombre = document.querySelector('#nombre'); // Seleccionamos el campo nombre.
const correo = document.querySelector('#correo'); // Seleccionamos el campo correo.
const mensaje = document.querySelector('#mensaje'); // Seleccionamos el textarea mensaje.

const errorNombre = document.querySelector('#errorNombre'); // Seleccionamos la zona de error del nombre.
const errorCorreo = document.querySelector('#errorCorreo'); // Seleccionamos la zona de error del correo.
const errorMensaje = document.querySelector('#errorMensaje'); // Seleccionamos la zona de error del mensaje.
const mensajeExito = document.querySelector('#mensajeExito'); // Seleccionamos la zona de éxito.
const contadorMensaje = document.querySelector('#contadorMensaje'); // Seleccionamos el contador de caracteres.

/* =====================================================
   FUNCIONES VISUALES
===================================================== */

const marcarValido = (campo) => {
  campo.classList.remove('invalido'); // Quitamos la clase inválido si existía.
  campo.classList.add('valido'); // Añadimos la clase válido.
}; // Función para marcar visualmente un campo correcto.

const marcarInvalido = (campo) => {
  campo.classList.remove('valido'); // Quitamos la clase válido si existía.
  campo.classList.add('invalido'); // Añadimos la clase inválido.
}; // Función para marcar visualmente un campo incorrecto.

const limpiarEstado = (campo) => {
  campo.classList.remove('valido', 'invalido'); // Dejamos el campo en estado neutro.
}; // Función para limpiar el estado visual.

/* =====================================================
   VALIDACIONES
===================================================== */

const validarNombre = () => {
  const valor = nombre.value.trim();
  if (valor.length < 2 || valor.length > 100) {
    errorNombre.textContent = "Introduce un nombre de entre 2 y 100 caracteres.";
    marcarInvalido(nombre);
    return false;
  }
  marcarValido(nombre);
  return true;
};

const validarCorreo = () => {
  const valorCorreo = correo.value.trim(); // Guardamos el correo sin espacios sobrantes.
  const formatoCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Comprobación básica del formato.

  errorCorreo.textContent = ''; // Limpiamos errores anteriores.

  if (valorCorreo === '') {
    errorCorreo.textContent = 'El correo es obligatorio'; // Mostramos error si está vacío.
    marcarInvalido(correo); // Marcamos el campo como inválido.
    return false; // Devolvemos false porque la validación falla.
  }

  if (!formatoCorreo.test(valorCorreo)) {
    errorCorreo.textContent = 'Introduce un correo válido'; // Mostramos error si el formato es incorrecto.
    marcarInvalido(correo); // Marcamos el campo como inválido.
    return false; // Devolvemos false porque la validación falla.
  }

  marcarValido(correo); // Marcamos el campo como válido.
  return true; // Devolvemos true porque la validación es correcta.
}; // Función de validación del correo.

const validarMensaje = () => {
  const valorMensaje = mensaje.value.trim(); // Guardamos el mensaje sin espacios sobrantes.

  errorMensaje.textContent = ''; // Limpiamos errores anteriores.

  if (valorMensaje === '') {
    errorMensaje.textContent = 'El mensaje es obligatorio'; // Mostramos error si está vacío.
    marcarInvalido(mensaje); // Marcamos el campo como inválido.
    return false; // Devolvemos false porque la validación falla.
  }

  if (valorMensaje.length < 10) {
    errorMensaje.textContent = 'El mensaje debe tener al menos 10 caracteres'; // Mostramos error si es demasiado corto.
    marcarInvalido(mensaje); // Marcamos el campo como inválido.
    return false; // Devolvemos false porque la validación falla.
  }

  marcarValido(mensaje); // Marcamos el campo como válido.
  return true; // Devolvemos true porque la validación es correcta.
}; // Función de validación del mensaje.

/* =====================================================
   LIMPIEZA DEL FORMULARIO
===================================================== */

const limpiarFormulario = () => {
  formulario.reset(); // Reiniciamos los valores del formulario.

  limpiarEstado(nombre); // Limpiamos el estado del nombre.
  limpiarEstado(correo); // Limpiamos el estado del correo.
  limpiarEstado(mensaje); // Limpiamos el estado del mensaje.

  errorNombre.textContent = ''; // Limpiamos mensaje de error del nombre.
  errorCorreo.textContent = ''; // Limpiamos mensaje de error del correo.
  errorMensaje.textContent = ''; // Limpiamos mensaje de error del mensaje.

  contadorMensaje.textContent = '0 / 200'; // Reiniciamos el contador visual.
  contadorMensaje.classList.remove('limite'); // Quitamos la clase de límite.
}; // Función para dejar el formulario limpio tras un envío correcto.

/* =====================================================
   NOMBRE EN TIEMPO REAL
===================================================== */

nombre.addEventListener("input", () => {
  errorNombre.textContent = "";
  limpiarEstado(nombre);
});

/* =====================================================
   VALIDACIÓN AL SALIR DEL CAMPO
===================================================== */

nombre.addEventListener('blur', validarNombre); // Validamos el nombre al perder el foco.
correo.addEventListener('blur', validarCorreo); // Validamos el correo al perder el foco.
mensaje.addEventListener('blur', validarMensaje); // Validamos el mensaje al perder el foco.

/* =====================================================
   CONTROL DEL ENTER
===================================================== */

nombre.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault(); // Evitamos que Enter envíe el formulario.

    const nombreValido = validarNombre(); // Validamos el nombre en ese momento.

    if (nombreValido) {
      correo.focus(); // Si es válido, pasamos al siguiente campo.
    }
  }
});

correo.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault(); // Evitamos el envío implícito del formulario.

    const correoValido = validarCorreo(); // Validamos el correo en ese momento.

    if (correoValido) {
      mensaje.focus(); // Si es válido, pasamos al siguiente campo.
    }
  }
});

/* =====================================================
   CONTADOR DE MENSAJE
===================================================== */

mensaje.addEventListener('input', () => {
  const maximo = 200; // Definimos el máximo de caracteres.
  let valorMensaje = mensaje.value; // Guardamos el contenido actual.

  if (valorMensaje.length > maximo) {
    valorMensaje = valorMensaje.slice(0, maximo); // Recortamos si supera el máximo.
    mensaje.value = valorMensaje; // Sustituimos el valor visible por la versión recortada.
  }

  contadorMensaje.textContent = `${valorMensaje.length} / ${maximo}`; // Actualizamos el contador.

  if (valorMensaje.length >= maximo) {
    contadorMensaje.classList.add('limite'); // Marcamos visualmente el límite.
  } else {
    contadorMensaje.classList.remove('limite'); // Quitamos esa marca si está por debajo.
  }
});

/* =====================================================
   ENVÍO DEL FORMULARIO
===================================================== */

const abrirCorreo = document.querySelector("#abrirCorreo");
const destinatario = "marco.jimenez.abadia@gmail.com";

formulario.addEventListener("input", () => {
  abrirCorreo.hidden = true;
  abrirCorreo.removeAttribute("href");
  mensajeExito.textContent = "";
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const validaciones = [validarNombre(), validarCorreo(), validarMensaje()];
  if (!validaciones.every(Boolean)) {
    abrirCorreo.hidden = true;
    mensajeExito.textContent = "";
    const campos = [nombre, correo, mensaje];
    campos[validaciones.indexOf(false)].focus();
    return;
  }
  const asunto = "Consulta sobre un proyecto web";
  const cuerpo = "Nombre: " + nombre.value.trim() + "\nCorreo: " + correo.value.trim()
    + "\n\n" + mensaje.value.trim();
  abrirCorreo.href = "mailto:" + destinatario + "?subject=" + encodeURIComponent(asunto)
    + "&body=" + encodeURIComponent(cuerpo);
  abrirCorreo.hidden = false;
  mensajeExito.textContent = "Correo preparado. Ábrelo y revisa el mensaje antes de enviarlo.";
});

/* =====================================================
   ANIMACIONES AL HACER DESPLAZAMIENTO
===================================================== */

const elementosAnimados = document.querySelectorAll(
  '.tarjeta-servicio, .tarjeta-beneficio, .paso, .tarjeta-proyecto, .contacto-info, .formulario-contacto'
); // Seleccionamos los elementos que queremos animar al entrar en pantalla.

if ("IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observadorAnimaciones = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visible");
        observadorAnimaciones.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.18 });
  elementosAnimados.forEach((elemento) => {
    elemento.classList.add("animar-scroll");
    observadorAnimaciones.observe(elemento);
  });
}
