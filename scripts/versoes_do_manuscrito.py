"""Guarda as versões do Manuscrito da Matilde no Obsidian, para o site mostrar as antigas.

Uso (na pasta do repositório):
    python scripts/versoes_do_manuscrito.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
    python scripts/versoes_do_manuscrito.py --cofre "..." --aplicar
    python scripts/versoes_do_manuscrito.py --cofre "..." --vigiar 10

Sem --aplicar, só conta se o texto mudou desde a última versão guardada (simulação).
Com --aplicar, guarda uma cópia nova quando o texto mudou.
Com --vigiar N, fica aberto e confere a cada N minutos, guardando sozinho (Ctrl+C para parar).

Como funciona
-------------
1. Lê o Manuscrito e separa o texto dele, sem as propriedades, sem os comentários
   <!-- … --> e sem a seção `## Nota da Matilde` (a nota é da Matilde, não do manifesto).
   Mudar só uma propriedade ou a nota da Matilde não cria versão nova.
2. Calcula uma "impressão digital" do texto (um hash SHA-256): dois textos iguais
   têm sempre a mesma impressão, e qualquer mudança, mesmo de uma vírgula, muda a impressão.
3. Compara com a versão guardada mais recente, na pasta
   `Biblioteca da Matilde/Versões do Manuscrito/` do cofre.
4. Se mudou, guarda o texto inteiro numa nota nova, com a data, o número da versão
   (lido da linha "MANIFESTO EM CULTIVO v0.0.1" do próprio texto) e quantas palavras
   entraram e saíram. As notas antigas nunca são alteradas nem apagadas.

Se o texto mudou e o número da versão continuou o mesmo, o script avisa: pode ser
a hora de subir o número (por exemplo, de v0.0.1 para v0.0.2). A cópia é guardada
do mesmo jeito, separada pela data e pela hora.

O `gerar_biblioteca.py` usa as funções daqui para montar as páginas das versões
antigas e avisa quando o Manuscrito mudou sem uma versão guardada.
"""

import argparse
import difflib
import hashlib
import re
import sys
import time
from datetime import datetime
from pathlib import Path

BIBLIOTECA = Path('Sítio da Gabriela/Locais do Sítio/Ao ar livre/Quintal da Matilde/Biblioteca da Matilde')
MANUSCRITO = BIBLIOTECA / 'Manuscrito da Matilde.md'
PASTA_VERSOES = BIBLIOTECA / 'Versões do Manuscrito'


def separar(texto):
    """Separa (propriedades em texto, corpo) de uma nota."""
    texto = texto.replace('\r\n', '\n')
    if texto.startswith('---\n'):
        fim = texto.index('\n---', 3)
        return texto[4:fim], texto[fim + 4 :].lstrip('\n')
    return '', texto


def texto_do_manuscrito(corpo):
    """O texto que conta como manifesto: sem título, comentários e Nota da Matilde."""
    corpo = re.sub(r'<!--.*?-->', '', corpo, flags=re.S)
    corpo = re.sub(r'^## Nota da Matilde\s*\n.*?(?=^## |\Z)', '', corpo, flags=re.M | re.S)
    corpo = re.sub(r'^# .*\n', '', corpo, count=1, flags=re.M)
    linhas = [linha.rstrip() for linha in corpo.strip().split('\n')]
    return re.sub(r'\n{3,}', '\n\n', '\n'.join(linhas)) + '\n'


def impressao(texto):
    """Impressão digital curta do texto (os 12 primeiros caracteres do SHA-256)."""
    return hashlib.sha256(texto.encode('utf-8')).hexdigest()[:12]


def numero_da_versao(texto):
    """Lê o número da linha 'MANIFESTO EM CULTIVO v0.0.1' (ou devolve 'sem número')."""
    m = re.search(r'\bv(\d+(?:\.\d+)*)\b', texto)
    return m.group(1) if m else 'sem número'


def palavras(texto):
    sem_links = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', texto)
    return re.findall(r'\w+', sem_links)


def mudancas(antes, depois):
    """Quantas palavras entraram e saíram de uma versão para outra."""
    entraram = saíram = 0
    comparador = difflib.SequenceMatcher(a=palavras(antes), b=palavras(depois), autojunk=False)
    for tipo, i1, i2, j1, j2 in comparador.get_opcodes():
        if tipo in ('replace', 'delete'):
            saíram += i2 - i1
        if tipo in ('replace', 'insert'):
            entraram += j2 - j1
    return entraram, saíram


def ler_propriedade(cabecalho, chave):
    m = re.search(rf'^{chave}:\s*"?([^"\n]*)"?\s*$', cabecalho, re.M)
    return m.group(1) if m else ''


