"""Junta os retângulos de pixel art de um SVG em um <path> por cor (#88).

Os desenhos do Sítio (assets/cenas/*.svg) são feitos de milhares de <rect> de um pixel ou
de uma fileira de pixels. Na versão publicada, este script junta os blocos da mesma cor num
só <path>, e a página fica com muito menos elementos, sem mudar o desenho. O arquivo do
repositório continua com os <rect>, fáceis de editar à mão.

Usado por scripts/montar_publicacao.py. A mesma ideia, para os desenhos feitos no
navegador, está em `juntarBlocos()`, em js/especies/desenho-pixel.js.

Regras para não mudar o desenho:
- Só entram <rect> simples: com x, y, width, height e, no máximo, fill, class, opacity e
  fill-opacity. Um <rect> com id, transform, style, aria ou data-* fica como está.
- Juntam-se só blocos com exatamente os mesmos fill, class, opacity e fill-opacity, e só
  entre irmãos (filhos do mesmo elemento).
- A ordem importa quando blocos se sobrepõem: um bloco só entra num path anterior da mesma
  cor se nenhum elemento desenhado entre os dois encostar nele. Senão, começa um path novo.
- O primeiro <rect> filho do <svg> principal fica como está: o CSS do mapa pinta esse
  retângulo com a cor do chão (`.map svg > rect:first-child`).

Uso direto (para testar):
    python scripts/juntar_blocos_svg.py assets/cenas/mapa.svg   # mostra quantos elementos sobram
"""
import sys
from xml.dom import minidom

PERMITIDOS = {'x', 'y', 'width', 'height', 'fill', 'class', 'opacity', 'fill-opacity'}
ESTILO = ('fill', 'class', 'opacity', 'fill-opacity')


def _numero(texto):
    valor = float(texto or 0)
    return int(valor) if valor.is_integer() else valor


def _bloco(el):
    """(x, y, largura, altura) de um <rect> simples, ou None."""
    if el.tagName != 'rect' or any(nome not in PERMITIDOS for nome in el.attributes.keys()):
        return None
    try:
        return tuple(_numero(el.getAttribute(n)) for n in ('x', 'y', 'width', 'height'))
    except ValueError:
        return None


def _encostam(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def _juntar_filhos(doc, pai, proteger_primeiro):
    filhos = [n for n in pai.childNodes if n.nodeType == n.ELEMENT_NODE]
    camadas = []  # dicionários {chave, blocos, el, estilo}, na ordem de desenho
    for i, filho in enumerate(filhos):
        bloco = None if (proteger_primeiro and i == 0) else _bloco(filho)
        if bloco is None:
            camadas.append({'chave': None, 'el': filho, 'blocos': None})
            continue
        estilo = tuple(filho.getAttribute(n) if filho.hasAttribute(n) else None for n in ESTILO)
        destino = None
        for camada in reversed(camadas):
            if camada['chave'] == estilo:
                destino = camada
                break
            if camada['blocos'] is None or any(_encostam(b, bloco) for b in camada['blocos']):
                break
        if destino is None:
            destino = {'chave': estilo, 'el': None, 'blocos': []}
            camadas.append(destino)
        destino['blocos'].append(bloco)
    if all(c['el'] is not None for c in camadas):
        return
    for no in list(pai.childNodes):
        if no.nodeType == no.ELEMENT_NODE:
            pai.removeChild(no)
    for camada in camadas:
        if camada['el'] is not None:
            pai.appendChild(camada['el'])
            continue
        caminho = doc.createElement('path')
        # Sem o "z" no fim de cada bloco: o preenchimento fecha a forma sozinho, e o arquivo fica menor.
        caminho.setAttribute('d', ''.join(f'M{x} {y}h{w}v{h}h{-w}' for x, y, w, h in camada['blocos']))
        for nome, valor in zip(ESTILO, camada['chave']):
            if valor is not None:
                caminho.setAttribute(nome, valor)
        pai.appendChild(caminho)


def juntar_blocos(texto):
    """Devolve o texto do SVG com os blocos de mesma cor juntados em paths."""
    doc = minidom.parseString(texto.encode('utf-8'))
    raiz = doc.documentElement
    pilha = [raiz]
    while pilha:
        el = pilha.pop()
        _juntar_filhos(doc, el, proteger_primeiro=el is raiz)
        pilha.extend(n for n in el.childNodes if n.nodeType == n.ELEMENT_NODE and n.tagName != 'path')
    return raiz.toxml() + '\n'


def contar(texto):
    doc = minidom.parseString(texto.encode('utf-8'))
    return len(doc.getElementsByTagName('*')), len(doc.getElementsByTagName('rect'))


if __name__ == '__main__':
    for caminho in sys.argv[1:]:
        antes = open(caminho, encoding='utf-8').read()
        depois = juntar_blocos(antes)
        print(f'{caminho}: {contar(antes)} → {contar(depois)} (elementos, retângulos); '
              f'{len(antes) // 1024} KB → {len(depois) // 1024} KB')
