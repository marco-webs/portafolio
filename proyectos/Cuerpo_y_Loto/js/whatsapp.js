(function () {
  "use strict";

  function enlaceWhatsApp(numero, mensaje) {
    // Solo se construye un enlace cuando hay un número internacional configurado.
    if (!/^[1-9]\d{7,14}$/.test(numero) || !mensaje.trim()) return "";
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensaje.trim());
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { enlaceWhatsApp };
  if (typeof document === "undefined") return;

  const mensaje = document.getElementById("mensaje-whatsapp");
  const abrir = document.getElementById("abrir-whatsapp");
  const aviso = document.getElementById("aviso-whatsapp");
  const copiar = document.getElementById("copiar-mensaje");
  const opciones = Array.from(document.querySelectorAll("[data-motivo]"));
  const numero = (window.CUERPO_Y_LOTO_CONFIG || {}).whatsapp || "";
  const textos = {
    cita: "Hola, me gustaría solicitar una cita para un masaje. ¿Qué disponibilidad tienes? Gracias.",
    info: "Hola, me gustaría recibir información sobre los masajes. Gracias."
  };
  if (!mensaje || !abrir || !aviso || !copiar) return;

  function actualizar() {
    const enlace = enlaceWhatsApp(numero, mensaje.value);
    abrir.hidden = !enlace;
    if (enlace) {
      abrir.href = enlace;
      aviso.textContent = "WhatsApp se abrirá con el mensaje preparado. Tú decides cuándo enviarlo.";
    } else {
      abrir.removeAttribute("href");
      aviso.textContent = /^[1-9]\d{7,14}$/.test(numero)
        ? "Escribe un mensaje para continuar."
        : "El número de Manu todavía no está configurado. El envío está desactivado.";
    }
  }

  function elegir(motivo, texto) {
    if (!Object.prototype.hasOwnProperty.call(textos, motivo)) return;
    opciones.forEach(function (opcion) {
      opcion.setAttribute("aria-pressed", String(opcion.dataset.motivo === motivo));
    });
    mensaje.value = texto || textos[motivo];
    actualizar();
  }

  opciones.forEach(function (opcion) {
    opcion.addEventListener("click", function () { elegir(opcion.dataset.motivo); });
  });
  document.querySelectorAll("[data-contacto]").forEach(function (enlace) {
    enlace.addEventListener("click", function () { elegir(enlace.dataset.contacto); });
  });
  const desdeCita = document.getElementById("whatsapp-desde-cita");
  if (desdeCita) desdeCita.addEventListener("click", function () {
    const leer = function (id) { return document.getElementById(id).textContent.trim(); };
    elegir("cita", "Hola, soy " + leer("res-nombre") + ". Me gustaría solicitar una cita para " +
      leer("res-servicio") + " el " + leer("res-fecha") + " a las " + leer("res-hora") +
      ". ¿Tienes disponibilidad? Gracias.");
  });
  mensaje.addEventListener("input", actualizar);
  copiar.addEventListener("click", async function () {
    if (!mensaje.value.trim()) {
      aviso.textContent = "Escribe un mensaje antes de copiarlo.";
      return;
    }
    try {
      await navigator.clipboard.writeText(mensaje.value);
      aviso.textContent = "Mensaje copiado.";
    } catch (e) {
      mensaje.focus();
      mensaje.select();
      aviso.textContent = "Mensaje seleccionado. Usa Ctrl+C o la opción Copiar de tu dispositivo.";
    }
  });
  actualizar();
})();
