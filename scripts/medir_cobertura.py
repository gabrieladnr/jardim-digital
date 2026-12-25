"""Mede quanto do JavaScript do site os testes no navegador realmente usam (#264).

Roda os testes de testes/navegador/ com a variável COBERTURA ligada. Assim, cada teste
pede ao Chromium a "cobertura precisa": a lista dos trechos de cada arquivo de js/ que
rodaram pelo menos uma vez. Depois, junta tudo e conta, arquivo por arquivo, quantos
caracteres de código rodaram. Um trecho conta como coberto se rodou em algum teste.

Não usa biblioteca nova: a medição vem do próprio Chromium (pelo protocolo de
depuração, o CDP), através do Playwright que os testes já usam.

Rode na pasta do repositório:
    python scripts/medir_cobertura.py              # mede e mostra a tabela
    python scripts/medir_cobertura.py --meta 70    # falha se o total ficar abaixo de 70%
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlparse

RAIZ = Path(__file__).resolve().parents[1]


def trechos_que_rodaram(funcoes, tamanho):
    """Marca, caractere por caractere, o que rodou. Os trechos de dentro vêm depois dos de
    fora na lista do Chromium e corrigem a contagem deles (um `if` que não entrou, por exemplo)."""
    rodou = bytearray(tamanho)
    for funcao in funcoes:
        for trecho in funcao['ranges']:
            inicio, fim = trecho['startOffset'], min(trecho['endOffset'], tamanho)
            valor = 1 if trecho['count'] > 0 else 0
            rodou[inicio:fim] = bytes([valor]) * max(0, fim - inicio)
    return rodou


def juntar(linhas):
    """Junta as medições de todos os testes: por arquivo, o que rodou em qualquer um deles."""
    por_arquivo = {}
    for linha in linhas:
        for script in json.loads(linha):
            caminho = urlparse(script['url']).path.lstrip('/')
            arquivo = RAIZ / caminho
            if not arquivo.exists():
                continue
            tamanho = len(arquivo.read_text(encoding='utf-8'))
            rodou = trechos_que_rodaram(script['functions'], tamanho)
            antes = por_arquivo.get(caminho)
            if antes is None:
                por_arquivo[caminho] = rodou
            else:
                por_arquivo[caminho] = bytearray(a | b for a, b in zip(antes, rodou))
    return por_arquivo


# Os dados de js/dados/ são só listas: qualquer teste que abre o site "roda" o arquivo
# inteiro. Ficam na tabela, mas fora do total, para não inflar o número.
FORA_DO_TOTAL = ('js/dados/',)


def tabela(por_arquivo):
    """Uma linha por arquivo, do menos coberto ao mais coberto, e o total (sem os dados)."""
    linhas, cobertos, total = [], 0, 0
    for caminho, rodou in por_arquivo.items():
        c, t = sum(rodou), len(rodou)
        if not caminho.startswith(FORA_DO_TOTAL):
            cobertos, total = cobertos + c, total + t
        linhas.append((c / t if t else 1, caminho))
    linhas.sort()
    return linhas, (cobertos / total if total else 0)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--meta', type=float, help='porcentagem mínima do total; abaixo dela, falha')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as pasta:
        destino = Path(pasta) / 'cobertura.jsonl'
        destino.touch()
        ambiente = {**os.environ, 'COBERTURA': str(destino)}
        testes = subprocess.run(
            [sys.executable, '-m', 'unittest', 'discover', '-s', 'testes/navegador'],
            cwd=RAIZ, env=ambiente,
        )
        linhas, total = tabela(juntar(destino.read_text(encoding='utf-8').splitlines()))
    print('\nCobertura do JavaScript nos testes do navegador')
    for parte, caminho in linhas:
        print(f'  {parte:6.1%}  {caminho}')
    print(f'Total, sem js/dados/: {total:.1%} ({len(linhas)} arquivos medidos)')
    if testes.returncode:
        print('Algum teste falhou: a medição pode estar incompleta.')
        return 1
    if args.meta is not None and total * 100 < args.meta:
        print(f'Abaixo da meta de {args.meta:.0f}%.')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
