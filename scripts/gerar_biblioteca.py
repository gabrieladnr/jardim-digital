"""Gera as páginas da Biblioteca da Matilde a partir do Obsidian.

Uso (na pasta do repositório):
    python scripts/gerar_biblioteca.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
    python scripts/gerar_biblioteca.py --cofre "..." --aplicar

Sem --aplicar, só conta o que seria gerado (simulação). Com --aplicar, apaga e
reescreve a pasta biblioteca-da-matilde/ do repositório.

Os dez livros da toca
---------------------
- Livro 0, Manuscrito da Matilde: a nota
  `Sítio da Gabriela/Locais do Sítio/Ao ar livre/Quintal da Matilde/Biblioteca da Matilde/Manuscrito da Matilde.md`.
- Livro 1, Como a coleção foi feita: as quatro notas da raiz da pasta `Manifestos`
  (a apresentação da coleção, o guia de leitura, a metodologia e a disponibilidade).
- Livros 2 a 9: um por pasta temática de `Manifestos`, com o índice do tema e as fichas.
- Cada ficha com `texto_integral: true` ganha também uma página própria em `obras/`.
- As notas do Vocabulário digital com `publico: true` ganham páginas em `vocabulario/`.
- As versões antigas do Manuscrito, guardadas por `scripts/versoes_do_manuscrito.py`,
  ganham páginas em `manuscrito/`, com o aviso de que não são a versão atual.

O que fica de fora
------------------
O Obsidian é privado, então o script só lê esses caminhos. Ele também tira:
- os links para notas que não estão no site (as que não têm página), que viram texto;
- as linhas de navegação do Obsidian (só links para outras notas);
- a seção `## Vocabulário relacionado` do Manuscrito.
Uma seção `## Nota da Matilde`, em qualquer uma dessas notas, vira uma nota na margem
da página, com a voz da Matilde. Se a seção estiver vazia, nada aparece.

O conversor de Markdown abaixo é pequeno de propósito (sem biblioteca externa). Ele
entende só o que a coleção usa: títulos, parágrafos, listas, tabelas, linhas, notas
de rodapé, links, negrito, itálico e código curto.
"""
import argparse
import html
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import unquote

import versoes_do_manuscrito as versoes

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'biblioteca-da-matilde'
DADOS_DA_LEITURA = RAIZ / 'js' / 'dados' / 'leitura-da-matilde.js'
MANIFESTOS = Path('Manifestos')
LOCAIS = Path('Sítio da Gabriela') / 'Locais do Sítio'
PASTA_VOCABULARIO = Path('Vocabulário digital')
COR_VOCABULARIO = '#6f9e55'  # verde de folha: o Vocabulário fica na estante, mas não é um dos dez livros
MANUSCRITO = LOCAIS / 'Ao ar livre' / 'Quintal da Matilde' / 'Biblioteca da Matilde' / 'Manuscrito da Matilde.md'

# Cor da lombada de cada livro (a mesma de assets/cenas/toca.svg). A página usa
# a cor numa faixa no topo, como uma fita marcadora.
CORES = {
    0: '#894f59', 1: '#c0453a', 2: '#4f8fa8', 3: '#e8c289', 4: '#6f9e55',
    5: '#8a4466', 6: '#d0694f', 7: '#9a8a3c', 8: '#5a7d8a', 9: '#b5835a',
}
LIVRO_0 = 'livro-0-manuscrito-da-matilde.html'
LIVRO_1 = 'livro-1-como-a-colecao-foi-feita.html'
SECOES_LIVRO_1 = [
    # (nota na raiz de Manifestos, id da seção na página, título da seção)
    ('Manifestos e declarações.md', 'colecao', 'A coleção'),
    ('Guia de leitura dos manifestos.md', 'guia-de-leitura', 'Guia de leitura'),
    ('Metodologia da coleção.md', 'metodologia', 'Metodologia da coleção'),
    ('Disponibilidade das edições.md', 'disponibilidade', 'Disponibilidade das edições'),
]


# ---------------------------------------------------------------------------
# Leitura das notas
# ---------------------------------------------------------------------------

def ler_nota(caminho):
    """Separa a nota em propriedades (o bloco entre ---) e corpo."""
    texto = caminho.read_text(encoding='utf-8').replace('\r\n', '\n')
    propriedades, corpo = {}, texto
    if texto.startswith('---\n'):
        fim = texto.index('\n---', 4)
        for linha in texto[4:fim].splitlines():
            if ':' in linha and not linha.startswith(' '):
                chave, valor = linha.split(':', 1)
                try:
                    propriedades[chave.strip()] = json.loads(valor.strip())
                except json.JSONDecodeError:
                    propriedades[chave.strip()] = valor.strip()
        corpo = texto[fim + 4 :]
    return propriedades, corpo


def separar_secao(corpo, titulo):
    """Tira a seção `## titulo` do corpo e devolve (corpo sem ela, texto da seção)."""
    m = re.search(rf'^## {re.escape(titulo)}\s*\n(.*?)(?=^## |\Z)', corpo, re.M | re.S)
    if not m:
        return corpo, ''
    return corpo[: m.start()] + corpo[m.end() :], m.group(1).strip()


def sem_titulo_principal(corpo):
    """Tira o `# Título` da nota: a página monta o próprio <h1>."""
    return re.sub(r'^# .*\n', '', corpo.lstrip('\n'), count=1)


def sem_linhas_de_navegacao(corpo):
    """Tira as linhas feitas só de links para outras notas (a navegação do Obsidian)."""
    link_nota = r'\[[^\]]*\]\([^)]*\.md\)'
    padrao = re.compile(rf'^\s*{link_nota}(\s*·\s*{link_nota})*\s*$')
    return '\n'.join(l for l in corpo.split('\n') if not padrao.match(l))


def rebaixar_titulos(corpo, minimo):
    """Ajusta os níveis dos títulos para que o menor nível vire `minimo` (h2, h3…)."""
    niveis = [len(m.group(1)) for m in re.finditer(r'^(#{1,6}) ', corpo, re.M)]
    if not niveis:
        return corpo
    delta = minimo - min(niveis)
    return re.sub(r'^(#{1,6}) ', lambda m: '#' * min(6, len(m.group(1)) + delta) + ' ', corpo, flags=re.M)


# ---------------------------------------------------------------------------
# Conversor de Markdown (o mínimo que a coleção usa)
# ---------------------------------------------------------------------------

def criar_id(texto):
    """Transforma um título em id de âncora: 'Política e liberdade' → 'politica-e-liberdade'."""
    import unicodedata

    t = unicodedata.normalize('NFKD', texto).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-') or 'secao'


