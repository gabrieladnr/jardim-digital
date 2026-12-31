"""Recorta lugares do index.html em páginas próprias, só na versão publicada (#244).

Usado por `scripts/montar_publicacao.py`. Também roda sozinho, para ver a lista:
    python scripts/paginas_dos_lugares.py

Por que existe?
No repositório, todos os lugares ficam no index.html, um do lado do outro, e o endereço de
cada um é uma âncora (#estufa). É prático para editar, mas quem recebe um link abre o site
inteiro, e os buscadores enxergam uma página só. Na hora de publicar, cada lugar da lista
_LUGARES sai do index.html e ganha uma página com endereço curto:
    #casinha     →  /casinha/
    #orquidario  →  /estufa/orquidario/
A página inicial fica com o mapa e os resultados da busca.

O que este script faz com cada lugar da lista:
  1. tira o trecho do index.html e o põe numa página com o mesmo cabeçalho, menu e rodapé;
  2. troca todos os links (#estufa, assets/…) pelo caminho certo a partir de cada página;
  3. deixa em cada página um pequeno bloco de dados (id="paginas-do-sitio") com os endereços
     novos. O js/enderecos.js usa esse bloco para levar os links antigos à página nova;
  4. escreve o busca.json, com o texto de cada lugar, para a busca (js/busca.js).

Lugar novo: acrescente uma linha em _LUGARES. Se ele tiver JavaScript próprio, registre o módulo
em js/lugares/partes.js.

Usa só a biblioteca padrão do Python: nada para instalar.
"""
import html
import json
import re
import sys
from pathlib import Path

from limpar_futuros import TITULOS, Arvore

RAIZ = Path(__file__).resolve().parents[1]

