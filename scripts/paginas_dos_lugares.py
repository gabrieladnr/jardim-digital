"""Recorta lugares do index.html em páginas próprias, só na versão publicada (#244).

Usado por `scripts/montar_publicacao.py`. Também roda sozinho, para ver a lista:
    python scripts/paginas_dos_lugares.py

Por que existe?
No repositório, todos os lugares ficam no index.html, um do lado do outro, e o endereço de
cada um é uma âncora (#estufa). É prático para editar, mas quem recebe um link abre o site
inteiro, e os buscadores enxergam uma página só. Na hora de publicar, cada lugar da lista
PAGINAS sai do index.html e ganha uma página com endereço curto:
    #estufa      →  /estufa/
    #orquidario  →  /estufa/orquidario/

O que este script faz com cada lugar da lista:
  1. tira o trecho do index.html e o põe numa página com o mesmo cabeçalho, menu e rodapé;
  2. troca todos os links (#estufa, assets/…) pelo caminho certo a partir de cada página;
  3. deixa em cada página um pequeno bloco de dados (id="paginas-do-sitio") com os endereços
     novos. O js/enderecos.js usa esse bloco para levar os links antigos à página nova, e a
     busca (js/busca.js), para achar os textos que saíram da página inicial.

Para dar página própria a mais um lugar: acrescente uma linha em PAGINAS e, se ele precisar
de um módulo que as páginas ainda não carregam, chame o módulo no js/lugar.js.

Usa só a biblioteca padrão do Python: nada para instalar.
"""
import html
import json
import re
import sys
from pathlib import Path

from limpar_futuros import TITULOS, Arvore

RAIZ = Path(__file__).resolve().parents[1]

# id do lugar no index.html, endereço e a frase que os buscadores e as redes mostram.
# Um lugar de dentro vem depois do lugar que o contém.
PAGINAS = [
    {
        'id': 'estufa',
        'endereco': 'estufa/',
        'descricao': 'Projetos em andamento do Sítio Tapiti, com o Borboletário e o Banco de Sementes.',
    },
    {
        'id': 'orquidario',
        'endereco': 'estufa/orquidario/',
        'descricao': 'As treze orquídeas da Estufa do Sítio Tapiti, da Caatinga, do Cerrado e da Mata '
                     'Atlântica, e uma galeria de imagens em preparação.',
    },
]
# Do que está fora do <main> e das janelas (<dialog>), uma página de lugar não usa os botões
# que mudam o mapa.
SO_DO_MAPA = {'mapa-opcoes'}


def procurar(texto, condicao):
    """O primeiro elemento do HTML que atende à condição (ou None)."""
    return next((no for no in Arvore(texto).raiz.descendentes() if condicao(no)), None)


def por_id(texto, id_):
    return procurar(texto, lambda no: no.atributos.get('id') == id_)


def texto_limpo(trecho):
    """O texto de um trecho de HTML, sem as tags e com os espaços juntos."""
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', trecho))).strip()


def titulo_de(trecho):
    """O texto do primeiro título, sem o selo ("em andamento", "em breve")."""
    no = procurar(trecho, lambda n: n.tag in TITULOS)
    dentro = trecho[no.fim_da_abertura : no.inicio_do_fechamento]
    return texto_limpo(re.sub(r'<span class="selo".*?</span>', '', dentro, flags=re.S))


def ids_de(trecho):
    return re.findall(r'\sid="([^"]+)"', trecho)


def recortar(texto):
    """Tira do HTML os lugares de PAGINAS. Devolve o HTML que sobra e os trechos, por id.

    Os de dentro saem primeiro: assim o Orquidário não fica repetido na página da Estufa.
    """
    trechos = {}
    for pagina in reversed(PAGINAS):
        no = por_id(texto, pagina['id'])
        if no is None:
            raise SystemExit(f'Falta o lugar "{pagina["id"]}" no index.html (scripts/paginas_dos_lugares.py).')
        trechos[pagina['id']] = texto[no.inicio : no.fim]
        texto = texto[: no.inicio].rstrip('\n') + '\n' + texto[no.fim :].lstrip('\n')
    return texto, trechos


