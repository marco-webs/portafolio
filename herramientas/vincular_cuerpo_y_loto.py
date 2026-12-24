"""Vincula la tarjeta a la web publicada o restaura el enlace local."""
import argparse
from html import escape
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urlsplit

raiz = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
grupo = parser.add_mutually_exclusive_group(required=True)
grupo.add_argument("--url", help="Dirección HTTPS de la web de Cuerpo y Loto")
grupo.add_argument("--local", action="store_true", help="Restaurar el enlace local")
args = parser.parse_args()
if args.local:
    destino = "proyectos/Cuerpo_y_Loto/index.html"
else:
    url = urlsplit(args.url)
    if (url.scheme != "https" or not url.hostname or url.username or url.password
            or url.query or url.fragment or any(c.isspace() or c in '"<>' for c in args.url)):
        parser.error("Introduce una dirección HTTPS válida, sin parámetros ni fragmentos.")
    destino = args.url.rstrip("/") + "/"

pagina = raiz / "index.html"
texto = pagina.read_text(encoding="utf-8")
patron = r'(<a id="proyecto-cuerpo-y-loto" href=")[^"]*(" class="project-card">)'
actualizado, cantidad = re.subn(patron, lambda m: m.group(1) + escape(destino, quote=True) + m.group(2), texto)
if cantidad != 1:
    raise SystemExit("No se encontró una única tarjeta de Cuerpo y Loto.")
pagina.write_text(actualizado, encoding="utf-8")
subprocess.run([sys.executable, str(raiz / "herramientas/generar_fuentes.py")], check=True)
print("Enlace actualizado:", destino)
