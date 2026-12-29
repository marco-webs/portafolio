# Portafolio de Marco

Versión 15 del portafolio, aprobada para publicación en GitHub Pages.

## Abrir en Windows

Extrae el ZIP completo en una carpeta nueva y abre index.html. Conserva la estructura de carpetas. Para probar con un servidor local, abre una terminal en la carpeta principal y ejecuta

    py -m http.server 8000

Visita http://localhost:8000. Detén el servidor con Ctrl+C.

## PideTuWeb

La antigua Web Comercial se presenta como PideTuWeb. La imagen principal incluye un dibujo inspirado en el Arco de la Rosa de Marchena, adaptado a las pantallas de escritorio y móvil. Es una interpretación visual, no una reproducción exacta del monumento. Su carpeta se conserva para mantener la dirección existente. La web incluye una imagen de estudio, símbolo SVG, tema claro u oscuro, filtros de proyectos, diálogo de detalles y preparación de consultas. La galería comercial muestra exclusivamente Cuerpo y Loto y Brocha Viva (Servicios) y Beauty Venus (Comercio). Todos muestra las tres propuestas. El portafolio personal conserva los cuatro proyectos web y agrupa Contador y Acordeón en Laboratorio JS; Roce aparece como proyecto privado sin enlace a su aplicación.

El formulario prepara un texto editable. Abrir correo o WhatsApp depende de la decisión del visitante y de sus aplicaciones. No existe un servidor que reciba formularios. Revisa los destinatarios en proyectos/Web_Comercial/js/contacto.js antes de publicar.

La barra Volver al portafolio aparece al entrar desde un enlace del portafolio. Las direcciones directas de ENLACES.md abren las webs sin esa barra. Si un navegador restringe el historial en archivos locales, usa el servidor local para comprobar la navegación.

## Navegación y sonido de PideTuWeb

La portada tiene menos espacio vertical y adapta la ilustración a la altura disponible en escritorio. Servicios y Proceso ocupan como mínimo el área visible bajo la cabecera cuando hay espacio suficiente. En pantallas pequeñas el contenido crece de forma natural. Los saltos tienen en cuenta la altura real de la cabecera. Volver arriba lleva al inicio completo, incluida la barra de regreso si se entró desde el portafolio.

El sonido de confirmación está desactivado al abrir la página. El botón Sonido lo activa o desactiva para esa visita. Se emite una señal breve al pulsar botones y enlaces, sin sonido al pasar el ratón. El navegador o el dispositivo pueden silenciarla.

## Visor de código

El apartado Código de PideTuWeb solo aparece al entrar desde el portafolio personal; al acceder por la dirección comercial directa queda oculto, al igual que la barra de regreso. Ocultar el visor es una decisión de presentación, no una medida de confidencialidad del código. En el visor se puede elegir Vista, HTML, CSS o JS. Los selectores de archivo muestran también los módulos auxiliares y los archivos compartidos. El visor usa una copia generada para funcionar al abrir index.html desde Windows. El archivo js/fuentes.js es generado y se excluye del propio visor para evitar recursión.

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

## Beauty Venus — versión 11

Rediseño editorial de la tienda de moda: portada con imagen de altura limitada, galería de cinco categorías con texto separado de las fotografías, precios orientativos, secciones compactas, navegación adherente y menú móvil. Se conservan las imágenes originales y los cinco productos y precios de muestra. Los enlaces de contacto y redes muestran el aviso de prácticas; no se envían mensajes ni pedidos reales.

El carrito se guarda localmente cuando el almacenamiento está disponible. Se abre como diálogo, conserva la posición de la página y devuelve el foco al control de apertura al cerrarse. La medición de la cabecera compartida se aplica a los saltos de las secciones también en escritorio. Los apartados próximos al pie quedan visibles sin añadir espacios artificiales.

Archivos editados: proyectos/Beauty_Venus_Propuesta/index.html, style.css y app.js. Pruebas: node pruebas/beauty_venus.cjs y node pruebas/beauty_venus_navegador.cjs (requiere Playwright y Chromium).


## Portada — versión 12

Distribución de seis tarjetas: PideTuWeb, Cuerpo y Loto, Brocha Viva, Beauty Venus, Roce y Laboratorio JS. Las cuatro webs y los dos ejercicios conservan sus rutas originales. El visor de código se abre desde Proyectos, sin duplicar la opción en el menú. El tema claro, oscuro o del sistema se conserva cuando el navegador permite almacenamiento local; el sonido de confirmación es voluntario, desactivado inicialmente y no se conserva entre visitas.

La tarjeta de Roce abre un diálogo de solicitud por WhatsApp, con el mismo contacto público configurado en PideTuWeb. No envía mensajes automáticamente. El ZIP no contiene la aplicación Roce ni una URL que permita acceder. No contiene un sistema de autorización por dispositivo: para habilitarlo, Roce deberá alojarse en un entorno privado con autenticación y sesiones persistentes revocables del lado del servidor. GitHub Pages por sí solo no protege archivos con acceso privado. Revisa y confirma el número de WhatsApp antes de publicar.

La portada se ha diseñado para que las seis tarjetas estén visibles en un escritorio de 1366 × 600 aproximadamente, sin ampliar innecesariamente la altura en pantallas grandes. En móvil se reorganiza de forma natural; los diálogos tienen altura limitada y son navegables por teclado. La prueba `node pruebas/portada_navegador.cjs` comprueba estas condiciones con Chromium y Playwright cuando están disponibles.

## Portada — versión 13

Presentación profesional actualizada; acordeón de Competencias y tecnologías y Más allá del código. En escritorio se mantiene el contenido a la derecha de Sobre mí, alineado arriba. En móvil se apila debajo. Solo un panel se abre a la vez; el cierre inferior devuelve el foco al resumen y Escape permite cerrar desde el acordeón. Se mantiene la navegación nativa sin JS en navegadores compatibles con el atributo name de details. No se modifican los proyectos ni el acceso a Roce.

## Portada — versión 14

Textos de la tarjeta y del diálogo de Roce revisados. La tarjeta destaca móviles y escritorio. La solicitud sigue abriendo WhatsApp con un mensaje preparado; no concede acceso. La aplicación y la autorización persistente siguen siendo independientes del portafolio. El resto de la interfaz y los proyectos se mantienen sin cambios.

## Portada — versión 15

Los diez enlaces Volver al portafolio de las seis demostraciones y los archivos auxiliares del contador regresan a index.html sin el ancla #proyectos. Así la navegación nueva comienza al principio de la portada, sin ocultar Sobre mí. Se mantienen los enlaces internos de navegación y la barra de regreso condicionada al origen.