def enderecos_das_ancoras(trechos):
    """Para cada id que saiu da página inicial, o endereço novo a partir da raiz do site."""
    novos = {}
    for pagina in PAGINAS:
        for id_ in ids_de(trechos[pagina['id']]):
            novos[id_] = pagina['endereco'] if id_ == pagina['id'] else f'{pagina["endereco"]}#{id_}'
    return novos


def trocar_links(texto, novos, subir='', ids_daqui=(), eh_pagina=False):
    """Ajusta href, src e action para o lugar onde a página fica.

    `subir` é o caminho até a raiz ('' na página inicial, '../' em /estufa/). `ids_daqui` são
    os ids que existem nesta página: os links para eles continuam com #.
    """
    def ajustar(achado):
        atributo, alvo = achado[1], achado[2]
        if re.match(r'[a-z][a-z0-9+.-]*:|//|/', alvo):
            return achado[0]  # endereço completo (https:, mailto:, data:)
        arquivo, _, ancora = alvo.partition('#')
        if arquivo == 'index.html' or not arquivo:
            if not arquivo and ancora in ids_daqui:
                return achado[0]
            if ancora in novos:
                # data-ancora guarda o id antigo: o mapa e o menu ainda reconhecem o lugar.
                return f'{atributo}="{subir}{novos[ancora]}" data-ancora="{ancora}"'
            if not eh_pagina:
                return achado[0]
            return f'{atributo}="{subir}{"#" + ancora if ancora else ""}"'
        return f'{atributo}="{subir}{alvo.removeprefix("./")}"'

    return re.sub(r'(?<=\s)(href|src|action)="([^"]*)"', ajustar, texto)


