"""Verificações básicas do Sítio da Gabriela.

Uso: python scripts/verificar_site.py

O que confere:
  1. ids repetidos, somando o index.html e as cenas em assets/cenas/*.svg
     (as cenas entram na mesma página, então os ids não podem se repetir);
  2. links internos (href="#...") sem destino;
  3. arquivos que o HTML pede (css, js, cenas) e que não existem;
  4. caminhos do computador (file://, C:\\Users) e chaves ou tokens colados por engano.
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


class Leitor(HTMLParser):
    """Percorre as tags e anota ids, links internos, arquivos pedidos e cenas."""

    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.ancoras = []
        self.arquivos = []
        self.cenas = []

    def handle_starttag(self, tag, atributos):
        props = dict(atributos)
        if props.get('id'):
            self.ids[props['id']] += 1
        href = props.get('href') or ''
        if href.startswith('#') and len(href) > 1:
            self.ancoras.append(href[1:])
        for valor in (props.get('src'), href if tag == 'link' else None):
            if valor and not re.match(r'^(https?:|data:|mailto:|#)', valor):
                self.arquivos.append(valor)
        if props.get('data-cena'):
            self.cenas.append(props['data-cena'])

    handle_startendtag = handle_starttag


def ler(caminho, leitor, problemas):
    texto = caminho.read_text(encoding='utf-8-sig')
    if SEGREDOS.search(texto):
        problemas.append(f'{caminho.name}: parece haver uma chave ou token.')
    if CAMINHOS_LOCAIS.search(texto):
        problemas.append(f'{caminho.name}: há caminho do computador (file:// ou C:\\Users).')
    leitor.feed(texto)


def verificar():
    problemas = []
    leitor = Leitor()
    ler(RAIZ / 'index.html', leitor, problemas)
    for nome in list(leitor.cenas):
        svg = RAIZ / 'assets' / 'cenas' / f'{nome}.svg'
        if svg.exists():
            ler(svg, leitor, problemas)
        else:
            problemas.append(f'Cena sem arquivo: assets/cenas/{nome}.svg')
    for arquivo in leitor.arquivos:
        if not (RAIZ / arquivo).exists():
            problemas.append(f'Arquivo pedido pelo HTML e que não existe: {arquivo}')
    for css in (RAIZ / 'css').rglob('*.css'):
        for alvo in re.findall(r'@import url\("([^"]+)"\)', css.read_text(encoding='utf-8')):
            if not (css.parent / alvo).exists():
                problemas.append(f'{css.relative_to(RAIZ)} importa um arquivo que não existe: {alvo}')
    repetidos = sorted(i for i, n in leitor.ids.items() if n > 1)
    if repetidos:
        problemas.append(f'Ids repetidos: {repetidos}')
    sem_destino = sorted({a for a in leitor.ancoras if a not in leitor.ids})
    if sem_destino:
        problemas.append(f'Links internos sem destino: {sem_destino}')
    if problemas:
        print(f'{len(problemas)} problema(s):')
        for p in problemas:
            print(' -', p)
        return False
    print(f'Tudo certo · {len(leitor.ids)} ids, {len(leitor.ancoras)} links internos, '
          f'{len(leitor.cenas)} cenas, {len(leitor.arquivos)} arquivos.')
    return True


if __name__ == '__main__':
    sys.exit(0 if verificar() else 1)