class Conversor:
    """Converte o Markdown de uma nota em HTML, resolvendo os links com `resolver`.

    `resolver(alvo, eh_wiki)` recebe o destino de um link e devolve o endereço no site,
    ou None quando o link deve virar só texto.
    """

    def __init__(self, resolver):
        self.resolver = resolver
        self.notas_rodape = []

    # -- trechos dentro de uma linha --------------------------------------
    def inline(self, texto):
        guardados = []

        def guardar(fragmento):
            guardados.append(fragmento)
            return f'\x00{len(guardados) - 1}\x00'

        t = html.escape(texto, quote=True)
        t = re.sub(r'`([^`]+)`', lambda m: guardar(f'<code>{m.group(1)}</code>'), t)

        # [texto](endereço) e [texto](<endereço com espaço>); o texto pode ter [colchetes] dentro.
        def link_md(m):
            rotulo, alvo = m.group(1), (m.group(2) or m.group(3)).strip()
            destino = self.resolver(html.unescape(alvo), False)
            rotulo_html = self.inline_simples(rotulo)
            if destino is None:
                return guardar(rotulo_html)
            return guardar(f'<a href="{html.escape(destino, quote=True)}">{rotulo_html}</a>')

        t = re.sub(
            r'\[((?:[^\[\]]|\[[^\[\]]*\])*)\]\((?:&lt;(.+?)&gt;|([^)\s]+))\)', link_md, t
        )

        # [[nota]] e [[nota|texto]] do Obsidian.
        def link_wiki(m):
            alvo, rotulo = m.group(1), m.group(3) or m.group(1).split('/')[-1]
            destino = self.resolver(html.unescape(alvo), True)
            if destino is None:
                return guardar(rotulo)
            return guardar(f'<a href="{html.escape(destino, quote=True)}">{rotulo}</a>')

        t = re.sub(r'\[\[([^\]|]+)(\|([^\]]+))?\]\]', link_wiki, t)

        # <https://…> (endereço solto entre sinais de menor e maior).
        t = re.sub(
            r'&lt;(https?://[^\s&]+(?:&amp;[^\s&]+)*)&gt;',
            lambda m: guardar(f'<a href="{m.group(1)}">{m.group(1)}</a>'),
            t,
        )

        # Chamada de nota de rodapé: [^1].
        def chamada(m):
            n = m.group(1)
            return guardar(f'<sup id="ref-{n}"><a href="#nota-{n}">{n}</a></sup>')

        t = re.sub(r'\[\^([^\]]+)\]', chamada, t)
        t = self.inline_simples(t, ja_escapado=True)
        return re.sub(r'\x00(\d+)\x00', lambda m: guardados[int(m.group(1))], t)

    @staticmethod
    def inline_simples(texto, ja_escapado=False):
        """Negrito e itálico (sem links)."""
        t = texto if ja_escapado else html.escape(texto, quote=True)
        t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
        t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', t)
        t = re.sub(r'(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])', r'<em>\1</em>', t)
        return t

    # -- blocos -------------------------------------------------------------
    def converter(self, markdown):
        linhas = markdown.replace('\r\n', '\n').split('\n')
        partes, i = [], 0
        while i < len(linhas):
            linha = linhas[i]
            if not linha.strip():
                i += 1
                continue
            # Nota de rodapé: [^1]: texto
            m = re.match(r'^\[\^([^\]]+)\]:\s*(.*)', linha)
            if m:
                self.notas_rodape.append((m.group(1), self.inline(m.group(2))))
                i += 1
                continue
            m = re.match(r'^(#{1,6})\s+(.*?)\s*#*\s*$', linha)
            if m:
                nivel, titulo = len(m.group(1)), m.group(2)
                partes.append(f'<h{nivel} id="{criar_id(titulo)}">{self.inline(titulo)}</h{nivel}>')
                i += 1
                continue
            if re.match(r'^\s*(-{3,}|\*{3,}|_{3,})\s*$', linha):
                partes.append('<hr>')
                i += 1
                continue
            if linha.lstrip().startswith('|') and i + 1 < len(linhas) and re.match(r'^\s*\|?\s*:?-{3,}', linhas[i + 1]):
                i = self.tabela(linhas, i, partes)
                continue
            if re.match(r'^\s*([-*+]|\d+[.)])\s', linha) or re.match(r'^\s*[-*+]\s*$', linha):
                i = self.lista(linhas, i, partes)
                continue
            # Parágrafo: linhas seguidas, com quebra de linha mantida (como o Obsidian mostra).
            bloco = []
            while i < len(linhas) and linhas[i].strip() and not self.inicia_bloco(linhas, i):
                bloco.append(self.recuo(linhas[i]))
                i += 1
            partes.append('<p>' + '<br>\n'.join(bloco) + '</p>')
        return '\n'.join(partes)

    def recuo(self, linha):
        """Mantém o recuo de linhas que começam com tabulação (como nos versos do Manuscrito)."""
        tabs = len(linha) - len(linha.lstrip('\t'))
        return '&emsp;' * (tabs * 2) + self.inline(linha.strip())

    @staticmethod
    def inicia_bloco(linhas, i):
        linha = linhas[i]
        return bool(
            re.match(r'^(#{1,6})\s', linha)
            or re.match(r'^\s*(-{3,}|\*{3,}|_{3,})\s*$', linha)
            or re.match(r'^\s*([-*+]|\d+[.)])\s', linha)
            or re.match(r'^\[\^[^\]]+\]:', linha)
            or (linha.lstrip().startswith('|') and i + 1 < len(linhas) and re.match(r'^\s*\|?\s*:?-{3,}', linhas[i + 1]))
        )

    def tabela(self, linhas, i, partes):
        def celulas(l):
            return [c.strip() for c in l.strip().strip('|').split('|')]

        cabeca = celulas(linhas[i])
        i += 2
        corpo = []
        while i < len(linhas) and linhas[i].lstrip().startswith('|'):
            corpo.append(celulas(linhas[i]))
            i += 1
        th = ''.join(f'<th scope="col">{self.inline(c)}</th>' for c in cabeca)
        trs = ''.join('<tr>' + ''.join(f'<td>{self.inline(c)}</td>' for c in linha) + '</tr>' for linha in corpo)
        partes.append(f'<div class="tabela"><table><thead><tr>{th}</tr></thead><tbody>{trs}</tbody></table></div>')
        return i

    def lista(self, linhas, i, partes):
        """Listas com subníveis (pelo recuo); linhas recuadas sem marcador continuam o item."""
        html_lista, pilha = [], []  # pilha de (recuo, tag)
        while i < len(linhas):
            linha = linhas[i]
            m = re.match(r'^(\s*)([-*+]|\d+[.)])(?:\s+(.*)|\s*$)', linha)
            if not m:
                if linha.strip() and linha.startswith((' ', '\t')) and html_lista:
                    html_lista[-1] += '<br>' + self.inline(linha.strip())
                    i += 1
                    continue
                break
            recuo = len(m.group(1).replace('\t', '    '))
            tag = 'ol' if m.group(2)[0].isdigit() else 'ul'
            texto = (m.group(3) or '').strip()
            while pilha and recuo < pilha[-1][0]:
                html_lista.append(f'</li></{pilha.pop()[1]}>')
            if not pilha or recuo > pilha[-1][0]:
                html_lista.append(f'<{tag}>')
                pilha.append((recuo, tag))
            else:
                html_lista.append('</li>')
            html_lista.append('<li>' + self.inline(texto) if texto else '<li>')
            i += 1
        while pilha:
            html_lista.append(f'</li></{pilha.pop()[1]}>')
        partes.append(''.join(html_lista).replace('<li></li>', ''))
        return i

    def rodape(self):
        """Lista das notas de rodapé da página (se houver)."""
        if not self.notas_rodape:
            return ''
        itens = ''.join(
            f'<li id="nota-{n}">{t} <a href="#ref-{n}" aria-label="Voltar ao texto">↩</a></li>'
            for n, t in self.notas_rodape
        )
        self.notas_rodape = []
        return f'<section class="notas-rodape" aria-label="Notas"><ol>{itens}</ol></section>'


