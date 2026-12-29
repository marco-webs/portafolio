"""Comprueba los enlaces de regreso sin ancla, incluso en los visores auxiliares."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
root = Path(__file__).resolve().parents[1]
class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.anchor = None
    def handle_starttag(self, tag, attrs):
        if tag == 'a':
            self.anchor = [dict(attrs).get('href', ''), '']
    def handle_data(self, data):
        if self.anchor is not None:
            self.anchor[1] += data
    def handle_endtag(self, tag):
        if tag == 'a' and self.anchor is not None:
            self.links.append(self.anchor)
            self.anchor = None
count = 0
for file in (root/'proyectos').rglob('*.html'):
    parser = Links()
    parser.feed(file.read_text(encoding='utf-8-sig'))
    for href, label in parser.links:
        if 'volver al portafolio' not in label.lower():
            continue
        dest = urlsplit(href)
        assert not dest.fragment and not dest.query, (file, href)
        assert (file.parent/unquote(dest.path)).resolve() == root/'index.html', (file, href)
        count += 1
assert count == 10, count
print(f'{count} enlaces de regreso comprobados: portada raíz sin ancla ni parámetros.')
