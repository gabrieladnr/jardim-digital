"""Monta a pasta `publico/` só com os arquivos que vão para a web (opcional).

Uso (na pasta do repositório):
    python scripts/montar_publicacao.py

Precisa? O site funciona publicado como está (no GitHub Pages, por exemplo). Este script é
para quem publica na Cloudflare Pages e quer uma versão mais leve e mais segura:
  - tira os comentários das páginas e dos desenhos;
  - junta os retângulos da mesma cor dos desenhos (scripts/juntar_blocos_svg.py);
  - preenche a CSP do _headers, a política que só deixa rodar os scripts do próprio site.

Na Cloudflare Pages:
    Comando de build:   python3 scripts/montar_publicacao.py
    Pasta de saída:     publico

As branches que não são a main viram prévias e pedem para nenhum buscador guardar a página.
Depois de copiar, o script confere se cada arquivo pedido está na pasta. Se faltar algo, ele
falha, e a publicação não acontece. Usa só a biblioteca padrão do Python.
"""
import argparse
import base64
import hashlib
import os
import re
import shutil
import sys
from pathlib import Path

from juntar_blocos_svg import juntar_blocos

RAIZ = Path(__file__).resolve().parents[1]

# O que vai para a web. Para publicar algo novo, acrescente aqui.
ARQUIVOS = ['index.html', '404.html', 'robots.txt', 'favicon.ico', '_headers']
PASTAS = ['css', 'js', 'assets', 'meu-quintal']
# Arquivos opcionais: entram se existirem.
OPCIONAIS = {'favicon.ico', '_headers'}
ROBOTS_DA_PREVIA = """# Prévia: nenhum robô deve ler nem guardar.
User-agent: *
Disallow: /
"""


def eh_previa():
    """É uma prévia da Cloudflare? Sim, quando a branch não é a main."""
    branch = os.environ.get('WORKERS_CI_BRANCH') or os.environ.get('CF_PAGES_BRANCH', '')
    return branch not in ('', 'main')