# ---------------------------------------------------------------------------
# Coleção: livros, fichas e destinos dos links
# ---------------------------------------------------------------------------

# Pastas do cofre que não respondem pelos [[links]]: a lixeira e o espelho (scripts/espelhar_site.py).
FORA_DOS_LINKS = ('_to_delete', 'Sítio Tapiti')


class Colecao:
    def __init__(self, cofre):
        self.cofre = cofre
        self.livros = []  # (número, título, arquivo)
        self.temas = []  # (número, pasta, título, índice, [fichas])
        self.destinos = {}  # caminho de nota (relativo ao cofre) → endereço relativo a biblioteca-da-matilde/
        self.ancoras = {}  # nome de nota do Sítio → âncora no index.html
        self.por_nome = {}  # nome da nota → caminho (para os [[links]])

        self.livros.append((0, 'Manuscrito da Matilde', LIVRO_0))
        self.livros.append((1, 'Como a coleção foi feita', LIVRO_1))
        self.destinos[str(MANUSCRITO)] = LIVRO_0
        for nome, ident, _ in SECOES_LIVRO_1:
            self.destinos[str(MANIFESTOS / nome)] = f'{LIVRO_1}#{ident}'
        pastas = sorted(p for p in (cofre / MANIFESTOS).iterdir() if p.is_dir())
        for n, pasta in enumerate(pastas, start=2):
            indice = next(pasta.glob('Índice - *.md'))
            titulo = indice.stem.removeprefix('Índice - ')
            sem_numero = re.sub(r'^\d+-', '', pasta.name)
            arquivo = f'livro-{n}-{sem_numero}.html'
            fichas = []
            for ficha in sorted(pasta.glob('[0-9]*.md')):
                props, corpo = ler_nota(ficha)
                integral = props.get('texto_integral') is True
                fichas.append((ficha, props, corpo, integral))
                rel = str(ficha.relative_to(cofre))
                self.destinos[rel] = f'obras/{ficha.stem}.html' if integral else f'{arquivo}#{ficha.stem}'
            self.livros.append((n, titulo, arquivo))
            self.temas.append((n, pasta, titulo, indice, fichas))
            self.destinos[str(indice.relative_to(cofre))] = arquivo
        for nota in (cofre / LOCAIS).rglob('*.md'):
            props, _ = ler_nota(nota)
            if props.get('ancora'):
                self.ancoras[nota.stem] = props['ancora']
        # Vocabulário digital: cada termo com `publico: true` ganha uma página em vocabulario/.
        self.vocabulario = []  # (nota, propriedades, corpo, arquivo)
        for nota in sorted((cofre / PASTA_VOCABULARIO).glob('*.md')):
            props, corpo = ler_nota(nota)
            if props.get('publico') is not True:
                continue
            arquivo = 'vocabulario/index.html' if nota.stem == 'Índice' else f'vocabulario/{criar_id(nota.stem)}.html'
            self.destinos[str(nota.relative_to(cofre))] = arquivo
            self.vocabulario.append((nota, props, corpo, arquivo))
        # Versões guardadas do Manuscrito (scripts/versoes_do_manuscrito.py). As que têm
        # texto diferente do atual são "versões antigas" e ganham página em manuscrito/.
        _, _, impressao_atual = versoes.estado_atual(cofre)
        guardadas = versoes.versoes_guardadas(cofre)
        self.versao_atual = next((v for v in reversed(guardadas) if v['impressao'] == impressao_atual), None)
        self.versoes_antigas = []
        for n, v in enumerate(guardadas):
            v['primeira'] = n == 0
            if v['impressao'] == impressao_atual:
                continue
            v['pagina'] = f'manuscrito/versao-{criar_id(v["versao"])}-{criar_id(v["data"])}.html'
            self.destinos[str(v['arquivo'].relative_to(cofre))] = v['pagina']
            self.versoes_antigas.append(v)
        if self.versao_atual is None:
            print(
                'Aviso: o Manuscrito mudou e a versão nova ainda não foi guardada. '
                'Rode scripts/versoes_do_manuscrito.py --aplicar antes de gerar.'
            )
        # Nome repetido: vale o termo do Vocabulário. Os lugares são citados com o caminho inteiro.
        do_vocabulario = cofre / PASTA_VOCABULARIO
        for nota in sorted(cofre.rglob('*.md'), key=lambda n: (do_vocabulario not in n.parents, n)):
            rel = nota.relative_to(cofre)
            # Cópias (.copias), a lixeira e o espelho do site têm notas com o mesmo nome das de verdade.
            if not any(parte.startswith('.') or parte in FORA_DOS_LINKS for parte in rel.parts):
                self.por_nome.setdefault(nota.stem, rel)

    def resolver_para(self, nota_atual, nivel):
        """Cria a função que resolve links de uma nota, para uma página a `nivel` pastas de biblioteca-da-matilde/."""
        prefixo_livros = '../' * nivel
        prefixo_site = '../' * (nivel + 1)

        def resolver(alvo, eh_wiki):
            if not eh_wiki and re.match(r'^(https?:|mailto:)', alvo):
                return alvo
            alvo, _, fragmento = alvo.partition('#')
            if eh_wiki:
                caminho = self.por_nome.get(Path(alvo).stem) if '/' not in alvo else Path(alvo + '.md')
            else:
                caminho = (nota_atual.parent / unquote(alvo)).resolve()
                try:
                    caminho = caminho.relative_to(self.cofre.resolve())
                except ValueError:
                    return None
            if caminho is None:
                return None
            destino = self.destinos.get(str(caminho))
            if destino:
                return prefixo_livros + destino
            if Path(caminho).stem in self.ancoras:
                return f'{prefixo_site}index.html#{self.ancoras[Path(caminho).stem]}'
            return None  # nota privada: o link vira texto

        return resolver


# ---------------------------------------------------------------------------
# Páginas
# ---------------------------------------------------------------------------