# Cada lugar: o id no index.html, o endereço e a frase que os buscadores e as redes mostram.
# Um lugar de dentro vem depois do lugar que o contém. Os outros lugares de dentro (Borboletário,
# Banco de Sementes, Escritório, Apoie…) continuam na página do lugar que os contém, com #.
_LUGARES = [
    ('horta-de-bits', 'horta-de-bits/',
     'Legumes, verduras e hortaliças da Caatinga, do Cerrado e da Mata Atlântica, com ficha e fonte.'),
    ('estufa', 'estufa/',
     'Projetos em andamento do Sítio Tapiti, com o Borboletário e o Banco de Sementes.'),
    ('orquidario', 'estufa/orquidario/',
     'As treze orquídeas da Estufa do Sítio Tapiti, da Caatinga, do Cerrado e da Mata Atlântica, e uma galeria de imagens em preparação.'),
    ('cafe-virtual', 'cafe-virtual/',
     'O podcast do Sítio Tapiti, em breve.'),
    ('rede-de-descanso', 'rede-de-descanso/',
     'Uma pausa à sombra no Sítio Tapiti, com playlists.'),
    ('cesta-da-estacao', 'cesta-da-estacao/',
     'Os resultados do Meu Quintal, estação por estação. Em breve.'),
    ('cabana-mistica', 'cabana-mistica/',
     'Tarô, astrologia e magia de quintal no Sítio Tapiti.'),
    ('praca', 'praca/',
     'O Banho dos passarinhos no chafariz e as plantas do mapa do Sítio Tapiti.'),
    ('lagoa-jacana', 'lagoa-jacana/',
     'Plantas, algas e bichos de beira d’água da Caatinga, do Cerrado e da Mata Atlântica.'),
    ('canteiro-de-ervas', 'canteiro-de-ervas/',
     'Plantas medicinais, chás e receitas dos biomas brasileiros, com fontes.'),
    ('galinheiro', 'galinheiro/',
     'A casa das galinhas e do galo do Sítio Tapiti, e a rixa antiga com a raposa.'),
    ('varanda', 'varanda/',
     'Sites que a Gabriela recomenda, para passear pela internet fora das redes.'),
    ('pomar-de-pixels', 'pomar-de-pixels/',
     'Árvores frutíferas da Caatinga, do Cerrado e da Mata Atlântica, em pixel art.'),
    ('casinha', 'casinha/',
     'A sede do Sítio Tapiti, com o mural de tarefas, o calendário e a estante da Biblioteca.'),
    ('sobre', 'casinha/sobre/',
     'Quem é a Gabriela, que criou e mantém o Sítio Tapiti, e os perfis dela.'),
    ('jardim-seco', 'jardim-seco/',
     'Cactos, floríferas e suculentas da Caatinga, do Cerrado e da Mata Atlântica.'),
    ('oficina', 'oficina/',
     'Ferramentas gratuitas para adaptar, como o modelo para criar o seu próprio sítio.'),
    ('apiario', 'apiario/',
     'As abelhas nativas sem ferrão da Caatinga, do Cerrado e da Mata Atlântica.'),
    ('quintal-da-matilde', 'quintal-da-matilde/',
     'Banho de Mangueira, o jogo do Sítio Tapiti: molhe as plantas e ache os bichos do bioma.'),
    ('toca-da-matilde', 'toca-da-matilde/',
     'A toca da Matilde, a tapiti do Sítio, com a biblioteca de manifestos que ela guarda.'),
    ('poleiro', 'poleiro/',
     'Aves de rapina e corujas da Caatinga, do Cerrado e da Mata Atlântica, com gravações.'),
    ('biblioteca', 'biblioteca/',
     'Textos longos e livros do Sítio Tapiti.'),
    ('caderno-de-achados', 'biblioteca/caderno-de-achados/',
     'Todas as espécies do Sítio Tapiti, bioma por bioma, e as que você já achou.'),
    ('tarefas-do-sitio', 'tarefas-do-sitio/',
     'As obras do Sítio Tapiti: o que está em andamento, o que mudou e o que vem depois.'),
    ('calendario', 'calendario/',
     'Datas do Sítio Tapiti, estações do ano, feriados e fases da lua.'),
    ('lojinha', 'lojinha/',
     'A lojinha do Sítio Tapiti e as formas de apoiar o projeto. Em breve.'),
    ('guia', 'guia/',
     'A lista de todos os lugares do Sítio Tapiti e dos bichos que moram nele.'),
    ('sobre-o-sitio', 'sobre-o-sitio/',
     'O que é o Sítio Tapiti, como ele é feito e os créditos de quem ajudou.'),
    ('termos', 'termos/',
     'Como usar os textos, os desenhos e o código do Sítio Tapiti.'),
    ('privacidade', 'privacidade/',
     'O que o Sítio Tapiti guarda no seu navegador e o que ele não coleta.'),
    ('fale-comigo', 'fale-comigo/',
     'Contato da Gabriela e o Correio da Matilde, a newsletter do Sítio Tapiti.'),
]
PAGINAS = [{'id': i, 'endereco': e, 'descricao': d} for i, e, d in _LUGARES]
# Lugar que já tem uma página feita à mão: a seção do index.html só apresenta essa página. Na
# publicação, ela sai, e os links vão direto para o endereço.
JA_TEM_PAGINA = {'meu-quintal': 'meu-quintal/'}
# Quem mostra as aves do Poleiro (a ave do mapa, o Guia e o Caderno) leva uma cópia escondida
# dos cartões delas, para o js/especies/aves-do-poleiro.js.
USA_AS_AVES = ('id="poleiro-ave-mapa"', 'id="lista-especies-bioma"', 'id="caderno-catalogo"')
CORES = RAIZ / 'css' / 'componentes' / 'cores-dos-cantos.css'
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


def ids_de_ancora(trecho, citados):
    """Os ids que servem de endereço: os citados em algum link, as seções, os títulos, os
    details e os <span> das âncoras antigas.

    Ficam de fora os ids que só o JavaScript usa (botões, listas, avisos que mudam na tela).
    """
    return [
        no.atributos['id'] for no in Arvore(trecho).raiz.descendentes()
        if no.atributos.get('id') and (
            no.atributos['id'] in citados or 'subplace' in no.classes
            or ('role' not in no.atributos and no.tag in {'section', 'article', 'details', 'span', *TITULOS})
        )
    ]