def bloco_de_dados(subir, novos, busca=()):
    """O <script> de dados (não é código: o navegador só guarda) lido pelo js/enderecos.js."""
    dados = {'raiz': subir or './', 'ancoras': novos}
    if busca:
        dados['busca'] = busca
    conteudo = json.dumps(dados, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    return f'<script type="application/json" id="paginas-do-sitio">{conteudo}</script>\n'


def subir_titulos(trecho):
    """Num lugar de dentro, o título vira o principal da página: h3 → h2, h4 → h3…"""
    return re.sub(r'(</?h)([3-6])\b', lambda m: m[1] + str(int(m[2]) - 1), trecho)


def como_secao(trecho, pagina, trecho_do_pai):
    """Transforma um lugar de dentro (<div class="subplace">) num cartão, com a trilha."""
    pai = Arvore(trecho_do_pai).raiz.filhos[0]
    area = pai.atributos['data-area']
    no = Arvore(trecho).raiz.filhos[0]
    trilha_do_pai = procurar(trecho_do_pai, lambda n: 'trilha' in n.classes)
    canto = next(f for f in trilha_do_pai.filhos if f.tag == 'a')
    trilha = (
        f'<p class="trilha" data-area="{area}">{trecho_do_pai[canto.inicio : canto.fim]} › '
        f'<a href="#{pai.atributos["id"]}">{titulo_de(trecho_do_pai)}</a> › <strong>{titulo_de(trecho)}</strong></p>'
    )
    status = f' data-status="{no.atributos["data-status"]}"' if no.atributos.get('data-status') else ''
    dentro = subir_titulos(trecho[no.fim_da_abertura : no.inicio_do_fechamento])
    return f'<section class="card" data-area="{area}" id="{pagina["id"]}"{status} tabindex="-1">\n{trilha}{dentro}</section>'


def montar_pagina(molde, pagina, trechos, novos):
    """Uma página de lugar: o molde é o index.html, com só este lugar dentro do <main>."""
    trecho = trechos[pagina['id']]
    pai = next((p for p in reversed(PAGINAS) if p is not pagina and pagina['endereco'].startswith(p['endereco'])), None)
    if pai:
        trecho = como_secao(trecho, pagina, trechos[pai['id']])
    abertura = Arvore(trecho).raiz.filhos[0].fim_da_abertura
    trecho = trecho[:abertura] + '\n<a class="back-link" href="#entrada">← Voltar ao mapa</a>' + trecho[abertura:]

    # Os links de dentro do lugar para ele mesmo continuam com #; os do cabeçalho, do menu e do
    # rodapé levam sempre ao endereço completo.
    subir = '../' * pagina['endereco'].count('/')
    trecho = trocar_links(trecho, novos, subir, set(ids_de(trecho)), eh_pagina=True)
    molde = trocar_links(molde, novos, subir, eh_pagina=True)

    # Dentro do <main> ficam o título invisível do site, o lugar, o rodapé e a janela da ficha.
    principal = procurar(molde, lambda n: n.tag == 'main')
    ficam = [
        procurar(molde, lambda n: n.tag == 'h1'),
        None,
        procurar(molde, lambda n: 'rodape' in n.classes),
        por_id(molde, 'ficha-especie'),
    ]
    miolo = '\n'.join(trecho if no is None else molde[no.inicio : no.fim] for no in ficam)
    texto = molde[: principal.fim_da_abertura] + '\n' + miolo + '\n' + molde[principal.inicio_do_fechamento :]
    for classe in SO_DO_MAPA:
        no = procurar(texto, lambda n: classe in n.classes)
        texto = texto[: no.inicio] + texto[no.fim :]

    titulo = f'{titulo_de(trecho)} · Sítio Tapiti'
    # O "Pular para o conteúdo" leva ao lugar, e não de volta para a página inicial.
    texto = texto.replace(f'<a class="skip" href="{subir}#entrada">', f'<a class="skip" href="#{pagina["id"]}">', 1)
    texto = re.sub(r'<title>.*?</title>', lambda _: f'<title>{html.escape(titulo)}</title>', texto, count=1, flags=re.S)
    texto = re.sub(
        r'<meta name="description" content="[^"]*">',
        lambda _: f'<meta name="description" content="{html.escape(pagina["descricao"])}">\n'
                  f'<meta property="og:title" content="{html.escape(titulo)}">',
        texto, count=1,
    )
    texto = texto.replace('<body>', '<body class="in-place">', 1)
    texto = texto.replace(f'src="{subir}js/main.js"', f'src="{subir}js/lugar.js"', 1)
    # No menu, este lugar aparece marcado e com a categoria dele aberta.
    menu = por_id(texto, 'site-menu')
    antes, dentro, depois = texto[: menu.inicio], texto[menu.inicio : menu.fim], texto[menu.fim :]
    dentro = dentro.replace(f'data-ancora="{pagina["id"]}"', f'data-ancora="{pagina["id"]}" aria-current="page"')
    dentro = re.sub(
        r'<details class="side-grupo">(?=(?:(?!</details>).)*aria-current="page")', '<details class="side-grupo" open>',
        dentro, count=1, flags=re.S,
    )
    texto = antes + dentro + depois
    return texto.replace('</main>', '</main>\n' + bloco_de_dados(subir, novos), 1)


def separar(destino):
    """Cria as páginas dos lugares na pasta publicada e ajusta os links das outras páginas."""
    inicio = destino / 'index.html'
    molde, trechos = recortar(inicio.read_text(encoding='utf-8'))
    novos = enderecos_das_ancoras(trechos)
    for pagina in PAGINAS:
        arquivo = destino / pagina['endereco'] / 'index.html'
        if arquivo.exists():
            raise SystemExit(f'O endereço /{pagina["endereco"]} já existe na pasta publicada.')
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_text(montar_pagina(molde, pagina, trechos, novos), encoding='utf-8')
    busca = [
        {'endereco': p['endereco'], 'titulo': titulo_de(trechos[p['id']]), 'texto': texto_limpo(trechos[p['id']])}
        for p in PAGINAS
    ]
    texto = trocar_links(molde, novos)
    inicio.write_text(texto.replace('</main>', '</main>\n' + bloco_de_dados('', novos, busca), 1), encoding='utf-8')
    # As outras páginas (Biblioteca da Matilde, Meu Quintal, 404) que apontavam para as âncoras.
    for arquivo in destino.rglob('*.html'):
        texto = arquivo.read_text(encoding='utf-8')
        trocado = re.sub(
            r'(?<=href=")((?:\.\./)*|/)(?:index\.html)?#([^"]+)(?=")',
            lambda m: m[1] + novos[m[2]] if m[1] and m[2] in novos else m[0], texto,
        )
        if trocado != texto:
            arquivo.write_text(trocado, encoding='utf-8')


def principal():
    for pagina in PAGINAS:
        print(f'#{pagina["id"]}  →  /{pagina["endereco"]}')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
