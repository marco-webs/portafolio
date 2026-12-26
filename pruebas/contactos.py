"""Comprueba que los proyectos de prácticas no contienen contactos externos."""
from html.parser import HTMLParser
from pathlib import Path
import re

raiz = Path(__file__).resolve().parent.parent / "proyectos"
errores = []
extensiones = {".html", ".js", ".css", ".json", ".txt"}
telefono = re.compile(r"(?<![\w\d])(?:\+?34[ .-]*)?[6789](?:[ .-]*\d){8}(?!\d)")
contacto = re.compile(r"(?:tel:|mailto:|whatsapp://|https?://(?:wa\.me|api\.whatsapp\.com))", re.I)

for archivo in raiz.rglob("*"):
    if not archivo.is_file() or "Web_Comercial" in archivo.relative_to(raiz).parts:
        continue
    if archivo.suffix.lower() not in extensiones:
        continue
    texto = archivo.read_text(encoding="utf-8-sig")
    if archivo.suffix.lower() == ".html":
        # Los trazados SVG contienen coordenadas que pueden parecer teléfonos.
        texto = re.sub(r'\bd="[^"]*"', '', texto)
    if archivo.relative_to(raiz).as_posix() == "Cuerpo_y_Loto/js/configuracion.js":
        # Único contacto real autorizado para este proyecto.
        if not re.search(r'window\.CUERPO_Y_LOTO_CONFIG\s*=\s*\{\s*whatsapp:\s*"34[0-9]{9}"\s*\}', texto):
            errores.append(str(archivo.relative_to(raiz)))
        texto = re.sub(r'(whatsapp:\s*")[0-9]+(")', r'\1\2', texto)
    if archivo.relative_to(raiz).as_posix() == "Brocha_Viva/js/app.js":
        # Plantillas sin destinatario fijo. La configuración se revisa por separado.
        texto = texto.replace('"https://wa.me/"', '"PLANTILLA"').replace('"mailto:"', '"PLANTILLA"')
    if archivo.relative_to(raiz).as_posix() == "Cuerpo_y_Loto/js/whatsapp.js":
        # Se permite únicamente la plantilla dinámica sin número incrustado.
        texto = texto.replace('"https://wa.me/" + numero + "?text="', '"PLANTILLA"')
    if telefono.search(texto) or contacto.search(texto):
        errores.append(str(archivo.relative_to(raiz)))

if errores:
    print("Revisar posibles contactos:", *errores, sep=chr(10))
    raise SystemExit(1)
print("Contactos de prácticas revisados. Cuerpo y Loto usa su configuración autorizada.")
