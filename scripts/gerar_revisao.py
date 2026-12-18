"""Leva o status de revisão das notas do Obsidian para a versão dev do site.

Uso (na pasta do repositório):
    python scripts/gerar_revisao.py --cofre "C:/Users/Home/Desktop/obsidian cofre"            # simulação
    python scripts/gerar_revisao.py --cofre "..." --aplicar   # grava dev/revisao.json
    python scripts/gerar_revisao.py --cofre "..." --vigiar    # grava e fica de olho nas notas

Para que serve
--------------
Na versão dev do site (Live Server no computador, ou o endereço de teste da
Cloudflare), cada conteúdo ganha no topo uma faixa com o status de revisão e um
link que abre a nota certa no Obsidian. A versão publicada (branch main) não
mostra nada disso: veja `scripts/montar_publicacao.py`.

O status vem de duas propriedades de cada nota:
    revisao:      "não visto", "em revisão" ou "revisado"
    revisado_em:  a data da revisão (por exemplo 2026-12-18)
Uma nota sem `revisao` conta como "não visto".

Que notas entram
----------------
- Lugares (`Sítio da Gabriela/Locais do Sítio`) com `ancora`: a faixa vai no
  lugar com esse id, no index.html. Vale para lugares internos e para os que
  não estão no mapa.
- Espécies com `nome_cientifico`: a faixa vai na janela da ficha.
- Biomas (Caatinga, Cerrado, Mata Atlântica): a faixa vai no Guia, junto da
  descrição do bioma escolhido.
- Biblioteca da Matilde: o Manuscrito, as notas do Livro 1, os índices e as
  fichas dos manifestos, nos mesmos endereços que `scripts/gerar_biblioteca.py`
  usa. O Vocabulário digital fica de fora.

O que vai para o repositório
----------------------------
Só o nome de cada nota, o caminho dela no cofre, o status e a data. Nenhum
texto das notas sai do Obsidian. O arquivo `dev/revisao.json` nunca vai para a
versão publicada.

Com --vigiar, o script olha as notas a cada 2 segundos e regrava o arquivo
quando alguma muda. Com o Live Server aberto, a página recarrega sozinha.
Para parar, aperte Ctrl+C.

Usa só a biblioteca padrão do Python: nada para instalar.
"""
import argparse
import json
import sys
import time
from datetime import datetime
from pathlib import Path

import gerar_biblioteca as biblioteca

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'dev' / 'revisao.json'
LOCAIS = Path('Sítio da Gabriela') / 'Locais do Sítio'
ESPECIES = Path('Sítio da Gabriela') / 'Espécies'
BIOMAS = {'Caatinga': 'caatinga', 'Cerrado': 'cerrado', 'Mata Atlântica': 'mata'}
STATUS = ('não visto', 'em revisão', 'revisado')


def status_da_nota(props):
    """Lê `revisao` e `revisado_em`, aceitando maiúsculas e espaços a mais."""
    revisao = str(props.get('revisao') or '').strip().lower() or 'não visto'
    if revisao not in STATUS:
        revisao = 'não visto'
    data = str(props.get('revisado_em') or '').strip()[:10] or None
    return revisao, data


def item(cofre, nota, props, pagina, alvo, nome=None):
    """Um conteúdo do site e a nota que ele mostra."""
    revisao, data = status_da_nota(props)
    return {
        'pagina': pagina,
        'alvo': alvo,
        'nome': nome or nota.stem,
        'revisao': revisao,
        'revisado_em': data,
        'nota': nota.relative_to(cofre).with_suffix('').as_posix(),
    }


# Junta os conteúdos de cada tipo; uma função por tipo para ficar fácil de ler.
def lugares(cofre):
    for nota in sorted((cofre / LOCAIS).rglob('*.md')):
        props, _ = biblioteca.ler_nota(nota)
        # `no_site: não` marca um lugar que saiu do site (a nota fica só como registro).
        if props.get('ancora') and str(props.get('no_site', '')).lower() != 'não':
            yield item(cofre, nota, props, 'index.html', '#' + props['ancora'])


