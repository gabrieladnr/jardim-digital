"""
Espelho do site no Obsidian
===========================

Escreve, numa pasta do cofre do Obsidian (por padrão `Sítio Tapiti`), uma nota para cada
endereço do site, com o texto que o site mostra hoje. Serve para revisar o conteúdo pelo
Obsidian: o site continua sendo a fonte, e a pasta é o espelho dele.

    python scripts/espelhar_site.py --cofre "C:/Users/Home/Desktop/obsidian cofre"             # simulação
    python scripts/espelhar_site.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --aplicar   # grava

Os endereços seguem a decisão de 22/12/2026 (issue #244): curtos, com os lugares de dentro
abaixo do lugar que os contém, e uma página para cada espécie (issue #245):

    Sítio Tapiti/Início.md                       →  /
    Sítio Tapiti/pomar-de-pixels.md              →  /pomar-de-pixels/
    Sítio Tapiti/estufa/orquidario.md            →  /estufa/orquidario/
    Sítio Tapiti/especies/pequizeiro.md          →  /especies/pequizeiro/
    Sítio Tapiti/Endereços.md                    →  a lista de todos os endereços

Cada lugar é uma `<section class="card" id="…">` do index.html, e cada lugar de dentro, um
`<div class="subplace" id="…">`. As espécies vêm de scripts/exportar_especies.mjs (dados do
site) e dos cartões das aves do Poleiro.

O que o script nunca apaga ao reescrever uma nota:
- as propriedades que são da Gabriela (`revisao`, `revisado_em`);
- a seção `## Correções`, onde ela escreve o que quer mudar no site.
O resto da nota é reescrito a cada vez: não edite o texto espelhado, escreva nas Correções.
Notas que não correspondem mais a nenhum endereço não são apagadas: o script só avisa.
"""