def versoes_guardadas(cofre):
    """Lista as versões guardadas, da mais antiga para a mais nova.

    Cada item: {arquivo, versao, data, impressao, entraram, sairam, texto, propriedades}.
    """
    pasta = cofre / PASTA_VERSOES
    lista = []
    if not pasta.exists():
        return lista
    for arquivo in pasta.glob('*.md'):
        cabecalho, corpo = separar(arquivo.read_text(encoding='utf-8'))
        if ler_propriedade(cabecalho, 'tipo') != 'versão do manuscrito':
            continue
        texto = texto_do_manuscrito(corpo)
        lista.append({
            'arquivo': arquivo,
            'versao': ler_propriedade(cabecalho, 'versao'),
            'data': ler_propriedade(cabecalho, 'data'),
            'impressao': impressao(texto),
            'entraram': int(ler_propriedade(cabecalho, 'entraram') or 0),
            'sairam': int(ler_propriedade(cabecalho, 'sairam') or 0),
            'texto': texto,
            'cabecalho': cabecalho,
        })
    return sorted(lista, key=lambda v: v['data'])


def estado_atual(cofre):
    """Devolve (cabeçalho, texto do manifesto, impressão) do Manuscrito como está agora."""
    cabecalho, corpo = separar((cofre / MANUSCRITO).read_text(encoding='utf-8'))
    texto = texto_do_manuscrito(corpo)
    return cabecalho, texto, impressao(texto)


def conferir(cofre, aplicar):
    """Compara o Manuscrito com a última versão guardada e, se pedido, guarda a nova."""
    cabecalho, texto, atual = estado_atual(cofre)
    guardadas = versoes_guardadas(cofre)
    ultima = guardadas[-1] if guardadas else None
    versao = numero_da_versao(texto)
    if ultima and ultima['impressao'] == atual:
        print(f'Sem mudanças: o Manuscrito é igual à versão guardada em {ultima["data"]} (v{ultima["versao"]}).')
        return False
    entraram, sairam = mudancas(ultima['texto'], texto) if ultima else (len(palavras(texto)), 0)
    if ultima:
        print(f'O Manuscrito mudou desde {ultima["data"]}: +{entraram} e −{sairam} palavras.')
        if ultima['versao'] == versao:
            print(f'Aviso: o número continua v{versao}. Se quiser, suba o número na primeira linha do texto.')
    else:
        print(f'Ainda não há versões guardadas. A primeira será a v{versao}, com {entraram} palavras.')
    if not aplicar:
        print('Simulação: nada foi guardado. Use --aplicar para guardar.')
        return True
    agora = datetime.now()
    data = agora.strftime('%Y-%m-%d %H:%M')
    pasta = cofre / PASTA_VERSOES
    pasta.mkdir(parents=True, exist_ok=True)
    nome = f'Manuscrito v{versao} · {agora:%Y-%m-%d %Hh%M}.md'
    autoria = ler_propriedade(cabecalho, 'autoria')
    selo = ler_propriedade(cabecalho, 'selo')
    propriedades = [
        'tipo: "versão do manuscrito"',
        f'versao: "{versao}"',
        f'data: "{data}"',
        f'impressao: "{atual}"',
        f'entraram: {entraram}',
        f'sairam: {sairam}',
        'versao_de: "[[Manuscrito da Matilde]]"',
        'publico: true',
    ]
    if autoria:
        propriedades.append(f'autoria: "{autoria}"')
    if selo:
        propriedades.append(f'selo: "{selo}"')
    nota = (
        '---\n' + '\n'.join(propriedades) + '\n---\n'
        f'# Manuscrito da Matilde · v{versao} · {agora:%d/%m/%Y %Hh%M}\n\n'
        '<!-- Cópia guardada por scripts/versoes_do_manuscrito.py. Não edite: '
        'mude o Manuscrito, e a próxima versão será guardada à parte. -->\n\n' + texto
    )
    (pasta / nome).write_text(nota, encoding='utf-8', newline='\n')
    print(f'Guardei {PASTA_VERSOES / nome}.')
    return True


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--cofre', required=True, type=Path, help='pasta do cofre do Obsidian')
    parser.add_argument('--aplicar', action='store_true', help='guarda a versão nova, se o texto mudou')
    parser.add_argument('--vigiar', type=float, metavar='MINUTOS', help='confere de tempos em tempos e guarda sozinho')
    args = parser.parse_args()
    if not (args.cofre / MANUSCRITO).exists():
        print(f'Não achei {args.cofre / MANUSCRITO}.')
        return 1
    if args.vigiar:
        print(f'Vigiando o Manuscrito a cada {args.vigiar:g} minuto(s). Ctrl+C para parar.')
        try:
            while True:
                conferir(args.cofre, aplicar=True)
                time.sleep(args.vigiar * 60)
        except KeyboardInterrupt:
            print('Parei de vigiar.')
        return 0
    conferir(args.cofre, args.aplicar)
    return 0


if __name__ == '__main__':
    sys.exit(main())
