(function () {
  "use strict";

  const servicios = ["Interiores", "Exteriores", "Decoración", "Preparación y remates", "Otro"];

  function prepararMensaje(datos) {
    const servicio = String(datos.servicio || "").trim();
    const zona = String(datos.zona || "").trim();
    const detalle = String(datos.detalle || "").trim();
    if (!servicios.includes(servicio)) return { error: "Selecciona un servicio válido." };
    if (zona.length < 2 || zona.length > 100) return { error: "Indica una zona de entre 2 y 100 caracteres." };
    if (detalle.length < 10 || detalle.length > 1200) return { error: "Describe el trabajo en al menos 10 caracteres." };
    return { texto: "Hola, me gustaría solicitar un presupuesto para " + servicio.toLowerCase() +
      ".\nZona: " + zona + "\nDetalles: " + detalle + "\nGracias." };
  }

  function crearEnlace(config, mensaje) {
    if (!mensaje.trim()) return null;
    const numero = String(config.whatsapp || "").trim();
    const email = String(config.email || "").trim();
    if (/^[1-9]\d{7,14}$/.test(numero)) {
      return { href: "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje), etiqueta: "Abrir WhatsApp" };
    }
    if (/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email)) {
      return { href: "mailto:" + email + "?subject=" + encodeURIComponent("Consulta de presupuesto") +
        "&body=" + encodeURIComponent(mensaje), etiqueta: "Abrir correo" };
    }
    return null;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { prepararMensaje, crearEnlace };
  if (typeof document === "undefined") return;

  const id = nombre => document.getElementById(nombre);
  const menu = document.querySelector(".mobile-nav");
  if (menu) {
    menu.querySelectorAll("a").forEach(enlace => enlace.addEventListener("click", () => { menu.open = false; }));
    menu.addEventListener("keydown", evento => {
      if (evento.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  }

  const filtros = Array.from(document.querySelectorAll("[data-filter]"));
  const figuras = Array.from(document.querySelectorAll(".gallery figure"));
  const dialogo = id("lightbox");
  let visibles = figuras.slice();
  let actual = 0;
  let origen = null;

  function mostrarImagen(indice) {
    if (!visibles.length) return;
    actual = (indice + visibles.length) % visibles.length;
    const figura = visibles[actual];
    const imagen = figura.querySelector("img");
    id("lightbox-img").src = imagen.src;
    id("lightbox-img").alt = imagen.alt;
    id("lightbox-caption").textContent = figura.querySelector("strong").textContent + " · " + (actual + 1) + " de " + visibles.length;
  }

  filtros.forEach(boton => boton.addEventListener("click", () => {
    const filtro = boton.dataset.filter;
    filtros.forEach(item => item.setAttribute("aria-pressed", String(item === boton)));
    visibles = figuras.filter(figura => filtro === "todas" || figura.dataset.category === filtro);
    figuras.forEach(figura => { figura.hidden = !visibles.includes(figura); });
    id("gallery-status").textContent = visibles.length + " referencias visibles.";
  }));
  const grupoFiltros = document.querySelector(".filters");
  if (grupoFiltros && filtros.length) grupoFiltros.hidden = false;

  if (dialogo && typeof dialogo.showModal === "function") {
    figuras.forEach(figura => {
      const enlace = figura.querySelector("[data-gallery]");
      enlace.addEventListener("click", evento => {
        if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
        evento.preventDefault();
        origen = enlace;
        mostrarImagen(visibles.indexOf(figura));
        dialogo.showModal();
        id("cerrar").focus();
      });
    });
    id("cerrar").addEventListener("click", () => dialogo.close());
    id("anterior").addEventListener("click", () => mostrarImagen(actual - 1));
    id("siguiente").addEventListener("click", () => mostrarImagen(actual + 1));
    dialogo.addEventListener("keydown", evento => {
      if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
        evento.preventDefault();
        mostrarImagen(actual + (evento.key === "ArrowRight" ? 1 : -1));
      }
    });
    dialogo.addEventListener("click", evento => { if (evento.target === dialogo) dialogo.close(); });
    dialogo.addEventListener("close", () => { if (origen) origen.focus(); });
  }

  const form = id("quote-form");
  if (!form) return;
  const campos = id("quote-fields");
  const servicio = id("servicio");
  const resultado = id("quote-result");
  const mensaje = id("mensaje");
  const estado = id("quote-status");
  const enviar = id("enviar");
  campos.disabled = false;
  document.querySelectorAll("[data-servicio]").forEach(enlace => enlace.addEventListener("click", () => {
    if (servicios.includes(enlace.dataset.servicio)) {
      servicio.value = enlace.dataset.servicio;
      resultado.hidden = true;
    }
  }));

  function actualizarEnvio() {
    const enlace = crearEnlace(window.BROCHA_VIVA_CONFIG || {}, mensaje.value);
    enviar.hidden = !enlace;
    if (enlace) {
      enviar.href = enlace.href;
      enviar.textContent = enlace.etiqueta;
    } else {
      enviar.removeAttribute("href");
    }
  }
  form.addEventListener("input", evento => {
    if (evento.target === mensaje) {
      actualizarEnvio();
      estado.textContent = "";
    } else {
      resultado.hidden = true;
    }
  });
  form.addEventListener("change", evento => { if (evento.target !== mensaje) resultado.hidden = true; });
  form.addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = prepararMensaje({ servicio: servicio.value, zona: id("zona").value, detalle: id("detalle").value });
    resultado.hidden = false;
    if (datos.error) {
      mensaje.value = "";
      actualizarEnvio();
      estado.textContent = datos.error;
      estado.focus?.();
      return;
    }
    mensaje.value = datos.texto;
    actualizarEnvio();
    estado.textContent = enviar.hidden
      ? "Mensaje listo para copiar. No hay un contacto configurado."
      : "Revisa el mensaje antes de abrir la aplicación de contacto.";
    mensaje.focus();
  });
  id("copiar").addEventListener("click", async () => {
    if (!mensaje.value.trim()) { estado.textContent = "Escribe un mensaje antes de copiar."; return; }
    try {
      await navigator.clipboard.writeText(mensaje.value);
      estado.textContent = "Mensaje copiado.";
    } catch {
      mensaje.focus();
      mensaje.select();
      estado.textContent = "Mensaje seleccionado. Usa Ctrl+C o la opción Copiar de tu dispositivo.";
    }
  });
})();