TEMA = """<script>
(function(){
 var r=document.documentElement,pref='system',bioma='mata';
 try{pref=localStorage.getItem('sitio-modo')||'system';bioma=localStorage.getItem('sitio-bioma')||'mata'}catch(e){}
 if(pref!=='day'&&pref!=='night')pref='system';
 if(['caatinga','cerrado','mata'].indexOf(bioma)<0)bioma='mata';
 var escuro=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;
 r.dataset.modePref=pref;
 r.dataset.mode=pref==='system'?(escuro?'night':'day'):pref;
 r.dataset.biome=bioma;
})();
</script>"""

# A Matilde em miniatura (pixel art provisória), para o rodapé e as notas na margem.
MATILDE = (
    '<svg class="matilde-mini" viewBox="0 0 20 22" aria-hidden="true" focusable="false" shape-rendering="crispEdges">'
    '<rect x="6" y="0" width="2" height="6" fill="#ad906b"/><rect x="11" y="0" width="2" height="6" fill="#ad906b"/>'
    '<rect x="6" y="1" width="1" height="4" fill="#c98f78"/><rect x="11" y="1" width="1" height="4" fill="#c98f78"/>'
    '<rect x="4" y="5" width="11" height="8" fill="#ad906b"/><rect x="6" y="8" width="1" height="1" fill="#2f2823"/>'
    '<rect x="12" y="8" width="1" height="1" fill="#2f2823"/><rect x="9" y="10" width="1" height="1" fill="#c48d8a"/>'
    '<rect x="3" y="13" width="13" height="8" fill="#987653"/><rect x="7" y="14" width="10" height="6" fill="#894f59"/>'
    '<rect x="8" y="15" width="4" height="4" fill="#eed6a5"/><rect x="12" y="15" width="4" height="4" fill="#f3e2b8"/>'
    '</svg>'
)


# Selos de procedência: dizem quem escreveu cada texto (propriedade `selo` da nota no
# Obsidian). Nomes e explicações vêm da aba "Legenda dos selos" do inventário.
SELOS = {
    'Do meu caderno': 'Escrito pela Gabriela no Obsidian, sem IA.',
    'Da minha horta': 'Escrito pela Gabriela, sem IA.',
    'Enxerto': 'Escrito pela Gabriela junto com uma IA.',
    'Feito com IA': 'Gerado por IA (ChatGPT, Claude ou Codex).',
    'De outras hortas': 'Texto de outras pessoas, com crédito e licença.',
}

# Caderninho em pixel art que acompanha o selo (decorativo: o texto já diz tudo).
CADERNO = (
    '<svg class="selo-icone" viewBox="0 0 12 14" width="18" height="21" aria-hidden="true" focusable="false">'
    '<rect x="2" y="0" width="10" height="14" fill="currentColor"/>'
    '<rect x="4" y="2" width="6" height="1" style="fill: var(--papel)"/><rect x="4" y="5" width="6" height="1" style="fill: var(--papel)"/>'
    '<rect x="4" y="8" width="4" height="1" style="fill: var(--papel)"/>'
    '<rect x="0" y="2" width="3" height="1" fill="currentColor"/><rect x="0" y="6" width="3" height="1" fill="currentColor"/>'
    '<rect x="0" y="10" width="3" height="1" fill="currentColor"/>'
    '</svg>'
)


def selo_html(props, caminho):
    """Selo de procedência logo abaixo do título, lido da propriedade `selo` da nota."""
    selo = props.get('selo')
    if not selo:
        return ''
    if selo not in SELOS:
        print(f'Aviso: selo desconhecido "{selo}" em {caminho.name}; ficou de fora.')
        return ''
    return (
        f'<p class="selo">{CADERNO}<span><strong class="selo-nome">{html.escape(selo)}</strong> '
        f'<span class="selo-explica">{html.escape(SELOS[selo])}</span></span></p>'
    )


def nota_da_matilde(texto, conversor, props=None):
    """Nota na margem, com a voz da Matilde (vem da seção `## Nota da Matilde`).

    Comentários <!-- … --> da nota (como a instrução deixada no Obsidian) não vão para o site.
    A propriedade `selo_nota_matilde` diz quem escreveu a nota (por exemplo, um rascunho
    "Feito com IA"), e o selo aparece ao lado de "Nota da Matilde".
    """
    texto = re.sub(r'<!--.*?-->', '', texto, flags=re.S)
    if not texto.strip():
        return ''
    selo = (props or {}).get('selo_nota_matilde')
    etiqueta = ''
    if selo in SELOS:
        etiqueta = f' <span class="selo-mini" title="{html.escape(SELOS[selo], quote=True)}">{html.escape(selo)}</span>'
    elif selo:
        print(f'Aviso: selo_nota_matilde desconhecido "{selo}"; ficou de fora.')
    return (
        '<aside class="nota-matilde" aria-label="Nota da Matilde">'
        f'{MATILDE}<div><p class="nota-matilde-quem">Nota da Matilde{etiqueta}</p>'
        f'{conversor.converter(texto)}</div></aside>'
    )


# Leitura da Matilde: propriedades `leitura` ("na fila", "lendo" ou "lido"), `progresso`
# (0 a 100) e `lido_em` (data) de cada ficha. Quem marca é a Gabriela, no Obsidian
# (painel "Estante da Matilde"). "Na fila" não aparece no site.
LEITURAS = ('na fila', 'lendo', 'lido')


def estado_de_leitura(props, ficha):
    """Devolve (leitura, progresso) já conferidos; leitura desconhecida vira "na fila"."""
    leitura = props.get('leitura') or 'na fila'
    if leitura not in LEITURAS:
        print(f'Aviso: leitura desconhecida "{leitura}" em {ficha.name}; tratei como "na fila".')
        leitura = 'na fila'
    try:
        progresso = max(0, min(100, int(props.get('progresso') or 0)))
    except (TypeError, ValueError):
        progresso = 0
    if leitura == 'lido':
        progresso = 100
    return leitura, progresso


def leitura_html(props, ficha):
    """Marquinha discreta com o quanto a Matilde já leu do texto."""
    leitura, progresso = estado_de_leitura(props, ficha)
    if leitura == 'na fila' and not progresso:
        return ''
    if leitura == 'lido':
        data = props.get('lido_em') or ''
        texto = (
            f'A Matilde terminou de ler em {html.escape(formatar_data(data))}.' if data else 'A Matilde já leu.'
        )
    else:
        texto = f'A Matilde está lendo: {progresso}%.'
    barra = (
        f'<span class="leitura-barra" aria-hidden="true"><span style="width: {progresso}%"></span></span>'
    )
    return f'<p class="leitura-matilde">{barra}<span>{texto}</span></p>'


def formatar_data(valor):
    """2026-12-04 → 04/12/2026 (outros formatos ficam como estão)."""
    m = re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})', str(valor).strip())
    return f'{m.group(3)}/{m.group(2)}/{m.group(1)}' if m else str(valor)


