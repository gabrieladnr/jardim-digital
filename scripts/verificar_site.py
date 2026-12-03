"""Verificações básicas do Sítio da Gabriela.

Uso: python scripts/verificar_site.py [arquivo.html]
Confere ids repetidos, links internos (#âncora) sem destino, caminhos locais
(file://, C:\\) e chaves ou tokens colados por engano.
"""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import re
import sys

RAIZ = Path(__file__).resolve().parents[1]
SEGREDOS = re.compile(
    r'(?:gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-[A-Za-z0-9]{20,}'
)
CAMINHOS_LOCAIS = re.compile(r'file://|[A-Z]:\\\\Users\\\\', re.IGNORECASE)


class Pagina(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.ancoras = []

    def handle_starttag(self, tag, atributos):
        props = dict(atributos)
        if props.get('id'):
            self.ids[props['id']] += 1
        href = props.get('href') or ''
        if href.startswith('#') and len(href) > 1:
            self.ancoras.append(href[1:])


def verificar(caminho):
    texto = caminho.read_text(encoding='utf-8-sig')
    problemas = []
    if SEGREDOS.search(texto):
        problemas.append('Parece haver uma chave ou token no arquivo.')
    if CAMINHOS_LOCAIS.search(texto):
        problemas.append('Há caminho do computador (file:// ou C:\\Users) no arquivo.')
    pagina = Pagina()
    pagina.feed(texto)
    repetidos = sorted(i for i, n in pagina.ids.items() if n > 1)
    if repetidos:
        problemas.append(f'Ids repetidos: {repetidos}')
    sem_destino = sorted({a for a in pagina.ancoras if a not in pagina.ids})
    if sem_destino:
        problemas.append(f'Links internos sem destino: {sem_destino}')
    if problemas:
        print(f'{caminho.name}: {len(problemas)} problema(s).')
        for p in problemas:
            print(' -', p)
        return False
    print(f'{caminho.name}: ok · {len(pagina.ids)} ids, {len(pagina.ancoras)} links internos.')
    return True


if __name__ == '__main__':
    arquivo = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / 'index.html'
    sys.exit(0 if verificar(arquivo) else 1)
