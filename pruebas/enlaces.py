"""Comprueba rutas y anclas locales de los HTML. Ejecutar con Python 3."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

raiz = Path(__file__).resolve().parent.parent

class Pagina(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.enlaces = []

    def handle_starttag(self, tag, attrs):
        datos = dict(attrs)
        if datos.get("id"):
            self.ids.add(datos["id"])
        for nombre in ("href", "src", "data-enlace", "data-imagen"):
            if datos.get(nombre):
                self.enlaces.append(datos[nombre])

paginas = {}
for archivo in raiz.rglob("*.html"):
    pagina = Pagina()
    pagina.feed(archivo.read_text(encoding="utf-8-sig"))
    paginas[archivo.resolve()] = pagina

errores = []
for archivo, pagina in paginas.items():
    for enlace in pagina.enlaces:
        url = urlsplit(enlace)
        if url.scheme or url.netloc:
            continue
        destino = (archivo.parent / unquote(url.path)).resolve() if url.path else archivo
        if not destino.is_file():
            errores.append(f"{archivo.relative_to(raiz)}: falta {enlace}")
        elif url.fragment and destino in paginas and unquote(url.fragment) not in paginas[destino].ids:
            errores.append(f"{archivo.relative_to(raiz)}: falta ancla {enlace}")

if errores:
    print(*errores, sep=chr(10))
    raise SystemExit(1)
print(f"Rutas y anclas correctas en {len(paginas)} páginas.")