def pagina(numero, titulo, conteudo, nivel, trilha_extra='', descricao='', cor=None, classe=''):
    """Monta o HTML completo de uma página de livro (ou de obra, se nivel=1)."""
    base = '../' * (nivel + 1)
    livro = '../' * nivel
    cor = cor or CORES[numero]
    trilha = (
        f'<a href="{base}index.html#toca-da-matilde">Toca da Matilde</a> › '
        f'<a href="{base}index.html#biblioteca-da-matilde">Biblioteca da Matilde</a>{trilha_extra}'
    )
    return f"""<!doctype html>
<!-- Página gerada por scripts/gerar_biblioteca.py a partir do Obsidian: não edite à mão. -->
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
{TEMA}
<title>{html.escape(titulo)} · Biblioteca da Matilde · Sítio Tapiti</title>
<meta name="description" content="{html.escape(descricao or titulo, quote=True)}">
<link rel="icon" href="{base}assets/icones/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{base}favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="{base}assets/icones/apple-touch-icon.png">
<link rel="stylesheet" href="{base}css/paginas/livro.css">
</head>
<body style="--cor-livro: {cor}">
<a class="pular" href="#conteudo">Pular para o texto</a>
<header class="livro-topo">
<nav aria-label="Trilha" class="livro-trilha">{trilha}</nav>
</header>
<main id="conteudo" class="livro-papel{' ' + classe if classe else ''}" tabindex="-1">
{conteudo}
</main>
<footer class="livro-rodape">
{MATILDE}
<p><a href="{base}index.html#biblioteca-da-matilde">Voltar para a estante</a> · <a href="{livro}{LIVRO_1}">Como a coleção foi feita</a></p>
<p class="livro-links"><a href="{base}index.html#sobre-o-sitio">Sobre</a> · <a href="{base}index.html#termos">Termos de uso</a> · <a href="{base}index.html#privacidade">Privacidade</a> · <a href="{base}index.html#fale-comigo">Contato</a></p>
<p class="livro-credito">Sítio Tapiti · Biblioteca da Matilde · desenhos provisórios em pixel art · © Gabriela, todos os direitos reservados</p>
</footer>
<script type="module" src="{base}js/dev/revisao.js" data-so-dev></script>
</body>
</html>
"""


def cabecalho_livro(numero, titulo, subtitulo=''):
    sub = f'<p class="livro-subtitulo">{subtitulo}</p>' if subtitulo else ''
    return f'<p class="livro-numero">Livro {numero}</p>\n<h1>{html.escape(titulo)}</h1>\n{sub}'


# ---------------------------------------------------------------------------
# Teia do Manuscrito: o grafo de links, como o do Obsidian
# ---------------------------------------------------------------------------
# A teia parte do Manuscrito e anda até dois passos pelos links entre notas.
# Entram só notas que podem aparecer no site:
#   - páginas da biblioteca (abrem a página);
#   - lugares do Sítio com âncora (abrem o lugar no mapa);
#   - termos do Vocabulário digital, que é privado: só o nome, sem abrir a nota.
# Outras notas privadas (Projeto, Backlog…) ficam de fora, e a teia não passa por elas.
VOCABULARIO = str(PASTA_VOCABULARIO)


def links_da_nota(col, rel):
    """Caminhos (relativos ao cofre) das notas que a nota `rel` cita.

    Lê a nota inteira, propriedades incluídas (como `parte_de`), porque o grafo do
    Obsidian também conta os links das propriedades.
    """
    try:
        corpo = (col.cofre / rel).read_text(encoding='utf-8')
    except FileNotFoundError:
        return []
    corpo = re.sub(r'<!--.*?-->', '', corpo, flags=re.S)
    achados = []
    for alvo in re.findall(r'\[\[([^\]|#]+)', corpo):
        alvo = alvo.strip()
        caminho = Path(alvo + '.md') if '/' in alvo else col.por_nome.get(Path(alvo).stem)
        if caminho is not None and (col.cofre / caminho).exists():
            achados.append(Path(caminho))
    for alvo in re.findall(r'\]\(([^)#]+\.md)(?:#[^)]*)?\)', corpo):
        if re.match(r'^[a-z]+:', alvo):
            continue
        caminho = (col.cofre / rel).parent / unquote(alvo)
        try:
            achados.append(caminho.resolve().relative_to(col.cofre.resolve()))
        except ValueError:
            pass
    return achados


def no_da_teia(col, rel):
    """Grupo e endereço (a partir de biblioteca-da-matilde/) de uma nota, ou None se ela não pode aparecer."""
    if str(rel) == str(MANUSCRITO):
        return 'manuscrito', LIVRO_0
    if rel.parts and rel.parts[0] == VOCABULARIO:
        return 'vocabulario', col.destinos.get(str(rel))  # sem página se a nota não for pública
    destino = col.destinos.get(str(rel))
    if destino:
        return 'biblioteca', destino
    if rel.stem in col.ancoras:
        return 'sitio', f'../index.html#{col.ancoras[rel.stem]}'
    return None


def nome_da_nota(col, rel):
    props, _ = ler_nota(col.cofre / rel)
    apelidos = props.get('aliases')
    if isinstance(apelidos, list) and apelidos and rel.parts[0] == str(MANIFESTOS) and rel.stem[:1].isdigit():
        return apelidos[0]
    return rel.stem.removeprefix('Índice - ')


def teia_do_manuscrito(col, passos=2):
    """Devolve {"nos": [...], "ligacoes": [...]} para o grafo da página do livro 0."""
    inicio = MANUSCRITO
    distancia = {str(inicio): 0}
    fila = [inicio]
    vizinhos = {}
    while fila:
        rel = fila.pop(0)
        alvos = []
        for alvo in links_da_nota(col, rel):
            if no_da_teia(col, alvo) is None or str(alvo) == str(rel):
                continue
            alvos.append(alvo)
            if str(alvo) not in distancia and distancia[str(rel)] < passos:
                distancia[str(alvo)] = distancia[str(rel)] + 1
                fila.append(alvo)
        vizinhos[str(rel)] = alvos
    nos, indice = [], {}
    for chave, passo in sorted(distancia.items(), key=lambda par: (par[1], par[0])):
        rel = Path(chave)
        grupo, url = no_da_teia(col, rel)
        indice[chave] = len(nos)
        nos.append({'nome': nome_da_nota(col, rel), 'grupo': grupo, 'url': url, 'passo': passo})
    ligacoes = set()
    for origem, alvos in vizinhos.items():
        for alvo in alvos:
            if str(alvo) in indice and origem in indice:
                a, b = sorted((indice[origem], indice[str(alvo)]))
                ligacoes.add((a, b))
    return {'nos': nos, 'ligacoes': sorted(ligacoes)}


