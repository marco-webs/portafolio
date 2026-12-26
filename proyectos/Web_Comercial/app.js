(function () {
  "use strict";
  const servicios = {
    corporativa: "Web corporativa", landing: "Landing page", rediseno: "Rediseño web",
    publicacion: "Publicación y entrega", otro: "Otro"
  };

  function crearResumen(datos) {
    const tipo = String(datos.tipo || "");
    const nombre = String(datos.nombre || "").trim();
    const negocio = String(datos.negocio || "").trim();
    const detalle = String(datos.detalle || "").trim();
    if (!Object.hasOwn(servicios, tipo)) return { error: "Selecciona un servicio." };
    if (!nombre || nombre.length > 100) return { error: "Indica tu nombre, con un máximo de 100 caracteres." };
    if (negocio.length > 120 || detalle.length < 10 || detalle.length > 1600)
      return { error: "Revisa el nombre del negocio y describe tu proyecto en al menos 10 caracteres." };
    return { texto: ["Consulta de proyecto web", "Servicio: " + servicios[tipo],
      "Nombre: " + nombre, negocio ? "Negocio: " + negocio : "",
      "", "Descripción:", detalle].filter((linea, i) => linea || i === 4).join("\n") };
  }

  function crearEnlaces(config, texto) {
    const resultado = {};
    const email = String(config?.email || "").trim();
    const numero = String(config?.whatsapp || "").replace(/[\s()+-]/g, "");
    if (/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(email))
      resultado.email = "mailto:" + email + "?subject=" + encodeURIComponent("Consulta de proyecto web") + "&body=" + encodeURIComponent(texto);
    if (/^[1-9]\d{7,14}$/.test(numero))
      resultado.whatsapp = "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
    return resultado;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { crearResumen, crearEnlaces };
  if (typeof document === "undefined") return;

  // El pie y el formulario usan la misma configuración de contacto.
  const contacto = window.PIDETUWEB_CONTACTO;
  const enlacesPie = crearEnlaces(contacto, "");
  const pieEmail = document.querySelector("#footer-email");
  const pieWa = document.querySelector("#footer-wa");
  if (pieEmail) {
    pieEmail.hidden = !enlacesPie.email;
    if (enlacesPie.email) {
      pieEmail.href = enlacesPie.email;
      pieEmail.textContent = String(contacto.email).trim();
    }
  }
  if (pieWa) {
    pieWa.hidden = !enlacesPie.whatsapp;
    if (enlacesPie.whatsapp) pieWa.href = enlacesPie.whatsapp.split("?")[0];
  }

  const tema = document.querySelector("#tema");
  const raiz = document.documentElement;
  tema.value = raiz.dataset.theme || "sistema";
  tema.addEventListener("change", () => {
    if (!["sistema", "claro", "oscuro"].includes(tema.value)) return;
    raiz.dataset.theme = tema.value;
    try { localStorage.setItem("pidetuweb-tema", tema.value); } catch (error) {}
  });

  const menu = document.querySelector(".mobile-nav");
  menu.querySelectorAll("a").forEach(enlace => enlace.addEventListener("click", () => { menu.open = false; }));
  menu.addEventListener("keydown", evento => {
    if (evento.key === "Escape") { menu.open = false; menu.querySelector("summary").focus(); }
  });

  const filtros = document.querySelector(".filters");
  const botones = [...filtros.querySelectorAll("button")];
  const tarjetas = [...document.querySelectorAll(".project-card")];
  const estadoFiltro = document.querySelector("#filter-status");
  function filtrar(categoria) {
    let visibles = 0;
    tarjetas.forEach(tarjeta => {
      const mostrar = categoria === "todos" || tarjeta.dataset.category === categoria;
      tarjeta.hidden = !mostrar;
      if (mostrar) visibles++;
    });
    botones.forEach(boton => boton.setAttribute("aria-pressed", String(boton.dataset.filter === categoria)));
    estadoFiltro.textContent = visibles + " proyectos visibles.";
  }
  botones.forEach(boton => boton.addEventListener("click", () => {
    const actualizar = () => filtrar(boton.dataset.filter);
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      document.startViewTransition(actualizar);
    else actualizar();
  }));
  filtros.hidden = false;

  const dialogo = document.querySelector("#project-dialog");
  let ultimoBoton;
  if (typeof dialogo.showModal === "function") {
    document.querySelectorAll("[data-detail-button]").forEach(boton => {
      boton.hidden = false;
      boton.addEventListener("click", () => {
        const tarjeta = boton.closest(".project-card");
        ultimoBoton = boton;
        dialogo.querySelector("#dialog-title").textContent = tarjeta.querySelector("h3").textContent;
        dialogo.querySelector("#dialog-category").textContent = tarjeta.querySelector(".category").textContent;
        dialogo.querySelector("#dialog-description").textContent = tarjeta.dataset.detail;
        dialogo.querySelector("#dialog-link").href = tarjeta.querySelector(".card-actions a").href;
        dialogo.showModal();
      });
    });
    dialogo.addEventListener("close", () => { if (ultimoBoton) ultimoBoton.focus(); });
  }

  const form = document.querySelector("#brief-form");
  const tipo = document.querySelector("#tipo");
  const resultado = document.querySelector("#brief-result");
  const resumen = document.querySelector("#resumen");
  const estado = document.querySelector("#brief-status");
  const email = document.querySelector("#enviar-email");
  const whatsapp = document.querySelector("#enviar-wa");
  function actualizarEnlaces() {
    const enlaces = crearEnlaces(window.PIDETUWEB_CONTACTO, resumen.value);
    for (const [elemento, url] of [[email, enlaces.email], [whatsapp, enlaces.whatsapp]]) {
      elemento.hidden = !url;
      if (url) elemento.href = url;
      else elemento.removeAttribute("href");
    }
  }
  document.querySelectorAll("[data-servicio]").forEach(enlace => enlace.addEventListener("click", () => {
    tipo.value = enlace.dataset.servicio;
  }));
  document.querySelector("#brief-fields").disabled = false;
  form.addEventListener("submit", evento => {
    evento.preventDefault();
    const datos = { tipo: tipo.value, nombre: document.querySelector("#nombre").value,
      negocio: document.querySelector("#negocio").value, detalle: document.querySelector("#detalle").value };
    const consulta = crearResumen(datos);
    if (consulta.error) {
      resumen.value = "";
      actualizarEnlaces();
      email.hidden = true;
      whatsapp.hidden = true;
      resultado.hidden = false;
      estado.textContent = consulta.error;
      return;
    }
    resumen.value = consulta.texto;
    actualizarEnlaces();
    resultado.hidden = false;
    estado.textContent = "Mensaje preparado. Revísalo antes de enviarlo.";
    resumen.focus();
  });
  resumen.addEventListener("input", actualizarEnlaces);
  document.querySelector("#copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(resumen.value);
      estado.textContent = "Mensaje copiado.";
    } catch (error) {
      resumen.focus();
      resumen.select();
      estado.textContent = "Seleccionado. Usa Ctrl+C o la opción Copiar de tu dispositivo.";
    }
  });
})();
