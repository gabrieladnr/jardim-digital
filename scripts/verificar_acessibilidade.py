"""Teste automático de acessibilidade do Sítio, com o axe-core.

Uso (na pasta do repositório):
    npm install --no-save axe-core@4      # uma vez: baixa o axe-core para node_modules/
    pip install playwright && playwright install chromium
    python scripts/verificar_acessibilidade.py             # relatório
    python scripts/verificar_acessibilidade.py --rigoroso  # falha se houver problema crítico, sério ou moderado

O que faz
---------
1. Sobe um servidor local temporário com o site (como o Live Server).
2. Abre o site num navegador sem janela (Chromium, pelo Playwright) em várias
   situações: os três biomas, os dois modos e alguns lugares.
3. Em cada uma, roda o axe-core, a ferramenta de teste de acessibilidade mais
   usada na web. Ele confere regras da WCAG 2.2 nível A e AA: contraste,
   textos alternativos, nomes de botões e links, estrutura de títulos etc.
4. Junta os problemas por regra e mostra onde aparecem.

O axe pega boa parte dos problemas, mas não todos: navegar por teclado e
ouvir o site num leitor de tela continuam necessários.
"""
import argparse
import contextlib
import functools
import http.server
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

from paginas_dos_lugares import PAGINAS

RAIZ = Path(__file__).resolve().parents[1]
AXE = RAIZ / 'node_modules' / 'axe-core' / 'axe.min.js'
REGRAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
# Problemas que fazem o --rigoroso falhar. Os moderados entraram em 11/12/2026 (issue #99),
# quando o site chegou a zero deles. Os menores (minor) aparecem no relatório, sem barrar.
GRAVES = {'critical', 'serious', 'moderate'}

# (bioma, modo, endereço) de cada situação testada
SITUACOES = [
    ('mata', 'day', ''), ('mata', 'night', ''),
    ('cerrado', 'day', ''), ('cerrado', 'night', ''),
    ('caatinga', 'day', ''), ('caatinga', 'night', ''),
    ('mata', 'day', 'casinha'), ('mata', 'night', 'estufa'),
    ('cerrado', 'day', 'quintal-da-matilde'), ('caatinga', 'night', 'poleiro'),
    ('mata', 'day', 'guia'), ('mata', 'day', 'mural'),
    # De dia, o nome do lugar e o do canto (a trilha) sobre o fundo de cada página.
    ('mata', 'day', 'estufa'), ('mata', 'day', 'varanda'),
    ('mata', 'day', 'oficina'), ('mata', 'day', 'fale-comigo'),
    # Toca e páginas da Biblioteca da Matilde (um endereço com ".html" é uma página própria).
    ('mata', 'night', 'toca-da-matilde'),
    ('mata', 'day', 'biblioteca-da-matilde/livro-0-manuscrito-da-matilde.html'),
    ('mata', 'day', 'biblioteca-da-matilde/livro-1-como-a-colecao-foi-feita.html'),
    ('mata', 'night', 'biblioteca-da-matilde/livro-2-internet-e-cultura-digital.html'),
    ('mata', 'day', 'biblioteca-da-matilde/obras/001-manifesto-gnu.html'),
    ('mata', 'night', 'biblioteca-da-matilde/obras/103-manifesto-de-bauru.html'),
    ('mata', 'night', 'biblioteca-da-matilde/livro-0-manuscrito-da-matilde.html'),
    ('mata', 'day', 'biblioteca-da-matilde/vocabulario/index.html'),
    ('mata', 'night', 'biblioteca-da-matilde/vocabulario/web.html'),
    # Página 404, de dia e de noite.
    ('mata', 'day', '404.html'),
    ('cerrado', 'night', '404.html'),
    # Guia de estilo interno, num modo de cada vez (a página principal só junta as duas janelas).
    ('mata', 'day', 'bastidores/guia-de-estilo.html?modo=day'),
    ('mata', 'night', 'bastidores/guia-de-estilo.html?modo=night'),
    # As quatro páginas do Meu Quintal, de dia e de noite.
    ('mata', 'day', 'meu-quintal/index.html'), ('cerrado', 'night', 'meu-quintal/index.html'),
    ('mata', 'day', 'meu-quintal/colheitas/index.html'), ('cerrado', 'night', 'meu-quintal/colheitas/index.html'),
    ('mata', 'day', 'meu-quintal/cesta/index.html'), ('cerrado', 'night', 'meu-quintal/cesta/index.html'),
    ('mata', 'day', 'meu-quintal/ajustes/index.html'), ('cerrado', 'night', 'meu-quintal/ajustes/index.html'),
]
# Páginas que só existem na versão publicada (scripts/paginas_dos_lugares.py): são testadas numa
# cópia montada na hora, numa pasta temporária.
# Cada página de dia e à noite, revezando o bioma para passar pelos três.
PUBLICADAS = [
    (('mata', 'cerrado', 'caatinga')[(i + j) % 3], modo, endereco + 'index.html')
    for i, endereco in enumerate(['', *(p['endereco'] for p in PAGINAS)])
    for j, modo in enumerate(('day', 'night'))
]