def teia_html(col):
    """Seção com o grafo navegável (desenhado por js/paginas/teia.js) e a mesma teia em lista."""
    dados = teia_do_manuscrito(col)
    nos, ligacoes = dados['nos'], dados['ligacoes']
    vizinhos = {i: set() for i in range(len(nos))}
    for a, b in ligacoes:
        vizinhos[a].add(b)
        vizinhos[b].add(a)
    grupos = {'manuscrito': 'este livro', 'biblioteca': 'livro da biblioteca', 'sitio': 'lugar do Sítio',
              'vocabulario': 'termo do Vocabulário digital'}

    def item(i):
        no = nos[i]
        nome = html.escape(no['nome'])
        rotulo = f'<a href="{html.escape(no["url"])}">{nome}</a>' if no['url'] and no['grupo'] != 'manuscrito' else nome
        ligados = ', '.join(html.escape(nos[j]['nome']) for j in sorted(vizinhos[i], key=lambda j: nos[j]['nome']))
        return f'<li>{rotulo} <span class="teia-lista-grupo">({grupos[no["grupo"]]})</span>: {ligados}</li>'

    ordem = sorted(range(len(nos)), key=lambda i: (nos[i]['passo'], nos[i]['nome'].lower()))
    json_dados = json.dumps(dados, ensure_ascii=False).replace('</', '<\\/')
    um_passo = sum(1 for n in nos if n['passo'] == 1)
    return f"""<section class="teia" id="teia" aria-labelledby="teia-titulo">
<h2 id="teia-titulo">Teia do Manuscrito</h2>
<p>As palavras e os lugares que o Manuscrito cita, ligados como no grafo do Obsidian. Arraste as bolinhas, aproxime com a roda do mouse ou com os botões e clique numa bolinha para abrir a página dela.</p>
<div class="teia-controles">
<label><input type="checkbox" id="teia-passo2"> Mostrar também o que essas notas citam</label>
<span class="teia-botoes"><button type="button" data-teia="mais" aria-label="Aproximar">+</button><button type="button" data-teia="menos" aria-label="Afastar">−</button><button type="button" data-teia="centro">Centralizar</button></span>
</div>
<div class="teia-quadro" id="teia-quadro" hidden></div>
<ul class="teia-legenda" aria-label="Legenda">
<li><span class="teia-cor no-manuscrito"></span> Este livro</li><li><span class="teia-cor no-vocabulario"></span> Vocabulário digital</li><li><span class="teia-cor no-sitio"></span> Lugares do Sítio</li><li><span class="teia-cor no-biblioteca"></span> Biblioteca</li>
</ul>
<details class="teia-lista">
<summary>Ver a teia em lista ({len(nos)} notas, {um_passo} citadas direto)</summary>
<ul>{''.join(item(i) for i in ordem)}</ul>
</details>
<script type="application/json" id="teia-dados">{json_dados}</script>
<script type="module" src="../js/paginas/teia.js"></script>
</section>"""


# ---------------------------------------------------------------------------
# Versões do Manuscrito
# ---------------------------------------------------------------------------

def data_legivel(data):
    """'2026-12-04 14:58' → '04/12/2026, às 14h58'."""
    m = re.fullmatch(r'(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?', data.strip())
    if not m:
        return data
    dia = f'{m.group(3)}/{m.group(2)}/{m.group(1)}'
    return f'{dia}, às {m.group(4)}h{m.group(5)}' if m.group(4) else dia


def versao_html(col):
    """Linha abaixo do título: qual é a versão atual e quantas antigas existem."""
    atual = col.versao_atual
    antigas = len(col.versoes_antigas)
    if atual:
        texto = f'Versão atual: v{html.escape(atual["versao"])}, guardada em {data_legivel(atual["data"])}.'
    else:
        texto = 'Versão atual: ainda não guardada.'
    if antigas:
        plural = 'versão anterior' if antigas == 1 else 'versões anteriores'
        texto += f' <a href="#versoes">Ver {antigas} {plural}</a>'
    return f'<p class="versao-atual">{texto}</p>'


def versoes_antigas_html(col):
    """Lista das versões antigas, da mais nova para a mais velha, no fim do livro 0."""
    if not col.versoes_antigas:
        return ''
    itens = ''.join(
        f'<li><a href="{html.escape(v["pagina"])}">v{html.escape(v["versao"])}</a>, de {data_legivel(v["data"])}'
        + (
            ' <span class="versao-mudancas">(primeira versão guardada)</span>'
            if v['primeira']
            else f' <span class="versao-mudancas">(+{v["entraram"]} e −{v["sairam"]} palavras em relação à anterior)</span>'
        )
        + '</li>'
        for v in reversed(col.versoes_antigas)
    )
    return (
        '<section class="versoes" id="versoes" aria-labelledby="versoes-titulo">'
        '<h2 id="versoes-titulo">Versões anteriores</h2>'
        '<p>O Manuscrito está em cultivo e muda com o tempo. Cada versão antiga fica guardada, do jeito que estava.</p>'
        f'<ul>{itens}</ul></section>'
    )


def versao_antiga(col, v):
    """Página de uma versão antiga do Manuscrito, com o aviso de que não é a atual."""
    cabecalho, corpo = versoes.separar(v['arquivo'].read_text(encoding='utf-8'))
    props = {
        chave: versoes.ler_propriedade(cabecalho, chave) for chave in ('selo', 'autoria') if versoes.ler_propriedade(cabecalho, chave)
    }
    corpo = versoes.texto_do_manuscrito(corpo)
    corpo, _ = separar_secao(corpo, 'Vocabulário relacionado')
    corpo = rebaixar_titulos(corpo, 2)
    conv = Conversor(col.resolver_para(v['arquivo'], 1))
    quando = data_legivel(v['data'])
    conteudo = (
        f'<p class="livro-numero">Livro 0 · versão antiga</p>\n<h1>Manuscrito da Matilde</h1>\n'
        f'<p class="livro-subtitulo">v{html.escape(v["versao"])}, de {quando}</p>'
        f'<p class="aviso-versao" role="note"><strong>Esta é uma versão antiga.</strong> '
        f'O Manuscrito mudou depois dela. <a href="../{LIVRO_0}">Ler a versão atual →</a></p>'
        + selo_html(props, v['arquivo'])
        + f'<div class="texto-livro manuscrito">{conv.converter(corpo)}</div>'
        + conv.rodape()
        + f'<p><a href="../{LIVRO_0}#versoes">Ver todas as versões</a></p>'
    )
    trilha = f' › <a href="../{LIVRO_0}">Manuscrito da Matilde</a>'
    return pagina(
        0, f'Manuscrito da Matilde, v{v["versao"]} (versão antiga)', conteudo, 1, trilha_extra=trilha,
        descricao=f'Versão antiga (v{v["versao"]}, de {quando}) do Manuscrito da Matilde.', classe='versao-antiga',
    )


def livro_0(col):
    caminho = col.cofre / MANUSCRITO
    props, corpo = ler_nota(caminho)
    corpo, _ = separar_secao(corpo, 'Vocabulário relacionado')
    corpo, nota = separar_secao(corpo, 'Nota da Matilde')
    corpo = rebaixar_titulos(sem_titulo_principal(corpo), 2)
    conv = Conversor(col.resolver_para(caminho, 0))
    conteudo = (
        cabecalho_livro(0, 'Manuscrito da Matilde', 'O livro que a Matilde lê na toca: um manifesto em cultivo.')
        + selo_html(props, caminho)
        + versao_html(col)
        + nota_da_matilde(nota, conv, props)
        + f'<div class="texto-livro manuscrito">{conv.converter(corpo)}</div>'
        + conv.rodape()
        + versoes_antigas_html(col)
        + teia_html(col)
    )
    return pagina(0, 'Manuscrito da Matilde', conteudo, 0, descricao='O manifesto em cultivo do Sítio Tapiti.')


