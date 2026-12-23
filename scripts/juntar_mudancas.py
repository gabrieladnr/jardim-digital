"""Junta as mudanças da pasta mudancas/ no CHANGELOG.md.

Cada pull request que muda algo para quem visita cria um arquivo pequeno em `mudancas/`
(por exemplo, `mudancas/272-nomes-das-galinhas.md`), com uma ou mais linhas começando
com "- ". Como cada pull request cria o seu arquivo, dois pull requests nunca editam o
mesmo trecho e o GitHub não marca conflito (antes, todos mexiam no topo do CHANGELOG).

Uso (na pasta do repositório):
    python scripts/juntar_mudancas.py                         # mostra o que ainda não foi lançado
    python scripts/juntar_mudancas.py --versao 0.2.0          # lança a versão com a data de hoje
    python scripts/juntar_mudancas.py --versao 0.2.0 --data 2026-12-23

Ao lançar, as linhas dos arquivos (em ordem de nome, em cima) e o texto de "Não lançado"
(no CHANGELOG, como está) viram a seção "## 0.2.0 · 2026-12-23", abre-se um "Não lançado" vazio acima, e os arquivos
de `mudancas/` são apagados (o `README.md` da pasta fica). Usa só a biblioteca padrão.
"""
import argparse
import datetime
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
TITULO_NAO_LANCADO = '## Não lançado'


def arquivos_de_mudanca(pasta):
    """Os arquivos .md de `mudancas/`, menos o README, em ordem de nome."""
    return sorted(a for a in pasta.glob('*.md') if a.name.lower() != 'readme.md')


def linhas_dos_arquivos(arquivos):
    """As linhas "- ..." de cada arquivo, na ordem; avisa se um arquivo não tem nenhuma."""
    linhas = []
    for arquivo in arquivos:
        do_arquivo = [l.rstrip() for l in arquivo.read_text(encoding='utf-8').splitlines() if l.strip()]
        if not do_arquivo or not do_arquivo[0].startswith('- '):
            raise ValueError(f'{arquivo.name}: o arquivo precisa ter linhas começando com "- "')
        linhas += do_arquivo
    return linhas


def separar_nao_lancado(changelog):
    """Divide o CHANGELOG em (antes, texto de "Não lançado", depois). O texto fica como está,
    com subtítulos (### Adicionado…), listas dentro de listas e linhas em branco."""
    if TITULO_NAO_LANCADO not in changelog:
        raise ValueError('CHANGELOG.md: não achei a seção "## Não lançado"')
    antes, resto = changelog.split(TITULO_NAO_LANCADO, 1)
    proxima = re.search(r'^## ', resto, re.M)
    corpo, depois = (resto[: proxima.start()], resto[proxima.start():]) if proxima else (resto, '')
    return antes, corpo.strip(), depois


def itens(texto):
    """As linhas de primeiro nível ("- ...") de um trecho do CHANGELOG."""
    return [l for l in texto.splitlines() if l.startswith('- ')]


def lancar(changelog, linhas_novas, versao, data):
    """Devolve o CHANGELOG com a versão nova feita das linhas de "Não lançado" e das novas."""
    if not re.fullmatch(r'\d+\.\d+\.\d+', versao):
        raise ValueError(f'versão "{versao}" fora do formato MAIOR.MENOR.CORREÇÃO (por exemplo, 0.2.0)')
    if re.search(rf'^## {re.escape(versao)} ', changelog, re.M):
        raise ValueError(f'CHANGELOG.md: a versão {versao} já existe')
    antes, texto, depois = separar_nao_lancado(changelog)
    # As mudanças dos arquivos são as mais novas: entram em cima, como no resto do CHANGELOG.
    partes = [p for p in ('\n'.join(linhas_novas), texto) if p]
    if not partes:
        raise ValueError('não há mudanças para lançar')
    secao = f'{TITULO_NAO_LANCADO}\n\n## {versao} · {data}\n\n' + '\n'.join(partes) + '\n\n'
    return antes + secao + depois.lstrip('\n')


def main():
    parser = argparse.ArgumentParser(description='Junta as mudanças de mudancas/ no CHANGELOG.md.')
    parser.add_argument('--versao', help='número da versão a lançar (por exemplo, 0.2.0)')
    parser.add_argument('--data', help='data da versão, AAAA-MM-DD (padrão: hoje)')
    args = parser.parse_args()
    pasta, arquivo_changelog = RAIZ / 'mudancas', RAIZ / 'CHANGELOG.md'
    arquivos = arquivos_de_mudanca(pasta)
    try:
        novas = linhas_dos_arquivos(arquivos)
        changelog = arquivo_changelog.read_text(encoding='utf-8')
        no_changelog = itens(separar_nao_lancado(changelog)[1])
        if not args.versao:
            print(f'Ainda não lançado: {len(novas)} em mudancas/ e {len(no_changelog)} no CHANGELOG.')
            for linha in novas + no_changelog:
                print(linha)
            return 0
        data = args.data or datetime.date.today().isoformat()
        arquivo_changelog.write_text(lancar(changelog, novas, args.versao, data), encoding='utf-8')
    except ValueError as erro:
        print(f'Erro: {erro}')
        return 1
    for arquivo in arquivos:
        arquivo.unlink()
    print(f'Versão {args.versao} criada no CHANGELOG.md com {len(no_changelog) + len(novas)} mudanças; '
          f'{len(arquivos)} arquivos de mudancas/ apagados.')
    print('Próximo passo: reavaliar a maturidade (linha nova no histórico do MATURIDADE.md).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
