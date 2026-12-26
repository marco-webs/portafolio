// Se ejecuta antes del CSS para aplicar la preferencia guardada sin parpadeos.
(function () {
  const clave = "pidetuweb-tema";
  let tema = "sistema";
  try { tema = localStorage.getItem(clave) || "sistema"; } catch (error) {}
  if (!["sistema", "claro", "oscuro"].includes(tema)) tema = "sistema";
  document.documentElement.dataset.theme = tema;
})();