def livro_1(col):
    sumario, secoes = [], []
    for nome, ident, titulo in SECOES_LIVRO_1:
        caminho = col.cofre / MANIFESTOS / nome
        props, corpo = ler_nota(caminho)
        corpo, nota = separar_secao(corpo, 'Nota da Matilde')
        corpo = rebaixar_titulos(sem_linhas_de_navegacao(sem_titulo_principal(corpo)), 3)
        conv = Conversor(col.resolver_para(caminho, 0))
        sumario.append(f'<li><a href="#{ident}">{titulo}</a></li>')
        secoes.append(
            f'<section id="{ident}" aria-labelledby="{ident}-titulo"><h2 id="{ident}-titulo">{titulo}</h2>'
            + nota_da_matilde(nota, conv, props)
            + conv.converter(corpo)
            + conv.rodape()
            + '</section>'
        )
    conteudo = (
        cabecalho_livro(1, 'Como a coleção foi feita', 'Metodologia da busca, disponibilidade das edições e guia de leitura.')
        + f'<nav class="sumario" aria-label="Neste livro"><ol>{"".join(sumario)}</ol></nav>'
        + ''.join(secoes)
    )
    return pagina(1, 'Como a coleção foi feita', conteudo, 0)


def ficha_html(col, ficha, props, corpo, integral, nivel_titulo, nivel_pagina):
    """O corpo da ficha (autoria, ano, fontes…), sem o texto integral."""
    corpo, _ = separar_secao(corpo, 'Texto integral')
    corpo, nota = separar_secao(corpo, 'Nota da Matilde')
    corpo = rebaixar_titulos(sem_linhas_de_navegacao(sem_titulo_principal(corpo)), nivel_titulo + 1)
    conv = Conversor(col.resolver_para(ficha, nivel_pagina))
    return leitura_html(props, ficha) + nota_da_matilde(nota, conv, props) + conv.converter(corpo) + conv.rodape()


def contagem_de_leitura(fichas):
    """Quanto a Matilde leu de um livro: (lidos, lendo, total, porcentagem de 0 a 100).

    A porcentagem soma os textos lidos (100% cada) e o `progresso` dos que ela está lendo.
    """
    estados = [estado_de_leitura(props, ficha) for ficha, props, _, _ in fichas]
    lidos = sum(1 for leitura, _ in estados if leitura == 'lido')
    lendo = sum(1 for leitura, _ in estados if leitura == 'lendo')
    total = len(fichas)
    porcentagem = round(sum(progresso for _, progresso in estados) / total) if total else 0
    return lidos, lendo, total, porcentagem


def frase_de_leitura(lidos, lendo, total):
    """"A Matilde já leu 3 de 24 textos e está lendo 1." (também quando ainda não leu nenhum)."""
    frase = f'A Matilde já leu {lidos} de {total} textos'
    return frase + (f' e está lendo {lendo}.' if lendo else '.')


def abaco_do_livro(fichas):
    """Ábaco de sementes no topo do livro: uma semente por texto.

    As sementes dos textos lidos vão para a direita da vareta, na cor da lombada; as dos
    textos que ela está lendo ficam no meio do caminho. O desenho é enfeite (aria-hidden):
    a frase ao lado diz os números. O mesmo ábaco, com uma vareta por tema, fica na parede
    da Toca (js/lugares/abaco-da-matilde.js).
    """
    estados = [estado_de_leitura(props, ficha)[0] for ficha, props, _, _ in fichas]
    lidos, lendo, total, _ = contagem_de_leitura(fichas)
    na_fila = total - lidos - lendo
    sementes = (
        '<span class="abaco-semente"></span>' * na_fila
        + '<span class="abaco-semente abaco-lendo"></span>' * lendo
        + '<span class="abaco-espaco"></span>'
        + '<span class="abaco-semente abaco-lida"></span>' * lidos
    )
    return (
        '<div class="abaco-livro">'
        f'<span class="abaco-vareta" aria-hidden="true">{sementes}</span>'
        f'<p class="abaco-frase">{frase_de_leitura(lidos, lendo, total)}</p>'
        '</div>'
    )


def dados_da_leitura(col):
    """Conteúdo do js/dados/leitura-da-matilde.js: quanto ela leu de cada livro, para a Toca."""
    linhas = []
    for numero, _, titulo, _, fichas in col.temas:
        lidos, lendo, total, porcentagem = contagem_de_leitura(fichas)
        texto = titulo.replace('\\', '\\\\').replace("'", "\\'")
        # Um campo por linha, entre aspas simples: o mesmo formato que o Prettier deixaria.
        campos = dict(livro=numero, titulo=f"'{texto}'", cor=f"'{CORES[numero]}'", lidos=lidos,
                      lendo=lendo, total=total, porcentagem=porcentagem)
        linhas.append('  {\n' + ''.join(f'    {chave}: {valor},\n' for chave, valor in campos.items()) + '  },')
    return (
        '/**\n'
        ' * Leitura da Matilde: quanto ela já leu de cada livro da biblioteca.\n'
        ' * ARQUIVO GERADO por scripts/gerar_biblioteca.py a partir das propriedades `leitura`\n'
        ' * e `progresso` das fichas no Obsidian. Não edite à mão: mude as notas e rode o script.\n'
        ' * Usado pelo ábaco de sementes da Toca (js/lugares/abaco-da-matilde.js).\n'
        ' */\n'
        'export const LEITURA_DA_MATILDE = [\n' + '\n'.join(linhas) + '\n];\n'
    )


def titulo_da_ficha(ficha, corpo):
    m = re.search(r'^# (.+)$', corpo, re.M)
    return m.group(1).strip() if m else ficha.stem


def livro_tema(col, numero, pasta, titulo, indice, fichas):
    props_indice, corpo_indice = ler_nota(indice)
    corpo_indice, nota = separar_secao(corpo_indice, 'Nota da Matilde')
    corpo_indice = rebaixar_titulos(sem_linhas_de_navegacao(sem_titulo_principal(corpo_indice)), 2)
    conv = Conversor(col.resolver_para(indice, 0))
    artigos = []
    for ficha, props, corpo, integral in fichas:
        nome = titulo_da_ficha(ficha, corpo)
        selo = (
            f'<p class="selo-integral"><a href="obras/{ficha.stem}.html">Ler o texto integral →</a></p>'
            if integral
            else ''
        )
        artigos.append(
            f'<article class="ficha" id="{ficha.stem}" aria-labelledby="{ficha.stem}-titulo">'
            f'<h3 id="{ficha.stem}-titulo">{html.escape(nome)}</h3>{selo}'
            + ficha_html(col, ficha, props, corpo, integral, 3, 0)
            + '</article>'
        )
    conteudo = (
        cabecalho_livro(numero, titulo)
        + abaco_do_livro(fichas)
        + nota_da_matilde(nota, conv, props_indice)
        + conv.converter(corpo_indice)
        + conv.rodape()
        + '<h2 id="fichas">Fichas</h2>'
        + ''.join(artigos)
    )
    return pagina(numero, titulo, conteudo, 0, descricao=f'Manifestos e declarações sobre {titulo.lower()}.')


