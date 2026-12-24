(function () {
  "use strict";

  const servicios = {
    espalda: "Espalda y hombros",
    pies: "Pies",
    relajacion: "Sesión de relajación"
  };
  const horas = new Set(["10:00", "12:00", "16:00", "18:00"]);

  function fechaLocal(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
  }

  function leerFecha(valor) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
    const [anio, mes, dia] = valor.split("-").map(Number);
    const fecha = new Date(anio, mes - 1, dia, 12);
    return fechaLocal(fecha) === valor ? fecha : null;
  }

  function validarSolicitud(datos, hoy) {
    const nombre = datos.nombre.trim();
    if (nombre.length < 2 || nombre.length > 80) return "Escribe un nombre de entre 2 y 80 caracteres.";
    if (!Object.prototype.hasOwnProperty.call(servicios, datos.servicio)) return "Selecciona un servicio.";
    if (!leerFecha(datos.fecha) || datos.fecha < hoy) return "Selecciona una fecha de hoy en adelante.";
    if (!horas.has(datos.hora)) return "Selecciona una hora de ejemplo.";
    return "";
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { fechaLocal, leerFecha, validarSolicitud };
  }
  if (typeof document === "undefined") return;

  const form = document.getElementById("form-cita");
  const campos = document.getElementById("campos-cita");
  const nombre = document.getElementById("nombre");
  const servicio = document.getElementById("servicio");
  const fecha = document.getElementById("fecha");
  const hora = document.getElementById("hora");
  const resumen = document.getElementById("resumen");
  const error = document.getElementById("error-cita");
  const menu = document.querySelector(".nav-movil");

  if (menu) {
    menu.querySelectorAll("a").forEach(function (enlace) {
      enlace.addEventListener("click", function () { menu.open = false; });
    });
    menu.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  }

  if (!form || !campos || !resumen) return;
  fecha.min = fechaLocal(new Date());
  campos.disabled = false;

  function limpiarVista() {
    resumen.hidden = true;
    error.hidden = true;
    error.textContent = "";
  }

  document.querySelectorAll("[data-servicio]").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      const elegido = enlace.dataset.servicio;
      if (Object.prototype.hasOwnProperty.call(servicios, elegido)) {
        servicio.value = elegido;
        limpiarVista();
      }
    });
  });
  form.addEventListener("input", limpiarVista);
  form.addEventListener("change", limpiarVista);
  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    limpiarVista();
    const hoy = fechaLocal(new Date());
    fecha.min = hoy;
    const datos = {
      nombre: nombre.value,
      servicio: servicio.value,
      fecha: fecha.value,
      hora: hora.value
    };
    const problema = validarSolicitud(datos, hoy);
    if (problema) {
      error.textContent = problema;
      error.hidden = false;
      return;
    }
    const fechaElegida = leerFecha(datos.fecha);
    document.getElementById("res-nombre").textContent = datos.nombre.trim();
    document.getElementById("res-servicio").textContent = servicios[datos.servicio];
    document.getElementById("res-fecha").textContent = new Intl.DateTimeFormat("es-ES", {
      day: "numeric", month: "long", year: "numeric"
    }).format(fechaElegida);
    document.getElementById("res-hora").textContent = datos.hora;
    resumen.hidden = false;
    resumen.focus();
  });
  document.getElementById("editar").addEventListener("click", function () {
    limpiarVista();
    nombre.focus();
  });
})();
