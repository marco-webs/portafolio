# Portafolio de Marco — versión corregida

Copia de trabajo basada en los dos ZIP originales. Los originales se conservan.

## Abrir en Windows

Extrae el ZIP completo en una carpeta nueva. Abre el archivo index.html de esta carpeta. Desde Proyectos puedes entrar en Web Comercial y los ejercicios.

También puedes usar un servidor local desde esta carpeta con:

    py -m http.server 8000

Después abre http://localhost:8000.

## Correcciones

- Contador funcional con límites de 0 a 10, clics, últimos diez cambios y guardado local cuando el navegador lo permite. Reiniciar borra el estado del ejercicio.
- Los visores del contador cargan una copia de los archivos sin usar fetch. Funcionan también desde una carpeta local.
- Web Comercial actualiza el menú al desplazarse, incluso en secciones largas.
- El formulario valida los campos y prepara un enlace de correo para revisarlo y enviarlo desde la aplicación de correo del visitante. No hay servidor de envío. Los campos se conservan mientras se revisa el correo.
- Las animaciones respetan la preferencia de movimiento reducido.

El destino del formulario es marco.jimenez.abadia@gmail.com. Revisa esa dirección y el número de WhatsApp de Web Comercial antes de publicar. Comprueba también los derechos de uso de las imágenes.

La ficha de Costita sigue pendiente de sus archivos originales.

## Pruebas

Con Node.js y Python 3 instalados, desde esta carpeta:

    node pruebas/interacciones.cjs
    py pruebas/enlaces.py

Son pruebas de lógica con elementos simulados y comprobaciones de rutas. La revisión visual en un navegador y el envío real de un correo siguen pendientes.

## Actualizar los visores

Si editas index.html, style.css o app.js de la raíz, o los archivos equivalentes del contador, ejecuta:

    py herramientas/generar_fuentes.py

## Contactos de las prácticas

Los proyectos de muestra tienen sus contactos externos desactivados. En Beauty Venus, los botones de WhatsApp, correo y redes muestran un aviso de prácticas. El carrito sigue funcionando de forma local. La sección de información de la demostración no contiene los datos personales del aviso anterior.

Web Comercial conserva sus datos de contacto originales. Confirma que su número y correo son los que deseas publicar.

Para añadir un contacto de muestra en otro proyecto, utiliza un enlace a #aviso-practica con el atributo data-contacto-practica e incluye proyectos/contacto-practica.js y su hoja de estilos. El aviso debe existir en la página como alternativa si JavaScript está desactivado.

Las comprobaciones de contactos se ejecutan desde la carpeta principal con:

    node pruebas/contactos_practica.cjs
    py pruebas/contactos.py

## Publicación

Cuando revises los datos de contacto y las imágenes, sube el contenido de esta carpeta a la raíz del repositorio. En GitHub Pages selecciona Settings → Pages → Deploy from a branch → main / (root). Esta copia todavía no está publicada.

## Cuerpo y Loto

Nuevo proyecto conceptual de masajes relajantes, accesible desde la tarjeta del portafolio. Su nombre, servicios y duraciones son propuestas pendientes de acordar con Manu.

La carpeta proyectos/Cuerpo_y_Loto contiene index.html, css/style.css, js/app.js e imagenes/logo-cuerpo-y-loto.png. El logotipo transparente adapta la imagen facilitada y está pendiente de validación por Manu. La ilustración anterior se conserva en imagenes/loto.svg. Los archivos son locales y no requieren conexión. El formulario prepara una solicitud en pantalla. El visitante puede abrir WhatsApp y enviarla a Manu. La web no almacena datos ni reserva horas automáticamente.

Para probarlo, abre index.html de la raíz, entra en Cuerpo y Loto, elige un servicio y revisa una solicitud. También puedes abrir directamente proyectos/Cuerpo_y_Loto/index.html.

Para continuar el proyecto, revisaremos primero el contenido y el diseño con Marco y Manu. Los datos reales y cualquier sistema de reservas se definirán más adelante.

Pruebas adicionales desde la carpeta principal

    node pruebas/cuerpo_y_loto.cjs

## WhatsApp de Cuerpo y Loto

La sección de contacto prepara mensajes de cita o información. El número de Manu está configurado en proyectos/Cuerpo_y_Loto/js/configuracion.js. El número internacional se escribe solo con dígitos, sin + ni espacios. El visitante revisa y envía el mensaje desde WhatsApp. El número será visible en el código si se publica la web.

Prueba adicional con Node.js

    node pruebas/whatsapp.cjs

## Dirección independiente de Cuerpo y Loto

La web de masajes funciona por sí sola desde proyectos/Cuerpo_y_Loto/index.html. Para darle una dirección independiente con GitHub Pages, publica el contenido de proyectos/Cuerpo_y_Loto en la raíz de un repositorio dedicado, por ejemplo cuerpo-y-loto. El index.html, css, js e imagenes deben quedar en la raíz de ese repositorio.

Publica el portafolio en otro repositorio con esta carpeta como raíz. En cada repositorio, abre Settings → Pages y selecciona Deploy from a branch, la rama main y / (root). GitHub mostrará la dirección de cada sitio cuando termine la publicación.

La tarjeta de Cuerpo y Loto usa por ahora la ruta local. Cuando GitHub muestre la dirección de la web de masajes, desde la raíz del portafolio puedes enlazarla con

    py herramientas/vincular_cuerpo_y_loto.py --url https://USUARIO.github.io/cuerpo-y-loto/

Sustituye USUARIO por tu usuario real y usa la dirección que indique GitHub. Para volver a la ruta local

    py herramientas/vincular_cuerpo_y_loto.py --local

Los dos repositorios requieren actualizar sus archivos al cambiar la web. GitHub Pages puede ser público aunque el repositorio sea privado. El teléfono de Manu aparece en js/configuracion.js y será visible para quienes visiten la web publicada.
