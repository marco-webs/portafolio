"use strict";

// Los proyectos de muestra no contactan con negocios reales.
(() => {
  const mensaje = "Esta página es una demostración de prácticas. El contacto está desactivado y no se enviará ningún mensaje.";
  let dialogo;
  let ultimoControl;

  function mostrarAviso(control) {
    ultimoControl = control;
    if (typeof HTMLDialogElement === "undefined") {
      window.alert(mensaje);
      return;
    }
    if (!dialogo) {
      dialogo = document.createElement("dialog");
      dialogo.className = "aviso-practica-dialogo";
      const titulo = document.createElement("h2");
      titulo.id = "titulo-aviso-practica";
      titulo.textContent = "Proyecto de prácticas";
      const texto = document.createElement("p");
      texto.textContent = mensaje;
      const cerrar = document.createElement("button");
      cerrar.type = "button";
      cerrar.textContent = "Entendido";
      cerrar.addEventListener("click", () => dialogo.close());
      dialogo.setAttribute("aria-labelledby", titulo.id);
      dialogo.append(titulo, texto, cerrar);
      dialogo.addEventListener("close", () => ultimoControl?.focus());
      document.body.appendChild(dialogo);
    }
    if (!dialogo.open) dialogo.showModal();
  }

  document.addEventListener("click", (evento) => {
    const control = evento.target.closest?.("[data-contacto-practica]");
    if (!control) return;
    evento.preventDefault();
    mostrarAviso(control);
  });
})();
