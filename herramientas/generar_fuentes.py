from pathlib import Path
import json

root = Path(__file__).resolve().parent.parent

def generar(destino, variable, archivos):
    fuentes = {clave: (destino.parent / ruta).read_text(encoding="utf-8")
               for clave, ruta in archivos.items()}
    destino.write_text(
        "window." + variable + " = " + json.dumps(fuentes, ensure_ascii=False) + ";\n",
        encoding="utf-8"
    )

generar(root / "source-data.js", "PORTFOLIO_SOURCES",
        {"html": "index.html", "css": "style.css", "js": "app.js"})
generar(root / "proyectos/contador/fuentes.js", "CONTADOR_FUENTES",
        {"html": "index.html", "css": "style.css", "js": "app.js"})

# Copia los archivos editables de PideTuWeb para el visor, también bajo file://.
# El archivo generado no se incluye a sí mismo para evitar una copia recursiva.
base = root / "proyectos/Web_Comercial"
archivos_pidetuweb = {
    "html": ["index.html"],
    "css": ["css/style.css", "../portfolio-return.css", "../movil.css"],
    "js": ["app.js", "js/tema.js", "js/contacto.js", "js/navegacion.js",
           "js/sonido.js", "js/visor.js", "../portfolio-return.js", "../movil.js"],
}
fuentes = [
    {"tipo": tipo, "ruta": ruta, "codigo": (base / ruta).read_text(encoding="utf-8")}
    for tipo, rutas in archivos_pidetuweb.items() for ruta in rutas
]
(base / "js/fuentes.js").write_text(
    "window.PIDETUWEB_FUENTES = " + json.dumps(fuentes, ensure_ascii=False) + ";\n",
    encoding="utf-8"
)
