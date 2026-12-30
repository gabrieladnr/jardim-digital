"""Monta a pasta `publico/` só com os arquivos que vão para a web.

Uso (na pasta do repositório):
    python scripts/montar_publicacao.py            # monta em publico/
    python scripts/montar_publicacao.py --pasta X  # monta em outra pasta

Por que existe?
O repositório guarda também bastidores: scripts, testes, o backlog, os documentos
internos (.md) e o guia de estilo (bastidores/). Se a hospedagem publicasse a pasta
inteira, tudo isso ficaria aberto na web. Este script copia só a LISTA abaixo para
`publico/`, e a hospedagem (Cloudflare Pages) publica só essa pasta.

Na Cloudflare Pages (projeto sitio-tapiti):
    Comando de build:   python3 scripts/montar_publicacao.py
    Pasta de saída:     publico

Na cópia do index.html, os lugares futuros (data-status="futuro") perdem o texto
de dentro e ficam só com o título, o selo "em breve" e uma linha de resumo
(ver scripts/limpar_futuros.py). No repositório, o rascunho continua inteiro.

Alguns lugares saem do index.html e ganham página e endereço próprios, como /estufa/
(ver scripts/paginas_dos_lugares.py). No repositório, continuam no index.html.

Os comentários das páginas, dos desenhos SVG (<!-- … -->) e dos estilos (/* … */)
também saem da cópia publicada: são notas para quem mexe no código, não para quem visita. E, nos desenhos
das cenas (assets/cenas/), os retângulos da mesma cor viram um <path> só
(scripts/juntar_blocos_svg.py, #88): o desenho é o mesmo, com muito menos elementos.

Depois de copiar, o script confere a pasta montada: cada arquivo que uma página,
um CSS ou o js/cenas.js pede precisa estar dentro dela. Se faltar algo, ele falha,
e a publicação não acontece.

Versão publicada e versão dev
-----------------------------
A branch de produção (main) monta a versão publicada: as tags marcadas com
`data-so-dev` saem das páginas, e js/dev/, css/dev/ e dev/ não vão junto.
As outras branches viram prévias na Cloudflare (endereço <branch>.sitio-tapiti.pages.dev)
e montam a versão dev: com as faixas de revisão (scripts/gerar_revisao.py), um
robots.txt que pede para nenhum robô ler e o cabeçalho X-Robots-Tag: noindex.
A Cloudflare diz a branch na variável WORKERS_CI_BRANCH (nos Workers) ou
CF_PAGES_BRANCH (no Pages). No computador, sem essas variáveis, o script monta a versão publicada; use --dev para montar a dev.

Usa só a biblioteca padrão do Python: nada para instalar.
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
from limpar_futuros import limpar, problemas_dos_futuros
from paginas_dos_lugares import PAGINAS, separar

RAIZ = Path(__file__).resolve().parents[1]

# O que vai para a web. Para publicar algo novo, acrescente aqui.
ARQUIVOS = ['index.html', '404.html', 'robots.txt', 'favicon.ico', '_headers']
PASTAS = ['css', 'js', 'assets', 'biblioteca-da-matilde', 'meu-quintal']
# Arquivos opcionais: entram se existirem (alguns chegam em pull requests separados).
OPCIONAIS = {'favicon.ico', '_headers'}
# Só na versão dev: o módulo e o estilo das faixas de revisão e os dados delas.
SO_DEV = ['js/dev', 'css/dev', 'dev']
ROBOTS_DEV = """# Versão dev (prévia) do Sítio Tapiti: nenhum robô deve ler nem guardar.
User-agent: *
Disallow: /
"""


def eh_dev(pedido):
    """Monta a versão dev? Sim com --dev, ou numa prévia da Cloudflare (branch que não é main)."""
    branch = os.environ.get('WORKERS_CI_BRANCH') or os.environ.get('CF_PAGES_BRANCH', '')
    return pedido or (branch != '' and branch != 'main')


def sem_tags_de_dev(texto):
    """Tira das páginas as tags marcadas com data-so-dev (e o comentário logo acima, se houver)."""
    texto = re.sub(r'<script\b[^>]*\bdata-so-dev\b[^>]*></script>\n?', '', texto)
    return re.sub(r'<link\b[^>]*\bdata-so-dev\b[^>]*>\n?', '', texto)


def montar(destino, dev=False):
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
    if dev:
        if (RAIZ / 'dev').exists():
            shutil.copytree(RAIZ / 'dev', destino / 'dev')
        (destino / 'robots.txt').write_text(ROBOTS_DEV, encoding='utf-8')
        cabecalhos = destino / '_headers'
        if cabecalhos.exists():
            texto = cabecalhos.read_text(encoding='utf-8')
            cabecalhos.write_text(texto.replace('  X-Frame-Options: DENY', '  X-Frame-Options: DENY\n  X-Robots-Tag: noindex', 1), encoding='utf-8')
    else:
        for pasta in SO_DEV:
            if (destino / pasta).exists():
                shutil.rmtree(destino / pasta)
        for arquivo in destino.rglob('*.html'):
            arquivo.write_text(sem_tags_de_dev(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    pagina = destino / 'index.html'
    pagina.write_text(limpar(pagina.read_text(encoding='utf-8')), encoding='utf-8')
    for arquivo in [*destino.rglob('*.html'), *destino.rglob('*.svg')]:
        arquivo.write_text(sem_comentarios(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    # Alguns lugares saem da página inicial e ganham endereço próprio (#244, paginas_dos_lugares.py).
    separar(destino)
    for arquivo in destino.rglob('*.css'):
        arquivo.write_text(css_sem_comentarios(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    # Os desenhos das cenas: blocos da mesma cor viram um <path> só (#88, juntar_blocos_svg.py).
    for arquivo in (destino / 'assets' / 'cenas').glob('*.svg'):
        arquivo.write_text(juntar_blocos(arquivo.read_text(encoding='utf-8')), encoding='utf-8')
    preencher_cabecalhos(destino)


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


def css_sem_comentarios(texto):
    """Tira os comentários /* … */ do CSS e as linhas que ficam vazias (só na cópia publicada).

    A busca acha também os textos entre aspas e os deixa como estão: assim, um "/*"
    escrito dentro de um content: "…" ou de um endereço não é confundido com comentário.
    """
    sem = re.sub(r'("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')|/\*.*?\*/', lambda m: m[1] or '', texto, flags=re.S)
    return re.sub(r'(?:[ \t]*\n)+', '\n', sem).lstrip('\n')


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


def conferir(destino, dev=False):
    """Procura, na pasta montada, arquivos pedidos que não foram copiados."""
    problemas = []
    if not dev:
        for pasta in SO_DEV:
            if (destino / pasta).exists():
                problemas.append(f'{pasta}/ é só da versão dev e foi para a publicada')
        for pagina in destino.rglob('*.html'):
            if 'data-so-dev' in pagina.read_text(encoding='utf-8'):
                problemas.append(f'{pagina.relative_to(destino).as_posix()} ainda tem uma tag só da versão dev')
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
    # Links internos (#lugar) da página publicada precisam ter destino, mesmo
    # depois de os lugares futuros perderem o texto de dentro.
    inicio = (destino / 'index.html').read_text(encoding='utf-8')
    ids = set(re.findall(r'\bid="([^"]+)"', inicio))
    for alvo in sorted(set(re.findall(r'href="#([^"]+)"', inicio)) - ids):
        problemas.append(f'index.html tem um link para #{alvo}, que não existe na versão publicada')
    # O mesmo nas páginas dos lugares: a âncora existe nela, na inicial ou na página para onde aponta.
    for pagina in [destino / p['endereco'] / 'index.html' for p in PAGINAS]:
        texto = pagina.read_text(encoding='utf-8')
        for caminho, alvo in sorted(set(re.findall(r'href="([^"#:]*)#([^"]+)"', texto))):
            arquivo = pagina if not caminho else (pagina.parent / caminho).resolve()
            arquivo = arquivo / 'index.html' if arquivo.is_dir() else arquivo
            if f'id="{alvo}"' not in arquivo.read_text(encoding='utf-8'):
                problemas.append(f'{pagina.relative_to(destino).as_posix()} tem um link para {caminho}#{alvo}, que não existe')
    problemas += [f'index.html: {p}' for p in problemas_dos_futuros((RAIZ / 'index.html').read_text(encoding='utf-8'))]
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
    leitor.add_argument('--dev', action='store_true', help='monta a versão dev, com as faixas de revisão')
    args = leitor.parse_args()
    pasta = RAIZ / args.pasta
    dev = eh_dev(args.dev)
    montar(pasta, dev)
    problemas = conferir(pasta, dev)
    arquivos = [a for a in pasta.rglob('*') if a.is_file()]
    tamanho = sum(a.stat().st_size for a in arquivos) / 1024 / 1024
    if problemas:
        print(f'{len(problemas)} problema(s) na pasta de publicação:')
        for p in problemas:
            print(' -', p)
        return 1
    versao = 'dev (com as faixas de revisão)' if dev else 'publicada'
    nome = pasta.relative_to(RAIZ) if pasta.is_relative_to(RAIZ) else pasta  # --pasta pode ficar fora do repositório
    print(f'Pasta {nome}/ pronta, versão {versao}: {len(arquivos)} arquivos, {tamanho:.1f} MB.')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