@contextlib.contextmanager
def servidor(pasta=RAIZ):
    """Serve a pasta do repositório (ou outra) numa porta livre enquanto o teste roda."""
    class Silencioso(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):  # não mostra cada arquivo pedido
            pass

    manipulador = functools.partial(Silencioso, directory=str(pasta))
    # Atende vários pedidos ao mesmo tempo, como a hospedagem. Um servidor de um pedido por vez
    # travava quando o teste saía de uma página que ainda estava buscando módulos.
    with http.server.ThreadingHTTPServer(('127.0.0.1', 0), manipulador) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        yield f'http://127.0.0.1:{srv.server_address[1]}/'
        srv.shutdown()


def testar(endereco_base, situacoes=SITUACOES, achados=None):
    from playwright.sync_api import sync_playwright

    achados = {} if achados is None else achados  # regra → {'impacto', 'ajuda', 'link', 'onde': set()}
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        for bioma, modo, lugar in situacoes:
            contexto = navegador.new_context(viewport={'width': 1280, 'height': 900})
            # Guarda bioma e modo antes de a página abrir, como se a pessoa já tivesse escolhido.
            contexto.add_init_script(
                f"localStorage.setItem('sitio-bioma','{bioma}');localStorage.setItem('sitio-modo','{modo}')"
            )
            pagina = contexto.new_page()
            if '.html' in lugar:
                pagina.goto(endereco_base + lugar)
            else:
                pagina.goto(endereco_base + (f'#{lugar}' if lugar else ''))
            pagina.wait_for_timeout(800)
            pagina.add_script_tag(path=str(AXE))
            resultado = pagina.evaluate(
                'regras => axe.run(document, {runOnly: {type: "tag", values: regras}})', REGRAS
            )
            situacao = f'{bioma}/{modo}/{lugar or "mapa"}'
            for v in resultado['violations']:
                item = achados.setdefault(
                    v['id'], {'impacto': v['impact'], 'ajuda': v['help'], 'link': v['helpUrl'], 'onde': {}}
                )
                for no in v['nodes']:
                    alvo = ' '.join(no['target'])
                    item['onde'].setdefault(alvo, set()).add(situacao)
            contexto.close()
        navegador.close()
    return achados


def main():
    parser = argparse.ArgumentParser(description='Teste de acessibilidade com o axe-core.')
    parser.add_argument('--rigoroso', action='store_true', help='Termina com erro se houver problema crítico, sério ou moderado.')
    args = parser.parse_args()
    if not AXE.exists():
        raise SystemExit('Falta o axe-core. Rode: npm install --no-save axe-core@4')

    with servidor() as endereco:
        achados = testar(endereco)
    with tempfile.TemporaryDirectory() as temporaria:
        publico = Path(temporaria) / 'publico'
        subprocess.run(
            [sys.executable, str(RAIZ / 'scripts' / 'montar_publicacao.py'), '--pasta', str(publico)],
            check=True, capture_output=True,
        )
        with servidor(publico) as endereco:
            testar(endereco, PUBLICADAS, achados)

    ordem = {'critical': 0, 'serious': 1, 'moderate': 2, 'minor': 3}
    graves = 0
    print(f'Situações testadas: {len(SITUACOES) + len(PUBLICADAS)} · regras com problema: {len(achados)}\n')
    for regra, item in sorted(achados.items(), key=lambda x: ordem.get(x[1]['impacto'], 9)):
        if item['impacto'] in GRAVES:
            graves += 1
        print(f"[{item['impacto']}] {regra}: {item['ajuda']}")
        print(f"   como resolver: {item['link']}")
        for alvo, onde in list(item['onde'].items())[:8]:
            print(f'   - {alvo}  ({", ".join(sorted(onde))[:90]})')
        if len(item['onde']) > 8:
            print(f"   … e mais {len(item['onde']) - 8} elementos")
        print()
    print(f'Regras com impacto crítico, sério ou moderado: {graves}')
    if args.rigoroso and graves:
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