import argparse
import html
import json
import re
import subprocess
import sys
import unicodedata
from datetime import date
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PASTA = 'Sítio Tapiti'
PROPRIAS = ('revisao', 'revisado_em')  # propriedades da Gabriela: nunca mudam
CORRECOES = '## Correções'
VAZIOS = {'area', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
# Seções que não são lugares (a lista de resultados da busca, montada na hora).
FORA_DO_ESPELHO = {'search-results'}
# Partes montadas pelo JavaScript: no espelho viram um aviso, porque o texto delas não está no HTML.
MONTADAS = {
    'data-fichario': 'cartões das espécies do bioma escolhido',
    'id=caderno-catalogo': 'catálogo do Caderno de achados',
    'canvas': 'o jogo',
    'cena': 'desenho da cena',
}


# ----------------------------------------------------------------------- leitura do HTML
class No:
    """Um elemento do HTML (ou um pedaço de texto, quando `tag` é None)."""

    def __init__(self, tag, attrs=None, pai=None, texto=''):
        self.tag, self.attrs, self.pai, self.texto = tag, dict(attrs or {}), pai, texto
        self.filhos = []

    def classes(self):
        return self.attrs.get('class', '').split()

    def todos(self):
        """Este nó e todos os de dentro, na ordem da página."""
        yield self
        for f in self.filhos:
            yield from f.todos()

    def texto_puro(self):
        return re.sub(r'\s+', ' ', ''.join(n.texto for n in self.todos() if n.tag is None)).strip()


class Leitor(HTMLParser):
    """Monta a árvore de `No` a partir do HTML, tolerando tags sem fechamento."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.raiz = No('raiz')
        self.atual = self.raiz

    def handle_starttag(self, tag, attrs):
        no = No(tag, attrs, self.atual)
        self.atual.filhos.append(no)
        if tag not in VAZIOS:
            self.atual = no

    def handle_endtag(self, tag):
        n = self.atual
        while n is not self.raiz and n.tag != tag:
            n = n.pai
        if n is not self.raiz:
            self.atual = n.pai

    def handle_data(self, data):
        self.atual.filhos.append(No(None, pai=self.atual, texto=data))


def ler_html(caminho):
    leitor = Leitor()
    leitor.feed(caminho.read_text(encoding='utf-8'))
    return leitor.raiz


# ------------------------------------------------------------------------- endereços
def eh_pagina(no):
    return no.tag and no.attrs.get('id') and no.attrs['id'] not in FORA_DO_ESPELHO and (
        (no.tag == 'section' and 'card' in no.classes()) or 'subplace' in no.classes()
    )


def paginas(raiz):
    """Lista (endereço, nó, endereço do pai) de cada lugar, na ordem do HTML."""
    saida = []

    def andar(no, pai):
        for f in no.filhos:
            if eh_pagina(f):
                endereco = (pai + '/' if pai else '') + f.attrs['id']
                saida.append((endereco, f, pai))
                andar(f, endereco)
            else:
                andar(f, pai)

    andar(raiz, '')
    return saida


def lesma(texto):
    """'Pau-d’arco roxo' → 'pau-darco-roxo' (o pedaço do endereço)."""
    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


# ------------------------------------------------------------- HTML do lugar → Markdown
class Conversor:
    """Converte o HTML de um lugar em Markdown do Obsidian, com links para as outras notas."""

    def __init__(self, nota_do_id):
        self.nota_do_id = nota_do_id  # id do HTML → caminho da nota (sem .md)

    def link(self, no, texto):
        href = no.attrs.get('href', '')
        if href.startswith('#'):
            alvo = self.nota_do_id.get(href[1:])
            return f'[[{alvo}|{texto}]]' if alvo else texto
        if href.startswith(('http://', 'https://', 'mailto:')):
            return f'[{texto}]({href})'
        return texto

    def inline(self, no):
        if no.tag is None:
            return re.sub(r'\s+', ' ', no.texto)
        # Botão no meio de uma frase (como os nomes dos cogumelos da toca, que abrem a ficha)
        # é texto do site: entra como texto. Botões soltos (controles) ficam de fora em blocos().
        if no.tag == 'button' and 'data-so-dev' not in no.attrs and no.attrs.get('aria-hidden') != 'true':
            return no.texto_puro()
        if self.pular(no):
            return ''
        # Dois elementos seguidos sem espaço entre eles (como <strong>Nome</strong><span>texto</span>
        # ou vários links lado a lado) ganham um espaço, para as palavras não grudarem.
        partes = []
        for f in no.filhos:
            t = self.inline(f)
            if partes and f.tag is not None and t and not t[0].isspace() and not partes[-1][-1:].isspace():
                partes.append(' ')
            if t:
                partes.append(t)
        dentro = ''.join(partes)
        if no.tag == 'a':
            return self.link(no, dentro.strip())
        if no.tag in ('strong', 'b') and dentro.strip():
            return f'**{dentro.strip()}**'
        if no.tag in ('em', 'i') and dentro.strip():
            return f'*{dentro.strip()}*'
        if no.tag == 'br':
            return '\n'
        return dentro

    def pular(self, no):
        return (
            no.tag in ('script', 'style', 'svg', 'template', 'audio', 'source', 'button', 'input', 'select')
            or 'data-so-dev' in no.attrs
            or no.attrs.get('aria-hidden') == 'true'
        )

    def montada(self, no):
        if 'data-fichario' in no.attrs:
            return MONTADAS['data-fichario']
        if no.attrs.get('id') == 'caderno-catalogo':
            return MONTADAS['id=caderno-catalogo']
        if no.tag == 'canvas':
            return MONTADAS['canvas']
        if 'cena' in no.classes():
            return MONTADAS['cena']
        return None

    def blocos(self, no, nivel_titulo, subpaginas):
        """Devolve a lista de blocos de Markdown do nó (parágrafos, títulos, listas, tabelas)."""
        saida = []
        for f in no.filhos:
            if f.tag is None:
                t = f.texto.strip()
                if t:
                    saida.append(re.sub(r'\s+', ' ', t))
                continue
            if eh_pagina(f):
                subpaginas.append(f)
                saida.append(f'→ [[{self.nota_do_id[f.attrs["id"]]}|{titulo_de(f)}]]')
                continue
            if self.pular(f):
                continue
            aviso = self.montada(f)
            if aviso:
                saida.append(f'> [!info] Parte montada pelo site: {aviso}.')
                continue
            if f.tag in ('h1', 'h2', 'h3', 'h4', 'h5'):
                n = min(6, int(f.tag[1]) - nivel_titulo + 1)
                saida.append('#' * max(2, n) + ' ' + self.inline(f).strip())
            elif f.tag in ('p', 'small', 'figcaption', 'summary', 'dt', 'dd', 'caption', 'label'):
                t = self.inline(f).strip()
                if t:
                    saida.append(t)
            elif f.tag in ('ul', 'ol'):
                itens = []
                for i, li in enumerate(x for x in f.filhos if x.tag == 'li'):
                    t = re.sub(r'\s*\n\s*', ' ', self.inline(li)).strip()
                    if t:
                        itens.append((f'{i + 1}. ' if f.tag == 'ol' else '- ') + t)
                if itens:
                    saida.append('\n'.join(itens))
            elif f.tag == 'a':
                t = re.sub(r'\s+', ' ', self.inline(f)).strip()
                if t:
                    saida.append(t)
            elif f.tag == 'table':
                saida.append(self.tabela(f))
            elif f.tag == 'blockquote':
                saida.append('\n'.join('> ' + l for l in self.inline(f).strip().splitlines()))
            else:
                saida.extend(self.blocos(f, nivel_titulo, subpaginas))
        return [b for b in saida if b.strip()]

    def tabela(self, no):
        linhas = [n for n in no.todos() if n.tag == 'tr']
        celulas = [
            [self.inline(c).strip().replace('|', '\\|') for c in tr.filhos if c.tag in ('td', 'th')]
            for tr in linhas
        ]
        celulas = [c for c in celulas if c]
        if not celulas:
            return ''
        largura = max(len(c) for c in celulas)
        celulas = [c + [''] * (largura - len(c)) for c in celulas]
        md = ['| ' + ' | '.join(celulas[0]) + ' |', '|' + ' --- |' * largura]
        md += ['| ' + ' | '.join(c) + ' |' for c in celulas[1:]]
        return '\n'.join(md)


def titulo_de(no):
    for n in no.todos():
        if n.tag in ('h1', 'h2', 'h3', 'h4'):
            t = n.texto_puro()
            return re.sub(r'\s*(em breve|em andamento)\s*$', '', t, flags=re.I).strip()
    return no.attrs.get('id', '')


# ------------------------------------------------------------------- notas do espelho
def frontmatter(props):
    linhas = ['---']
    for k, v in props.items():
        linhas.append(f'{k}: {json.dumps(v, ensure_ascii=False)}')
    linhas.append('---')
    return '\n'.join(linhas)


def ler_existente(caminho):
    """Pega da nota antiga o que é da Gabriela: as propriedades de revisão e as Correções."""
    proprias, correcoes = {p: '' for p in PROPRIAS}, ''
    if not caminho.exists():
        return proprias, correcoes
    t = caminho.read_text(encoding='utf-8')
    m = re.match(r'---\n(.*?)\n---', t, re.S)
    if m:
        for linha in m.group(1).splitlines():
            k, _, v = linha.partition(':')
            if k.strip() in PROPRIAS:
                try:
                    proprias[k.strip()] = json.loads(v.strip() or '""')
                except json.JSONDecodeError:
                    proprias[k.strip()] = v.strip()
    i = t.find('\n' + CORRECOES)
    if i >= 0:
        correcoes = t[i + 1 + len(CORRECOES):].strip('\n')
    return proprias, correcoes


def montar_nota(caminho, props, corpo):
    proprias, correcoes = ler_existente(caminho)
    props = {**props, **proprias}
    texto = frontmatter(props) + '\n\n' + corpo.strip() + '\n\n' + CORRECOES + '\n'
    texto += (correcoes + '\n') if correcoes.strip() else '\n'
    return texto


def notas_dos_lugares(raiz, hoje):
    lista = paginas(raiz)
    nota_do_id = {no.attrs['id']: f'{PASTA}/{endereco}' for endereco, no, _ in lista}
    conv = Conversor(nota_do_id)
    saida = {}
    for endereco, no, pai in lista:
        titulo = titulo_de(no)
        nivel = next((int(n.tag[1]) for n in no.todos() if n.tag in ('h2', 'h3', 'h4')), 2)
        props = {
            'tipo': 'espelho do site',
            'endereco': f'/{endereco}/',
            'ancora': no.attrs['id'],
            'titulo': titulo,
            'aliases': [titulo],
            'parte_de': f'[[{PASTA}/{pai}]]' if pai else '',
            'canto': no.attrs.get('data-area', ''),
            'espelhado_em': hoje,
        }
        blocos = conv.blocos(no, nivel, [])
        # O primeiro título vira o título da nota (# …).
        for i, b in enumerate(blocos):
            if b.startswith('#'):
                blocos[i] = '# ' + b.lstrip('#').strip()
                break
        saida[f'{endereco}.md'] = (props, '\n\n'.join(blocos))
    return saida, nota_do_id


def aves_do_poleiro(raiz):
    aves = []
    for no in raiz.todos():
        if no.tag == 'article' and 'data-ave-bioma' in no.attrs:
            nome = next(n.texto_puro() for n in no.todos() if n.tag == 'h3')
            cientifico = next(n.texto_puro() for n in no.todos() if n.tag == 'i')
            ps = [n for n in no.filhos if n.tag == 'p']
            cur = next((p.texto_puro() for p in ps if p.texto_puro().startswith('Curiosidade')), '')
            links = [(a.texto_puro(), a.attrs['href']) for a in no.todos() if a.tag == 'a']
            bioma = {'caatinga': 'Caatinga', 'cerrado': 'Cerrado', 'mata': 'Mata Atlântica'}[no.attrs['data-ave-bioma']]
            aves.append({
                'nome': nome, 'cientifico': cientifico, 'tipos': ['ave'], 'biomas': [bioma],
                'onde': ['Poleiro'], 'curiosidades': [re.sub(r'^Curiosidade:\s*', '', cur)],
                'fontes': [{'fonte': t, 'link': h} for t, h in links], 'ameaca': '',
            })
    return aves


def notas_das_especies(raiz, hoje):
    dados = json.loads(subprocess.run(
        ['node', str(RAIZ / 'scripts' / 'exportar_especies.mjs')],
        capture_output=True, text=True, check=True, cwd=RAIZ).stdout)
    dados += aves_do_poleiro(raiz)
    saida, usados = {}, {}
    for e in sorted(dados, key=lambda x: lesma(x['nome'])):
        nome_arquivo = lesma(e['nome'])
        if nome_arquivo in usados and usados[nome_arquivo] != e['cientifico']:
            nome_arquivo += '-' + lesma(e['cientifico'])
        usados[nome_arquivo] = e['cientifico']
        props = {
            'tipo': 'espelho do site',
            'endereco': f'/especies/{nome_arquivo}/',
            'titulo': e['nome'],
            'aliases': [e['nome'], e['cientifico']],
            'nome_cientifico': e['cientifico'],
            'biomas': e['biomas'],
            'grupos': e['tipos'],
            'onde_aparece': e['onde'],
            'ameaca': e.get('ameaca', ''),
            'espelhado_em': hoje,
        }
        corpo = [f'# {e["nome"]}', f'*{e["cientifico"]}*']
        corpo.append('**Biomas:** ' + ', '.join(e['biomas']) + ' · **No Sítio:** ' + ', '.join(e['onde']))
        if e.get('ameaca'):
            corpo.append(f'**Status de ameaça:** {e["ameaca"]}')
        corpo.append('## Curiosidade')
        corpo.extend(e['curiosidades'] or ['(sem curiosidade)'])
        corpo.append('## Fontes')
        corpo.append('\n'.join(f'- [{f["fonte"]}]({f["link"]})' if f['link'] else f'- {f["fonte"]}' for f in e['fontes']) or '- (sem fonte)')
        corpo.append('## Fotos\n\n> [!info] Futuro banco de fotos reais da espécie (issue #245).')
        saida[f'especies/{nome_arquivo}.md'] = (props, '\n\n'.join(corpo))
    return saida


def nota_do_inicio(raiz, nota_do_id, hoje):
    placas = []
    for no in raiz.todos():
        if no.tag == 'a' and 'pin' in no.classes():
            alvo = nota_do_id.get(no.attrs.get('href', '#')[1:])
            descricao = no.attrs.get('aria-label', '').split('—', 1)[-1].strip()
            placas.append(f'- [[{alvo}|{no.texto_puro()}]] · {descricao}' if alvo else f'- {no.texto_puro()}')
    props = {'tipo': 'espelho do site', 'endereco': '/', 'titulo': 'Início', 'aliases': ['Início', 'Mapa'], 'espelhado_em': hoje}
    corpo = '# Início\n\nA tela inicial é o mapa do Sítio. As placas do mapa levam a:\n\n' + '\n'.join(placas)
    return {'Início.md': (props, corpo)}


def nota_dos_enderecos(notas):
    linhas = ['# Endereços do site', '', 'Uma nota para cada endereço. Gerado por `scripts/espelhar_site.py`: '
              'não edite o texto das notas; escreva o que quer mudar na seção **Correções** de cada uma.', '',
              '| Endereço | Nota |', '| --- | --- |']
    for arquivo, (props, _) in sorted(notas.items(), key=lambda x: x[1][0]['endereco']):
        linhas.append(f'| `{props["endereco"]}` | [[{PASTA}/{arquivo[:-3]}\\|{props["titulo"]}]] |')
    return '\n'.join(linhas) + '\n'


# ------------------------------------------------------------------------------ main
def gerar(cofre, hoje=None):
    """Devolve {caminho relativo na pasta: texto da nota} para o espelho inteiro."""
    hoje = hoje or date.today().isoformat()
    raiz = ler_html(RAIZ / 'index.html')
    lugares, nota_do_id = notas_dos_lugares(raiz, hoje)
    notas = {**nota_do_inicio(raiz, nota_do_id, hoje), **lugares, **notas_das_especies(raiz, hoje)}
    destino = cofre / PASTA
    textos = {arq: montar_nota(destino / arq, props, corpo) for arq, (props, corpo) in notas.items()}
    textos['Endereços.md'] = nota_dos_enderecos(notas)
    return textos


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[1])
    parser.add_argument('--cofre', required=True, type=Path, help='pasta do cofre do Obsidian')
    parser.add_argument('--aplicar', action='store_true', help='grava as notas na pasta do espelho')
    args = parser.parse_args()
    if not args.cofre.is_dir():
        sys.exit(f'Não achei o cofre em {args.cofre}.')
    destino = args.cofre / PASTA
    textos = gerar(args.cofre)
    novas = mudadas = iguais = 0
    for arq, texto in textos.items():
        caminho = destino / arq
        antes = caminho.read_text(encoding='utf-8') if caminho.exists() else None
        # A data do espelho muda todo dia; ela sozinha não conta como mudança.
        sem_data = lambda t: re.sub(r'espelhado_em: "[^"]*"', '', t or '')
        if antes is None:
            novas += 1
        elif sem_data(antes) == sem_data(texto):
            iguais += 1
            continue
        else:
            mudadas += 1
            print(f'mudou: {arq}')
        if args.aplicar:
            caminho.parent.mkdir(parents=True, exist_ok=True)
            caminho.write_text(texto, encoding='utf-8')
    sobrando = [str(p.relative_to(destino)) for p in destino.rglob('*.md')
                if str(p.relative_to(destino)).replace('\\', '/') not in textos] if destino.exists() else []
    for s in sobrando:
        print(f'aviso: {s} não corresponde mais a nenhum endereço (não apaguei)')
    print(f'\nnovas: {novas} · mudadas: {mudadas} · iguais: {iguais} · sem endereço: {len(sobrando)}')
    print('Gravado.' if args.aplicar else 'Simulação: nada foi gravado. Use --aplicar para gravar.')


if __name__ == '__main__':
    main()