def montar(destino, previa=False):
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
    if previa:
        (destino / 'robots.txt').write_text(ROBOTS_DA_PREVIA, encoding='utf-8')
        cabecalhos = destino / '_headers'
        if cabecalhos.exists():
            texto = cabecalhos.read_text(encoding='utf-8')
            cabecalhos.write_text(texto.replace('  X-Frame-Options: DENY', '  X-Frame-Options: DENY\n  X-Robots-Tag: noindex', 1), encoding='utf-8')
    for arquivo in [*destino.rglob('*.html'), *destino.rglob('*.svg')]:
        arquivo.write_text(sem_comentarios(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    for arquivo in destino.rglob('*.css'):
        arquivo.write_text(css_sem_comentarios(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    # Os desenhos das cenas: blocos da mesma cor viram um <path> só (juntar_blocos_svg.py).
    for arquivo in (destino / 'assets' / 'cenas').glob('*.svg'):
        arquivo.write_text(juntar_blocos(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    preencher_cabecalhos(destino)


def css_sem_comentarios(texto):
    """Tira os comentários /* … */ do CSS e as linhas que ficam vazias (só na cópia publicada).

    A busca acha também os textos entre aspas e os deixa como estão: assim, um "/*"
    escrito dentro de um content: "…" ou de um endereço não é confundido com comentário.
    """
    sem = re.sub(r'("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')|/\*.*?\*/', lambda m: m[1] or '', texto, flags=re.S)
    return re.sub(r'(?:[ \t]*\n)+', '\n', sem).lstrip('\n')


def sem_comentarios(texto):
    """Tira os comentários <!-- … --> do HTML ou do SVG, menos os de dentro de <script> e <style>.

    Uma linha que só tinha o comentário some inteira, para não sobrar linha em branco.
    """
    partes = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', texto, flags=re.S | re.I)
    for i in range(0, len(partes), 2):  # as partes pares ficam fora de <script> e <style>
        # (?:(?!-->).)* anda até o primeiro "-->" e para: sem isso, um comentário que termina
        # com código na mesma linha (como "--><svg ...>") emendava no comentário seguinte e
        # levava junto tudo o que havia entre os dois.
        partes[i] = re.sub(r'^[ \t]*<!--(?:(?!-->).)*-->[ \t]*\n', '', partes[i], flags=re.S | re.M)
        partes[i] = re.sub(r'<!--.*?-->', '', partes[i], flags=re.S)
    return ''.join(partes)


def hashes_dos_scripts(destino):
    """Impressões digitais (sha256) dos scripts escritos dentro das páginas publicadas.

    A CSP (política de segurança) só deixa rodar scripts de arquivos do próprio
    site e os scripts internos cuja impressão digital estiver na lista. Se alguém
    mudar uma vírgula do script de tema, a impressão muda, e por isso ela é
    calculada aqui, a cada publicação, em vez de escrita à mão.
    """
    hashes = set()
    for pagina in destino.rglob('*.html'):
        for codigo in re.findall(r'<script>(.*?)</script>', pagina.read_text(encoding='utf-8'), re.S):
            resumo = base64.b64encode(hashlib.sha256(codigo.encode('utf-8')).digest()).decode()
            hashes.add(f"'sha256-{resumo}'")
    return sorted(hashes)


def preencher_cabecalhos(destino):
    """Troca {SCRIPTS_DA_PAGINA} no _headers publicado pelas impressões digitais."""
    cabecalhos = destino / '_headers'
    if cabecalhos.exists():
        texto = cabecalhos.read_text(encoding='utf-8')
        cabecalhos.write_text(texto.replace('{SCRIPTS_DA_PAGINA}', ' '.join(hashes_dos_scripts(destino))), encoding='utf-8')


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
            if alvo.startswith(('data:', 'http', '#')):
                continue
            if not (css.parent / alvo).resolve().exists():
                problemas.append(f'{css.relative_to(destino)} pede {alvo}, que não foi publicado')
    # As cenas são buscadas pelo js/cenas.js com fetch(`assets/cenas/${nome}.svg`).
    cenas = re.findall(r'data-cena="([^"]+)"', (destino / 'index.html').read_text(encoding='utf-8'))
    for nome in set(cenas):
        if not (destino / 'assets' / 'cenas' / f'{nome}.svg').exists():
            problemas.append(f'cena assets/cenas/{nome}.svg não foi publicada')
    # Links internos (#lugar) precisam ter destino.
    inicio = (destino / 'index.html').read_text(encoding='utf-8')
    ids = set(re.findall(r'\bid="([^"]+)"', inicio))
    for alvo in sorted(set(re.findall(r'href="#([^"]+)"', inicio)) - ids):
        problemas.append(f'index.html tem um link para #{alvo}, que não existe')
    for arquivo in [*destino.rglob('*.html'), *destino.rglob('*.svg')]:
        fora_de_scripts = re.sub(r'<script\b.*?</script>|<style\b.*?</style>', '', arquivo.read_text(encoding='utf-8'), flags=re.S | re.I)
        if '<!--' in fora_de_scripts:
            problemas.append(f'{arquivo.relative_to(destino).as_posix()} ainda tem comentários')
    cabecalhos = destino / '_headers'
    if cabecalhos.exists() and '{SCRIPTS_DA_PAGINA}' in cabecalhos.read_text(encoding='utf-8'):
        problemas.append('_headers ainda tem {SCRIPTS_DA_PAGINA} sem preencher')
    return problemas


def principal():
    leitor = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    leitor.add_argument('--pasta', default='publico', help='onde montar (padrão: publico)')
    args = leitor.parse_args()
    pasta = RAIZ / args.pasta
    montar(pasta, eh_previa())
    problemas = conferir(pasta)
    arquivos = [a for a in pasta.rglob('*') if a.is_file()]
    tamanho = sum(a.stat().st_size for a in arquivos) / 1024 / 1024
    if problemas:
        print(f'{len(problemas)} problema(s) na pasta de publicação:')
        for p in problemas:
            print(' -', p)
        return 1
    nome = pasta.relative_to(RAIZ) if pasta.is_relative_to(RAIZ) else pasta  # --pasta pode ficar fora do repositório
    print(f'Pasta {nome}/ pronta: {len(arquivos)} arquivos, {tamanho:.1f} MB.')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
