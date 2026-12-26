# Portafolio de Marco

Versión 9 de trabajo. Mejoras móviles pendientes de publicar.

## Abrir en Windows

Extrae el ZIP completo en una carpeta nueva y abre index.html. Conserva la estructura de carpetas. Para probar con un servidor local, abre una terminal en la carpeta principal y ejecuta

    py -m http.server 8000

Visita http://localhost:8000. Detén el servidor con Ctrl+C.

## PideTuWeb

La antigua Web Comercial se presenta como PideTuWeb. La imagen principal incluye un dibujo inspirado en el Arco de la Rosa de Marchena, adaptado a las pantallas de escritorio y móvil. Es una interpretación visual, no una reproducción exacta del monumento. Su carpeta se conserva para mantener la dirección existente. La web incluye una imagen de estudio, símbolo SVG, tema claro u oscuro, filtros de proyectos, diálogo de detalles y preparación de consultas. Cuerpo y Loto y Brocha Viva figuran en Servicios y en Todos.

El formulario prepara un texto editable. Abrir correo o WhatsApp depende de la decisión del visitante y de sus aplicaciones. No existe un servidor que reciba formularios. Revisa los destinatarios en proyectos/Web_Comercial/js/contacto.js antes de publicar.

La barra Volver al portafolio aparece al entrar desde un enlace del portafolio. Las direcciones directas de ENLACES.md abren las webs sin esa barra. Si un navegador restringe el historial en archivos locales, usa el servidor local para comprobar la navegación.

## Navegación y sonido de PideTuWeb

La portada tiene menos espacio vertical y adapta la ilustración a la altura disponible en escritorio. Servicios y Proceso ocupan como mínimo el área visible bajo la cabecera cuando hay espacio suficiente. En pantallas pequeñas el contenido crece de forma natural. Los saltos tienen en cuenta la altura real de la cabecera. Volver arriba lleva al inicio completo, incluida la barra de regreso si se entró desde el portafolio.

El sonido de confirmación está desactivado al abrir la página. El botón Sonido lo activa o desactiva para esa visita. Se emite una señal breve al pulsar botones y enlaces, sin sonido al pasar el ratón. El navegador o el dispositivo pueden silenciarla.

## Visor de código

En Código de PideTuWeb se puede elegir Vista, HTML, CSS o JS. Los selectores de archivo muestran también los módulos auxiliares y los archivos compartidos. El visor usa una copia generada para funcionar al abrir index.html desde Windows. El archivo js/fuentes.js es generado y se excluye del propio visor para evitar recursión.

Después de editar cualquier HTML, CSS o JS de PideTuWeb, o los archivos compartidos que aparecen en el visor, ejecuta desde la carpeta principal

    py herramientas/generar_fuentes.py

## Archivos y aprendizaje

- proyectos/Web_Comercial/index.html contiene la estructura.
- proyectos/Web_Comercial/css/style.css contiene el diseño y los temas.
- proyectos/Web_Comercial/app.js contiene las interacciones.
- proyectos/Web_Comercial/js/tema.js aplica la preferencia al cargar.
- proyectos/Web_Comercial/img contiene el símbolo y la ilustración.

La guía PDF de PideTuWeb se entrega por separado para estudiar las novedades. No se han comparado los conceptos con los apuntes personales de Marco.

## Comprobar cambios

Desde la carpeta principal, con Node.js y Python 3

    node pruebas/pidetuweb.cjs
    node pruebas/pidetuweb_interfaz.cjs
    node pruebas/pidetuweb_navegacion.cjs
    node pruebas/origen_portafolio.cjs
    node pruebas/portada.cjs
    node pruebas/brocha_viva.cjs
    node pruebas/interacciones.cjs
    node pruebas/contactos_practica.cjs
    node pruebas/cuerpo_y_loto.cjs
    node pruebas/whatsapp.cjs
    py pruebas/enlaces.py
    py pruebas/contactos.py

Las pruebas de lógica usan elementos simulados. Las de rutas revisan archivos y anclas locales. La prueba opcional pruebas/pidetuweb_navegador.cjs requiere Playwright y Chromium. Ejecútala con node pruebas/pidetuweb_navegador.cjs cuando estén instalados. No envía mensajes.

Después de editar index.html, style.css o app.js de la raíz, regenera el visor

    py herramientas/generar_fuentes.py

La misma utilidad regenera el visor del contador.

## Antes de publicar

1. Revisa los datos de contacto de PideTuWeb y la configuración de WhatsApp de Cuerpo y Loto. Los datos incluidos en el código público serán visibles.
2. Confirma los datos, servicios y autorización del contacto de Cuerpo y Loto con Manu. Es una propuesta conceptual y no reserva horas automáticamente.
3. Revisa los derechos de las imágenes de todos los proyectos. Sustituye las referencias de Brocha Viva que tengan marcas de agua por imágenes propias o con licencia. Su contacto está vacío en proyectos/Brocha_Viva/js/configuracion.js.
4. Revisa móvil, escritorio, teclado y enlaces. Haz una copia de la versión publicada y revisa los cambios en Git antes de subirlos a GitHub.

Portafolio publicado anteriormente en https://marco-webs.github.io/portafolio/

Repositorio https://github.com/marco-webs/portafolio


## Mejoras para móvil

El portafolio y Beauty Venus incorporan un menú desplegable compacto. Los proyectos comparten estilos móviles para evitar desbordamientos de controles y ajustar los saltos a la altura de la cabecera. La barra de regreso conserva su comportamiento según el origen del acceso.

Los archivos proyectos/movil.css y proyectos/movil.js contienen los estilos y la medición de la cabecera. El JavaScript utiliza ResizeObserver cuando está disponible y vuelve a medir al cambiar el tamaño de la ventana.

Para comprobar la navegación en Chromium con Playwright instalado, ejecuta

    node pruebas/movil.cjs

Si usas un Chromium instalado por separado, indica su ruta mediante la variable de entorno CHROMIUM_PATH. Las pruebas cubren anchos de 320, 390 y 760 píxeles. La comprobación visual en navegador queda pendiente si no hay Chromium disponible.
