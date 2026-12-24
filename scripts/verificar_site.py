"""Verificações básicas do Sítio Tapiti.

Uso: python scripts/verificar_site.py

O que confere:
  1. ids repetidos, somando o index.html e as cenas em assets/cenas/*.svg
     (as cenas entram na mesma página, então os ids não podem se repetir);
  2. links internos (href="#...") sem destino;
  3. arquivos que o HTML pede (css, js, cenas) e que não existem;
  4. caminhos do computador (file://, C:\\Users) e chaves ou tokens colados por engano;
  5. páginas da Biblioteca da Matilde (biblioteca-da-matilde/): links para arquivos que
     não existem e âncoras sem destino, inclusive as que voltam para o index.html;
  6. a página 404.html (links que começam na raiz do site, "/") e o robots.txt;
  7. os @import do CSS apontam para arquivos que existem;
  8. nenhum arquivo de JavaScript (fora de js/dados/, que só guarda dados) passa de
     600 linhas: acima disso, divida em módulos (#267).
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
LIMITE_DE_LINHAS = 600  # por arquivo de JavaScript, fora de js/dados/ (#267)
CAMINHOS_LOCAIS = re.compile(r'file://|[A-Z]:\\\\Users\\\\', re.IGNORECASE)


class Leitor(HTMLParser):
    """Percorre as tags e anota ids, links internos, arquivos pedidos e cenas."""

    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.ancoras = []
        self.arquivos = []
        self.cenas = []
        self.paginas = []  # links <a> para outros arquivos do site (ex.: biblioteca-da-matilde/…)

    def handle_starttag(self, tag, atributos):
        props = dict(atributos)
        if props.get('id'):
            self.ids[props['id']] += 1
        href = props.get('href') or ''
        if href.startswith('#') and len(href) > 1:
            self.ancoras.append(href[1:])
        elif href and tag == 'a' and not re.match(r'^(https?:|mailto:)', href):
            self.paginas.append(href)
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


def verificar_biblioteca(ids_do_index):
    """Confere os links das páginas geradas em biblioteca-da-matilde/."""
    problemas = []
    pasta = RAIZ / 'biblioteca-da-matilde'
    paginas = {p.resolve(): p for p in pasta.rglob('*.html')} if pasta.exists() else {}
    ids = {c: set(re.findall(r'\sid="([^"]+)"', p.read_text(encoding='utf-8'))) for c, p in paginas.items()}
    ids[(RAIZ / 'index.html').resolve()] = ids_do_index
    for caminho, pagina in paginas.items():
        texto = pagina.read_text(encoding='utf-8')
        nome = pagina.relative_to(RAIZ)
        if SEGREDOS.search(texto):
            problemas.append(f'{nome}: parece haver uma chave ou token.')
        for href in re.findall(r'(?:href|src)="([^"]+)"', texto):
            if re.match(r'^(https?:|mailto:|data:)', href):
                continue
            arquivo, _, ancora = href.replace('&amp;', '&').partition('#')
            alvo = (pagina.parent / arquivo).resolve() if arquivo else caminho
            if not alvo.exists():
                problemas.append(f'{nome}: link para arquivo que não existe: {href}')
            elif ancora and alvo in ids and ancora not in ids[alvo]:
                problemas.append(f'{nome}: âncora sem destino: {href}')
    return problemas


def verificar_404_e_robots(ids_do_index):
    """A página 404 e o robots.txt existem, e os links da 404 levam a lugares que existem.

    A 404 usa caminhos a partir da raiz ("/css/main.css", "/#guia"), porque pode
    aparecer em qualquer endereço do site. "/" é o index.html.
    """
    problemas = []
    robots = RAIZ / 'robots.txt'
    if not robots.exists():
        problemas.append('Falta o robots.txt na raiz')
    elif 'User-agent:' not in robots.read_text(encoding='utf-8'):
        problemas.append('O robots.txt não tem nenhuma linha "User-agent:"')
    pagina = RAIZ / '404.html'
    if not pagina.exists():
        return problemas + ['Falta a página 404.html na raiz']
    texto = pagina.read_text(encoding='utf-8')
    for alvo in re.findall(r'(?:href|src)="(/[^"]*)"', texto):
        caminho, _, ancora = alvo.partition('#')
        arquivo = RAIZ / (caminho.lstrip('/') or 'index.html')
        if not arquivo.exists():
            problemas.append(f'404.html: link para arquivo que não existe: {alvo}')
        elif ancora and arquivo.name == 'index.html' and ancora not in ids_do_index:
            problemas.append(f'404.html: âncora sem destino no index.html: {alvo}')
    for alvo in re.findall(r'(?:href|src)="(?!/|https?:|#|mailto:)([^"]+)"', texto):
        problemas.append(f'404.html: caminho relativo ({alvo}) quebra em endereços como /a/b; comece com "/"')
    return problemas


def arquivos_compridos(raiz=RAIZ):
    """Arquivos de JavaScript com mais de LIMITE_DE_LINHAS linhas (os de js/dados/ não contam)."""
    problemas = []
    for arquivo in sorted((raiz / 'js').rglob('*.js')):
        if 'dados' in arquivo.relative_to(raiz / 'js').parts[:1]:
            continue
        linhas = len(arquivo.read_text(encoding='utf-8').splitlines())
        if linhas > LIMITE_DE_LINHAS:
            problemas.append(
                f'{arquivo.relative_to(raiz).as_posix()}: {linhas} linhas, acima do limite de '
                f'{LIMITE_DE_LINHAS}. Divida em módulos menores (veja o ARQUITETURA.md).'
            )
    return problemas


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
        # Aceita aspas simples ou duplas: @import url('a.css') e @import url("a.css").
        for alvo in re.findall(r'@import url\(["\']([^"\']+)["\']\)', css.read_text(encoding='utf-8')):
            if not (css.parent / alvo).exists():
                problemas.append(f'{css.relative_to(RAIZ)} importa um arquivo que não existe: {alvo}')
    repetidos = sorted(i for i, n in leitor.ids.items() if n > 1)
    if repetidos:
        problemas.append(f'Ids repetidos: {repetidos}')
    sem_destino = sorted({a for a in leitor.ancoras if a not in leitor.ids})
    if sem_destino:
        problemas.append(f'Links internos sem destino: {sem_destino}')
    for pagina in leitor.paginas:
        if not (RAIZ / pagina.split('#')[0]).exists():
            problemas.append(f'Link para página que não existe: {pagina}')
    problemas += arquivos_compridos()
    # Cores: a interface usa a paleta; cor nova escrita à mão só nas ilustrações (#266).
    import verificar_cores

    problemas += verificar_cores.conferir()
    problemas += verificar_biblioteca(set(leitor.ids))
    problemas += verificar_404_e_robots(set(leitor.ids))
    # Documentação: cada arquivo citado no ARQUITETURA.md e com comentário de cabeçalho.
    import verificar_documentacao

    problemas += verificar_documentacao.conferir()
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
