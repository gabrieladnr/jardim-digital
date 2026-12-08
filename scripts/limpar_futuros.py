"""Tira o texto de dentro dos lugares futuros, só na versão publicada.

Usado por `scripts/montar_publicacao.py`. Também roda sozinho, para ver o resultado:
    python scripts/limpar_futuros.py            # mostra quantos lugares foram limpos

Por que existe?
No repositório, um lugar que ainda não abriu (data-status="futuro") guarda o
rascunho do que vai ter: listas, cartões "em breve", ideias. Esse rascunho ajuda
a trabalhar, mas não deve ir para a web. Na hora de publicar, cada lugar futuro
fica só com:
  - as âncoras antigas (class="ancora-antiga") e a trilha (class="trilha");
  - o título que traz o selo (<span class="selo">);
  - os elementos marcados com data-resumo (uma linha que explica o lugar);
  - os sublugares futuros de dentro dele, limpos do mesmo jeito.
O resto sai. Cada id que existia no texto retirado vira uma âncora vazia, para
os links que apontam para ele continuarem levando ao lugar certo.

Usa só a biblioteca padrão do Python (html.parser): nada para instalar.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
# Tags que não têm fechamento (<br>, <img>…): terminam na própria abertura.
SEM_FECHAMENTO = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
TITULOS = {'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'dt'}


class No:
    """Um elemento do HTML e onde ele começa e termina no texto original."""

    def __init__(self, tag, atributos, inicio, fim_da_abertura, pai):
        self.tag = tag
        self.atributos = dict(atributos)
        self.inicio = inicio
        self.fim_da_abertura = fim_da_abertura
        self.inicio_do_fechamento = fim_da_abertura
        self.fim = fim_da_abertura
        self.filhos = []
        self.pai = pai

    @property
    def classes(self):
        return (self.atributos.get('class') or '').split()

    @property
    def futuro(self):
        # Placas e links do menu (<a>) também têm data-status, mas só para o visual:
        # quem perde o texto de dentro é o lugar.
        return self.tag != 'a' and self.atributos.get('data-status') == 'futuro'

    def descendentes(self):
        for filho in self.filhos:
            yield filho
            yield from filho.descendentes()


class Arvore(HTMLParser):
    """Lê o HTML e monta a árvore de elementos, guardando as posições no texto."""

    def __init__(self, texto):
        super().__init__(convert_charrefs=False)
        self.texto = texto
        self.inicios_de_linha = [0]
        for linha in texto.splitlines(keepends=True):
            self.inicios_de_linha.append(self.inicios_de_linha[-1] + len(linha))
        self.raiz = No('#raiz', [], 0, 0, None)
        self.pilha = [self.raiz]
        self.feed(texto)
        self.close()
        self.raiz.inicio_do_fechamento = self.raiz.fim = len(texto)

    def posicao(self):
        linha, coluna = self.getpos()
        return self.inicios_de_linha[linha - 1] + coluna

    def handle_starttag(self, tag, atributos):
        inicio = self.posicao()
        no = No(tag, atributos, inicio, inicio + len(self.get_starttag_text()), self.pilha[-1])
        self.pilha[-1].filhos.append(no)
        if tag not in SEM_FECHAMENTO:
            self.pilha.append(no)

    def handle_startendtag(self, tag, atributos):
        inicio = self.posicao()
        no = No(tag, atributos, inicio, inicio + len(self.get_starttag_text()), self.pilha[-1])
        self.pilha[-1].filhos.append(no)

    def handle_endtag(self, tag):
        if tag not in [no.tag for no in self.pilha[1:]]:
            return
        inicio = self.posicao()
        fim = self.texto.index('>', inicio) + 1
        while self.pilha[-1].tag != tag:
            self.pilha.pop()
        no = self.pilha.pop()
        no.inicio_do_fechamento, no.fim = inicio, fim


def fica(filho):
    """Decide se um filho direto de um lugar futuro vai para a versão publicada."""
    if filho.futuro or 'data-resumo' in filho.atributos:
        return True
    if {'ancora-antiga', 'trilha'} & set(filho.classes):
        return True
    return filho.tag in TITULOS and any('selo' in d.classes for d in filho.descendentes())


def limpar(texto):
    """Devolve o HTML com os lugares futuros reduzidos ao título e ao resumo."""
    arvore = Arvore(texto)

    def copiar(no):
        if no.futuro:
            return reduzir(no)
        partes, cursor = [texto[no.inicio : no.fim_da_abertura]], no.fim_da_abertura
        for filho in no.filhos:
            partes += [texto[cursor : filho.inicio], copiar(filho)]
            cursor = filho.fim
        partes.append(texto[cursor : no.fim])
        return ''.join(partes)

    def reduzir(no):
        partes, ids = [texto[no.inicio : no.fim_da_abertura]], []
        for filho in no.filhos:
            if fica(filho):
                partes.append('\n' + (reduzir(filho) if filho.futuro else texto[filho.inicio : filho.fim]))
            else:
                ids += [d.atributos['id'] for d in [filho, *filho.descendentes()] if d.atributos.get('id')]
        for id_ in ids:
            partes.append(f'\n<span id="{id_}" class="ancora-antiga" aria-hidden="true"></span>')
        partes.append('\n' + texto[no.inicio_do_fechamento : no.fim])
        return ''.join(partes)

    raiz = arvore.raiz
    partes, cursor = [], 0
    for filho in raiz.filhos:
        partes += [texto[cursor : filho.inicio], copiar(filho)]
        cursor = filho.fim
    partes.append(texto[cursor:])
    return ''.join(partes)


def problemas_dos_futuros(texto):
    """Lugares futuros sem título com selo ou sem resumo: ficariam vazios na web."""
    problemas = []
    for no in Arvore(texto).raiz.descendentes():
        if not no.futuro:
            continue
        nome = no.atributos.get('id') or no.tag
        filhos = no.filhos
        if not any(f.tag in TITULOS and fica(f) for f in filhos):
            problemas.append(f'o lugar futuro "{nome}" não tem um título com o selo "em breve"')
        if not any('data-resumo' in f.atributos for f in filhos):
            problemas.append(f'o lugar futuro "{nome}" não tem uma linha marcada com data-resumo')
    return problemas


def principal():
    texto = (RAIZ / 'index.html').read_text(encoding='utf-8')
    for problema in problemas_dos_futuros(texto):
        print(' -', problema)
    limpo = limpar(texto)
    futuros = len(re.findall(r'<(?!a )[a-z0-9]+ [^>]*data-status="futuro"', texto))
    print(f'{futuros} lugares futuros; a página publicada fica {len(texto) - len(limpo):,} caracteres menor.')
    return 0


if __name__ == '__main__':
    sys.exit(principal())