def especies(cofre):
    for nota in sorted((cofre / ESPECIES).glob('*.md')):
        props, _ = biblioteca.ler_nota(nota)
        if props.get('nome_cientifico'):
            yield item(cofre, nota, props, 'index.html', 'especie:' + props['nome_cientifico'])


def biomas(cofre):
    for nome, codigo in BIOMAS.items():
        nota = cofre / 'Sítio da Gabriela' / 'Biomas' / f'{nome}.md'
        if nota.exists():
            props, _ = biblioteca.ler_nota(nota)
            yield item(cofre, nota, props, 'index.html', 'bioma:' + codigo)


def livros(cofre):
    """Biblioteca da Matilde: usa os endereços do próprio gerador da biblioteca."""
    col = biblioteca.Colecao(cofre)
    for rel, destino in sorted(col.destinos.items()):
        if destino.startswith(('vocabulario/', 'manuscrito/')):
            continue
        pagina, _, ancora = destino.partition('#')
        nota = cofre / rel
        props, corpo = biblioteca.ler_nota(nota)
        # O nome que aparece na página é o título (# …) da nota, não o nome do arquivo ("002-…").
        nome = biblioteca.titulo_da_ficha(nota, corpo)
        yield item(cofre, nota, props, 'biblioteca-da-matilde/' + pagina, '#' + ancora if ancora else 'main', nome)


def montar(cofre):
    itens = [*lugares(cofre), *especies(cofre), *biomas(cofre), *livros(cofre)]
    return {'cofre': cofre.name, 'itens': itens}


def gravar(dados):
    """Grava dev/revisao.json. Devolve True se o conteúdo mudou."""
    texto = json.dumps(dados, ensure_ascii=False, indent=1) + '\n'
    if SAIDA.exists() and SAIDA.read_text(encoding='utf-8') == texto:
        return False
    SAIDA.parent.mkdir(exist_ok=True)
    SAIDA.write_text(texto, encoding='utf-8')
    return True


def resumo(dados):
    contagem = {s: 0 for s in STATUS}
    for i in dados['itens']:
        contagem[i['revisao']] += 1
    return ' · '.join(f'{s}: {n}' for s, n in contagem.items()) + f' ({len(dados["itens"])} conteúdos)'


def assinatura(cofre):
    """Data da última mudança de cada nota que interessa (para o modo --vigiar)."""
    pastas = [cofre / LOCAIS, cofre / ESPECIES, cofre / 'Sítio da Gabriela' / 'Biomas', cofre / biblioteca.MANIFESTOS]
    return {str(n): n.stat().st_mtime for p in pastas for n in p.rglob('*.md')}


def principal():
    leitor = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    leitor.add_argument('--cofre', required=True, type=Path, help='pasta do cofre do Obsidian')
    leitor.add_argument('--aplicar', action='store_true', help='grava dev/revisao.json')
    leitor.add_argument('--vigiar', action='store_true', help='grava e regrava quando uma nota muda')
    args = leitor.parse_args()
    cofre = args.cofre.resolve()
    if not (cofre / LOCAIS).exists():
        print(f'Não achei {cofre / LOCAIS}.')
        return 1
    dados = montar(cofre)
    print(resumo(dados))
    if not (args.aplicar or args.vigiar):
        print('Simulação: nada foi escrito. Use --aplicar para gravar.')
        return 0
    print('Gravei dev/revisao.json.' if gravar(dados) else 'dev/revisao.json já estava em dia.')
    if not args.vigiar:
        return 0
    print('De olho nas notas. Aperte Ctrl+C para parar.')
    antes = assinatura(cofre)
    try:
        while True:
            time.sleep(2)
            agora = assinatura(cofre)
            if agora != antes:
                antes = agora
                dados = montar(cofre)
                if gravar(dados):
                    print(f'{datetime.now():%H:%M:%S} atualizado · {resumo(dados)}')
    except KeyboardInterrupt:
        print('Parei de olhar as notas.')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
