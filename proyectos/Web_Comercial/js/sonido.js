(function () {
  "use strict";
  const control = document.querySelector("#sonido");
  if (!control) return;
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) {
    control.disabled = true;
    control.title = "Audio no disponible en este navegador";
    return;
  }

  let activo = false;
  let contexto;
  const indicador = control.querySelector("span");
  function mostrarEstado() {
    control.setAttribute("aria-pressed", String(activo));
    control.title = activo ? "Desactivar confirmación sonora" : "Activar confirmación sonora";
    if (indicador) indicador.textContent = activo ? "on" : "off";
  }
  async function confirmar() {
    if (!activo) return;
    try {
      if (!contexto || contexto.state === "closed") contexto = new Contexto();
      if (contexto.state === "suspended") await contexto.resume();
      if (!activo || contexto.state !== "running") return;
      const inicio = contexto.currentTime;
      const tono = contexto.createOscillator();
      const volumen = contexto.createGain();
      tono.type = "sine";
      tono.frequency.setValueAtTime(740, inicio);
      volumen.gain.setValueAtTime(0.0001, inicio);
      volumen.gain.exponentialRampToValueAtTime(0.018, inicio + 0.008);
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.055);
      tono.connect(volumen);
      volumen.connect(contexto.destination);
      tono.onended = () => { tono.disconnect(); volumen.disconnect(); };
      tono.start(inicio);
      tono.stop(inicio + 0.06);
    } catch (error) {
      activo = false;
      mostrarEstado();
    }
  }
  control.addEventListener("click", evento => {
    if (!evento.isTrusted) return;
    activo = !activo;
    mostrarEstado();
    if (activo) confirmar();
  });
  document.addEventListener("click", evento => {
    if (!activo || !evento.isTrusted) return;
    const elemento = evento.target.closest?.("button, a[href], summary");
    if (!elemento || elemento === control || elemento.disabled || elemento.closest("[data-sin-sonido]")) return;
    confirmar();
  });
  mostrarEstado();
})();