def recortar(texto):
    """Tira do HTML os lugares de PAGINAS. Devolve o HTML que sobra e os trechos, por id.

    Os de dentro saem primeiro: assim o Orquidário não fica repetido na página da Estufa.
    """
    trechos = {}
    for id_ in [*JA_TEM_PAGINA, *(p['id'] for p in reversed(PAGINAS))]:
        no = por_id(texto, id_)
        if no is None:
            raise SystemExit(f'Falta o lugar "{id_}" no index.html (scripts/paginas_dos_lugares.py).')
        trechos[id_] = texto[no.inicio : no.fim]
        texto = texto[: no.inicio].rstrip('\n') + '\n' + texto[no.fim :].lstrip('\n')
    return texto, trechos


def enderecos_das_ancoras(trechos, citados=()):
    """Para cada id que saiu da página inicial, o endereço novo a partir da raiz do site."""
    novos = dict(JA_TEM_PAGINA)
    for pagina in PAGINAS:
        for id_ in ids_de_ancora(trechos[pagina['id']], citados):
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

    # Só dentro das tags: um exemplo de código mostrado na página (&lt;a href="…"&gt;) não muda.
    atributos = re.compile(r'(?<=\s)(href|src|action)="([^"]*)"')
    return re.sub(r'<[a-z][^>]*>', lambda tag: atributos.sub(ajustar, tag[0]), texto)


