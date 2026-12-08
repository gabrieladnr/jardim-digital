"""Monta a pasta `publico/` só com os arquivos que vão para a web.

Uso (na pasta do repositório):
    python scripts/montar_publicacao.py            # monta em publico/
    python scripts/montar_publicacao.py --pasta X  # monta em outra pasta

Por que existe?
O repositório guarda também bastidores: scripts, testes, o backlog, os documentos
internos (.md) e o guia de estilo (bastidores/). Se a hospedagem publicasse a pasta
inteira, tudo isso ficaria aberto na web. Este script copia só a LISTA abaixo para
`publico/`, e a hospedagem (Cloudflare Pages) publica só essa pasta.

Na Cloudflare Pages:
    Comando de build:   python3 scripts/montar_publicacao.py
    Pasta de saída:     publico

Depois de copiar, o script confere a pasta montada: cada arquivo que uma página,
um CSS ou o js/cenas.js pede precisa estar dentro dela. Se faltar algo, ele falha,
e a publicação não acontece.

Usa só a biblioteca padrão do Python: nada para instalar.
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]

# O que vai para a web. Para publicar algo novo, acrescente aqui.
ARQUIVOS = ['index.html', '404.html', 'robots.txt', 'favicon.ico', '_headers']
PASTAS = ['css', 'js', 'assets', 'biblioteca-da-matilde']
# Arquivos opcionais: entram se existirem (alguns chegam em pull requests separados).
OPCIONAIS = {'favicon.ico', '_headers'}


def montar(destino):
    """Apaga a pasta de destino e copia para ela só o que está nas listas."""
    if destino.exists():
        shutil.rmtree(destino)
    destino.mkdir(parents=True)
    for nome in ARQUIVOS:
        origem = RAIZ / nome
        if not origem.exists():
            if nome in OPCIONAIS:
                continue
            raise SystemExit(f'Falta {nome}, que deveria ser publicado.')
        shutil.copy2(origem, destino / nome)
    for pasta in PASTAS:
        shutil.copytree(RAIZ / pasta, destino / pasta)


def conferir(destino):
    """Procura, na pasta montada, arquivos pedidos que não foram copiados."""
    problemas = []
    for pagina in destino.rglob('*.html'):
        texto = pagina.read_text(encoding='utf-8')
        for alvo in re.findall(r'(?:href|src)="([^"#?]+)', texto):
            if alvo.startswith(('http:', 'https:', 'mailto:', 'data:', '//')):
                continue
            caminho = destino / alvo.lstrip('/') if alvo.startswith('/') else pagina.parent / alvo
            if alvo != '/' and not caminho.resolve().exists():
                problemas.append(f'{pagina.relative_to(destino)} pede {alvo}, que não foi publicado')
    for css in destino.rglob('*.css'):
        for alvo in re.findall(r'url\(["\']?([^)"\']+)', css.read_text(encoding='utf-8')):
            if alvo.startswith(('data:', 'http')):
                continue
            if not (css.parent / alvo).resolve().exists():
                problemas.append(f'{css.relative_to(destino)} pede {alvo}, que não foi publicado')
    # As cenas são buscadas pelo js/cenas.js com fetch(`assets/cenas/${nome}.svg`).
    cenas = re.findall(r'data-cena="([^"]+)"', (destino / 'index.html').read_text(encoding='utf-8'))
    for nome in set(cenas):
        if not (destino / 'assets' / 'cenas' / f'{nome}.svg').exists():
            problemas.append(f'cena assets/cenas/{nome}.svg não foi publicada')
    return problemas


def principal():
    leitor = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    leitor.add_argument('--pasta', default='publico', help='onde montar (padrão: publico)')
    pasta = RAIZ / leitor.parse_args().pasta
    montar(pasta)
    problemas = conferir(pasta)
    arquivos = [a for a in pasta.rglob('*') if a.is_file()]
    tamanho = sum(a.stat().st_size for a in arquivos) / 1024 / 1024
    if problemas:
        print(f'{len(problemas)} problema(s) na pasta de publicação:')
        for p in problemas:
            print(' -', p)
        return 1
    print(f'Pasta {pasta.relative_to(RAIZ)}/ pronta: {len(arquivos)} arquivos, {tamanho:.1f} MB.')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
