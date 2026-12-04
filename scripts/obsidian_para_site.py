"""Leva as fichas de espécies do Obsidian para o site.

Primeiro passo da ponte Obsidian → site, que depois o Astro vai fazer de forma
completa. Por enquanto vale só para as fichas de espécies.

Uso (na pasta do repositório):
    python scripts/obsidian_para_site.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
    python scripts/obsidian_para_site.py --cofre "..." --aplicar

Sem --aplicar, só mostra o que iria para o site (simulação). Com --aplicar,
reescreve js/dados/notas.js, que o site usa para montar as fichas.

O que vai para o site
---------------------
O Obsidian é privado. Por isso o script é estreito de propósito:
1. Só lê notas da pasta `Sítio da Gabriela/Espécies` com `publico: true`.
2. Só leva o título, o `nome_cientifico`, o `grupo` (animal, fungo…), os `biomas`, os itens da
   seção `## Curiosidades` e o primeiro link da seção `## Fontes e registros`.
3. Todo o resto (outras seções, links internos do Obsidian, anotações) fica no
   Obsidian. Uma seção como `## Memes e confusões` nunca sai de lá.
Na nota, a formatação simples (*itálico*, **negrito**, [[link interno|texto]],
[texto](link)) vira texto corrido, porque a ficha mostra só texto.
"""
import argparse
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'js' / 'dados' / 'notas.js'
PASTA_ESPECIES = Path('Sítio da Gabriela') / 'Espécies'


def ler_nota(caminho):
    """Separa a nota em propriedades (o bloco entre ---) e corpo."""
    texto = caminho.read_text(encoding='utf-8')
    propriedades, corpo = {}, texto
    if texto.startswith('---\n'):
        fim = texto.index('\n---', 4)
        for linha in texto[4:fim].splitlines():
            if ':' not in linha:
                continue
            chave, valor = linha.split(':', 1)
            valor = valor.strip()
            # As propriedades do Obsidian deste cofre são JSON válido: "texto", true, ["a", "b"].
            try:
                propriedades[chave.strip()] = json.loads(valor)
            except json.JSONDecodeError:
                propriedades[chave.strip()] = valor
        corpo = texto[fim + 4 :]
    return propriedades, corpo


def secao(corpo, titulo):
    """Devolve o texto de uma seção `## titulo`, até a próxima seção."""
    m = re.search(rf'^## {re.escape(titulo)}\s*$(.*?)(?=^## |\Z)', corpo, re.M | re.S)
    return m.group(1).strip() if m else ''


def texto_simples(markdown):
    """Tira a formatação do Markdown e dos links do Obsidian, deixando só o texto."""
    t = re.sub(r'\[\[[^\]|]*\|([^\]]*)\]\]', r'\1', markdown)  # [[nota|texto]] → texto
    t = re.sub(r'\[\[([^\]]*)\]\]', lambda m: m.group(1).split('/')[-1], t)  # [[pasta/nota]] → nota
    t = re.sub(r'\[([^\]]*)\]\(<?[^)>]*>?\)', r'\1', t)  # [texto](link) → texto
    t = re.sub(r'\*\*([^*]+)\*\*', r'\1', t)
    t = re.sub(r'\*([^*]+)\*', r'\1', t)
    return t.strip()


def primeira_fonte(corpo):
    """Primeiro link de `## Fontes e registros`, como (nome, endereço)."""
    m = re.search(r'\[([^\]]+)\]\(<?([^)>]+)>?\)', secao(corpo, 'Fontes e registros'))
    return (m.group(1), m.group(2)) if m else ('', '')


def montar(cofre):
    """Lê as notas públicas e devolve os dados das fichas, pelo nome científico."""
    fichas = {}
    for caminho in sorted((cofre / PASTA_ESPECIES).glob('*.md')):
        propriedades, corpo = ler_nota(caminho)
        if propriedades.get('publico') is not True:
            continue
        cientifico = propriedades.get('nome_cientifico')
        if not cientifico:
            print(f'Pulei {caminho.name}: falta nome_cientifico.')
            continue
        curiosidades = [
            texto_simples(linha[2:])
            for linha in secao(corpo, 'Curiosidades').splitlines()
            if linha.startswith('- ')
        ]
        fonte, link = primeira_fonte(corpo)
        fichas[cientifico] = {
            'nome': caminho.stem,
            'grupo': propriedades.get('grupo', ''),
            'biomas': propriedades.get('biomas', []),
            'curiosidades': curiosidades,
            'fonte': fonte,
            'link': link,
        }
    return fichas


def escrever(fichas):
    """Gera js/dados/notas.js com um cabeçalho que avisa que o arquivo é gerado."""
    cabecalho = (
        '/**\n'
        ' * Fichas de espécies que vêm do Obsidian.\n'
        ' * ARQUIVO GERADO por scripts/obsidian_para_site.py: não edite à mão.\n'
        ' * Para mudar o texto, edite a nota no Obsidian e rode o script de novo.\n'
        ' * Só entram notas com `publico: true` (veja o cabeçalho do script).\n'
        ' */\n'
    )
    corpo = json.dumps(fichas, ensure_ascii=False, indent=2)
    SAIDA.write_text(f'{cabecalho}export const notas = {corpo};\n', encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--cofre', required=True, type=Path, help='pasta do cofre do Obsidian')
    parser.add_argument('--aplicar', action='store_true', help='reescreve js/dados/notas.js')
    args = parser.parse_args()
    if not (args.cofre / PASTA_ESPECIES).is_dir():
        print(f'Não achei {PASTA_ESPECIES} dentro de {args.cofre}.')
        return 1
    fichas = montar(args.cofre)
    for cientifico, ficha in fichas.items():
        print(f"- {ficha['nome']} ({cientifico}): {len(ficha['curiosidades'])} curiosidade(s), fonte: {ficha['fonte'] or 'nenhuma'}")
    if not fichas:
        print('Nenhuma nota com publico: true.')
    if args.aplicar:
        escrever(fichas)
        print(f'Escrevi {SAIDA.relative_to(RAIZ)}.')
    else:
        print('Simulação: nada foi escrito. Use --aplicar para gravar.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
