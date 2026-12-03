from collections import Counter
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import re
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
ALLOWLIST = ROOT / '.github' / 'arquivos-pages.txt'
PRIVATE_MARKERS = re.compile(
    r'planejamento interno|prévia privada para uso local|vale do mucuri|'
    r'(?:id|href)=["\']\#?escritorio["\']|exec-phases|quintal-cronograma|'
    r'file://|(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]+|-----BEGIN [A-Z ]*PRIVATE KEY-----',
    re.IGNORECASE,
)


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.links = []

    def handle_starttag(self, tag, attributes):
        props = dict(attributes)
        if props.get('id'):
            self.ids[props['id']] += 1
        for attribute in ('href', 'src'):
            value = props.get(attribute)
            if value and not value.startswith(('https://', 'http://', 'mailto:', 'tel:', 'data:')):
                self.links.append(value)


def verify(directory=DOCS, allowlist=ALLOWLIST):
    approved = set()
    for line in allowlist.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        path = PurePosixPath(line)
        if path.is_absolute() or '..' in path.parts or '\\' in line:
            raise SystemExit(f'Caminho inválido na lista pública: {line}')
        approved.add(path.as_posix())
    if 'index.html' not in approved:
        raise SystemExit('A lista pública precisa incluir index.html.')
    found = set()
    for path in directory.rglob('*'):
        if path.is_symlink():
            raise SystemExit('A pasta docs não aceita atalhos ou links simbólicos no pacote do Pages.')
        if path.is_file():
            found.add(path.relative_to(directory).as_posix())
    if found != approved:
        raise SystemExit(f'Arquivos fora da lista: {sorted(found - approved)}. Arquivos faltando: {sorted(approved - found)}.')

    pages = {}
    for name in found:
        path = directory / name
        if path.suffix.lower() not in {'.html', '.js', '.svg', '.css', '.txt', '.json', '.xml'}:
            continue
        content = path.read_text(encoding='utf-8-sig')
        if PRIVATE_MARKERS.search(content):
            raise SystemExit(f'Revise {name}. A verificação encontrou um marcador de conteúdo privado.')
        if path.suffix.lower() == '.html':
            page = Page()
            page.feed(content)
            if duplicate_ids := [id for id, count in page.ids.items() if count > 1]:
                raise SystemExit(f'Identificadores duplicados em {name}: {duplicate_ids}.')
            pages[name] = page

    link_count = 0
    for name, page in pages.items():
        for link in page.links:
            url = urlsplit(link)
            if url.netloc or url.scheme:
                continue
            if url.path.startswith('/'):
                raise SystemExit(f'Caminho absoluto em {name}: use um link relativo para funcionar em /jardim-digital/.')
            target = directory / name
            if url.path:
                target = (target.parent / unquote(url.path)).resolve()
                if target.is_dir():
                    target = target / 'index.html'
            if not target.is_relative_to(directory) or target.relative_to(directory).as_posix() not in found:
                raise SystemExit(f'Link fora da publicação ou sem arquivo em {name}: {link}')
            target_page = pages.get(target.relative_to(directory).as_posix())
            if url.fragment and target_page and unquote(url.fragment) not in target_page.ids:
                raise SystemExit(f'Âncora ausente em {name}: {link}')
            link_count += 1
    print(f'Pacote do Pages validado: {len(found)} arquivos e {link_count} ocorrências de links internos.')


if __name__ == '__main__':
    verify()