def obra(col, numero, titulo_tema, arquivo_tema, ficha, props, corpo):
    nome = titulo_da_ficha(ficha, corpo)
    _, texto = separar_secao(corpo, 'Texto integral')
    texto = rebaixar_titulos(texto, 3)
    conv = Conversor(col.resolver_para(ficha, 1))
    lingua = {'Inglês': 'en', 'Espanhol': 'es', 'Francês': 'fr', 'Alemão': 'de', 'Português': 'pt-BR'}.get(
        props.get('idioma', ''), ''
    )
    atributo_lingua = f' lang="{lingua}"' if lingua and lingua != 'pt-BR' else ''
    conteudo = (
        f'<p class="livro-numero">Livro {numero} · {html.escape(titulo_tema)}</p>\n<h1>{html.escape(nome)}</h1>'
        + f'<section class="ficha-da-obra" aria-label="Ficha">{ficha_html(col, ficha, props, corpo, True, 2, 1)}</section>'
        + f'<h2 id="texto-integral">Texto integral</h2><div class="texto-livro"{atributo_lingua}>{conv.converter(texto)}</div>'
        + conv.rodape()
    )
    trilha = f' › <a href="../{arquivo_tema}">Livro {numero} · {html.escape(titulo_tema)}</a>'
    return pagina(numero, nome, conteudo, 1, trilha_extra=trilha, descricao=f'{nome}: texto integral e ficha.')


def citacoes(col):
    """Quem cita cada página do Vocabulário (como os "backlinks" do Obsidian).

    Olha o Manuscrito e os próprios termos. Devolve {arquivo citado: [(nome, endereço), …]}.
    """
    fontes = [(MANUSCRITO, 'Manuscrito da Matilde')] + [
        (nota.relative_to(col.cofre), nota.stem) for nota, _, _, arquivo in col.vocabulario if not arquivo.endswith('index.html')
    ]
    citados = {}
    for rel, nome in fontes:
        origem = col.destinos.get(str(rel))
        for alvo in {str(a) for a in links_da_nota(col, rel)}:
            destino = col.destinos.get(alvo)
            if destino and destino.startswith('vocabulario/') and destino != origem and origem:
                citados.setdefault(destino, []).append((nome, origem))
    return citados


def verbete(col, nota, props, corpo, arquivo, citados):
    """Página de um termo do Vocabulário digital (ou do índice dele)."""
    indice = arquivo.endswith('index.html')
    m = re.search(r'^# (.+)$', corpo, re.M)
    titulo_nota = m.group(1).strip() if m else nota.stem
    corpo = rebaixar_titulos(sem_titulo_principal(corpo), 2)
    conv = Conversor(col.resolver_para(nota, 1))
    citacao = ''
    if citados.get(arquivo):
        itens = ''.join(
            f'<li><a href="../{html.escape(destino)}">{html.escape(nome)}</a></li>'
            for nome, destino in sorted(citados[arquivo], key=lambda par: par[0].lower())
        )
        citacao = f'<section class="citado-em" aria-labelledby="citado-em"><h2 id="citado-em">Citado em</h2><ul>{itens}</ul></section>'
    if indice:
        cabecalho = (
            '<p class="livro-numero">Biblioteca da Matilde</p>\n<h1>Vocabulário digital</h1>\n'
            f'<p class="livro-subtitulo">{html.escape(titulo_nota)}</p>'
        )
        trilha, nome = '', 'Vocabulário digital'
    else:
        cabecalho = f'<p class="livro-numero">Vocabulário digital</p>\n<h1>{html.escape(titulo_nota)}</h1>'
        trilha, nome = ' › <a href="index.html">Vocabulário digital</a>', titulo_nota
    conteudo = cabecalho + selo_html(props, nota) + conv.converter(corpo) + conv.rodape() + citacao
    return pagina(
        0, nome, conteudo, 1, trilha_extra=trilha, cor=COR_VOCABULARIO,
        descricao=f'{nome}: termo do Vocabulário digital do Sítio Tapiti.',
    )


def gerar(col):
    """Devolve {caminho relativo: html} de todas as páginas."""
    paginas = {LIVRO_0: livro_0(col), LIVRO_1: livro_1(col)}
    arquivos = {n: a for n, _, a in col.livros}
    for numero, pasta, titulo, indice, fichas in col.temas:
        paginas[arquivos[numero]] = livro_tema(col, numero, pasta, titulo, indice, fichas)
        for ficha, props, corpo, integral in fichas:
            if integral:
                paginas[f'obras/{ficha.stem}.html'] = obra(col, numero, titulo, arquivos[numero], ficha, props, corpo)
    for v in col.versoes_antigas:
        paginas[v['pagina']] = versao_antiga(col, v)
    citados = citacoes(col)
    for nota, props, corpo, arquivo in col.vocabulario:
        paginas[arquivo] = verbete(col, nota, props, corpo, arquivo, citados)
    return paginas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--cofre', required=True, type=Path, help='pasta do cofre do Obsidian')
    parser.add_argument('--aplicar', action='store_true', help='reescreve biblioteca-da-matilde/')
    args = parser.parse_args()
    for caminho in (args.cofre / MANIFESTOS, args.cofre / MANUSCRITO):
        if not caminho.exists():
            print(f'Não achei {caminho}.')
            return 1
    col = Colecao(args.cofre)
    paginas = gerar(col)
    for numero, titulo, arquivo in col.livros:
        print(f'Livro {numero}: {titulo} → {arquivo}')
    obras = sum(1 for p in paginas if p.startswith('obras/'))
    fichas = sum(len(t[4]) for t in col.temas)
    termos = sum(1 for p in paginas if p.startswith('vocabulario/'))
    print(f'{len(paginas)} páginas: 10 livros, {obras} textos integrais ({fichas} fichas) e {termos} do Vocabulário digital.')
    if not args.aplicar:
        print('Simulação: nada foi escrito. Use --aplicar para gravar.')
        return 0
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    for caminho, conteudo in paginas.items():
        destino = SAIDA / caminho
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(conteudo, encoding='utf-8')
    DADOS_DA_LEITURA.write_text(dados_da_leitura(col), encoding='utf-8')
    print(f'Escrevi {SAIDA.relative_to(RAIZ)}/ e {DADOS_DA_LEITURA.relative_to(RAIZ)}.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