def bloco_de_dados(subir, novos):
    """O <script> de dados (não é código: o navegador só guarda) lido pelo js/enderecos.js."""
    dados = {'raiz': subir or './', 'ancoras': novos}
    conteudo = json.dumps(dados, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    return f'<script type="application/json" id="paginas-do-sitio">{conteudo}</script>\n'


def aves_escondidas(texto, trecho_do_poleiro):
    """Os cartões das aves num <template>, só para as páginas que precisam deles."""
    if not any(marca in texto for marca in USA_AS_AVES):
        return ''
    cartoes = re.findall(r'<article class="garden-note" data-ave-bioma=.*?</article>', trecho_do_poleiro, re.S)
    return '<template id="aves-do-poleiro">\n' + '\n'.join(cartoes) + '\n</template>\n'


def cores_dos_lugares():
    """A cor de cada lugar (--place-color), lida do css/componentes/cores-dos-cantos.css."""
    regra = r'#([a-z-]+)(?:,[^{]*)?\s*\{\s*--place-color:\s*(#[0-9a-f]+)'
    return dict(re.findall(regra, CORES.read_text(encoding='utf-8')))


def colorir_menu(texto):
    """Dá a cada link do menu a cor do lugar. No Live Server, quem faz isso é o js/layout/menu.js,
    que lê a cor da seção; aqui, a seção está em outra página."""
    cores = cores_dos_lugares()
    menu = por_id(texto, 'site-menu')
    dentro = re.sub(
        r' data-ancora="([^"]+)"',
        lambda m: m[0] + (f' style="--place-color:{cores[m[1]]}"' if m[1] in cores else ''),
        texto[menu.inicio : menu.fim],
    )
    return texto[: menu.inicio] + dentro + texto[menu.fim :]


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
    # O Guia vem escondido (hidden) no index.html, para não piscar antes do JavaScript.
    trecho = trecho[:abertura].replace(' hidden>', '>') + '\n<a class="back-link" href="#entrada">← Voltar ao mapa</a>' + trecho[abertura:]

    # Os links de dentro do lugar para ele mesmo continuam com #; os do cabeçalho, do menu e do
    # rodapé levam sempre ao endereço completo.
    subir = '../' * pagina['endereco'].count('/')
    trecho = trocar_links(trecho, novos, subir, set(ids_de(trecho)), eh_pagina=True)
    molde = trocar_links(molde, novos, subir, eh_pagina=True)

    # Dentro do <main> ficam o título invisível do site, o lugar, o rodapé e as janelas das fichas
    # (a dos livros, só na Biblioteca).
    principal = procurar(molde, lambda n: n.tag == 'main')
    ficam = [
        procurar(molde, lambda n: n.tag == 'h1'),
        None,
        procurar(molde, lambda n: 'rodape' in n.classes),
        por_id(molde, 'ficha-especie'),
    ]
    if 'data-cena="biblioteca"' in trecho:
        ficam.append(por_id(molde, 'ficha-livro'))
    miolo = '\n'.join(trecho if no is None else molde[no.inicio : no.fim] for no in ficam)
    texto = molde[: principal.fim_da_abertura] + '\n' + miolo + '\n' + molde[principal.inicio_do_fechamento :]
    for classe in SO_DO_MAPA:
        no = procurar(texto, lambda n: classe in n.classes)
        texto = texto[: no.inicio] + texto[no.fim :]

    titulo = f'{titulo_de(trecho)} · Sítio Tapiti'
    # O "Pular para o conteúdo" leva ao lugar, e não de volta para a página inicial.
    texto = texto.replace(f'<a class="skip" href="{subir}#entrada">', f'<a class="skip" href="#{pagina["id"]}">', 1)
    texto = re.sub(r'<title>.*?</title>', lambda _: f'<title>{html.escape(titulo)}</title>', texto, count=1, flags=re.S)
    # Um lugar "em breve" ainda não tem o que mostrar: os buscadores esperam ele abrir.
    futuro = Arvore(trecho).raiz.filhos[0].atributos.get('data-status') == 'futuro'
    texto = re.sub(
        r'<meta name="description" content="[^"]*">',
        lambda _: f'<meta name="description" content="{html.escape(pagina["descricao"])}">\n'
                  f'<meta property="og:title" content="{html.escape(titulo)}">'
                  + ('\n<meta name="robots" content="noindex">' if futuro else ''),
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
    # E também no menu de baixo, do celular.
    depois = depois.replace(f'data-ancora="{pagina["id"]}"><span aria-hidden', f'data-ancora="{pagina["id"]}" aria-current="page"><span aria-hidden')
    texto = colorir_menu(antes + dentro + depois)
    extras = aves_escondidas(trecho, trechos['poleiro']) + bloco_de_dados(subir, novos)
    return texto.replace('</main>', '</main>\n' + extras, 1)


def separar(destino):
    """Cria as páginas dos lugares na pasta publicada e ajusta os links das outras páginas."""
    inicio = destino / 'index.html'
    original = inicio.read_text(encoding='utf-8')
    molde, trechos = recortar(original)
    novos = enderecos_das_ancoras(trechos, set(re.findall(r'href="#([^"]+)"', original)))
    for pagina in PAGINAS:
        arquivo = destino / pagina['endereco'] / 'index.html'
        if arquivo.exists():
            raise SystemExit(f'O endereço /{pagina["endereco"]} já existe na pasta publicada.')
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_text(montar_pagina(molde, pagina, trechos, novos), encoding='utf-8')
    enderecos = {**{p['id']: p['endereco'] for p in PAGINAS}, **JA_TEM_PAGINA}
    busca = [
        {'endereco': enderecos[id_], 'titulo': titulo_de(trecho), 'texto': texto_limpo(trecho)}
        for id_, trecho in trechos.items()
    ]
    busca.sort(key=lambda item: item['titulo'].casefold())
    (destino / 'busca.json').write_text(json.dumps(busca, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    texto = colorir_menu(trocar_links(molde, novos))
    extras = aves_escondidas(texto, trechos['poleiro']) + bloco_de_dados('', novos)
    inicio.write_text(texto.replace('</main>', '</main>\n' + extras, 1), encoding='utf-8')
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
    enderecos = {**{p['id']: p['endereco'] for p in PAGINAS}, **JA_TEM_PAGINA}
    for id_, endereco in enderecos.items():
        print(f'#{id_}  →  /{endereco}')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
