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
