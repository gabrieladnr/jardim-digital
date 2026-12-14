"""Prints do Sítio em várias situações, para revisar uma mudança sem abrir o site.

Uso (na pasta do repositório):
    pip install playwright pillow && playwright install chromium
    python scripts/tirar_prints.py                 # mapa: 3 biomas × 2 modos + celular
    python scripts/tirar_prints.py casinha tarefas-do-sitio   # também esses lugares, em cada situação

O que faz
---------
1. Sobe um servidor local temporário com o site (o mesmo do teste de acessibilidade).
2. Abre o site num navegador sem janela, com bioma e modo já escolhidos e com
   "reduzir movimento" ligado, para as animações não deixarem cada print diferente.
3. Salva um PNG por situação na pasta `prints/` e, se o Pillow estiver
   instalado, junta todos num `prints/mosaico.png` para ver de uma vez.

No GitHub, o workflow `prints.yml` roda este script em cada pull request e deixa
as imagens para baixar num comentário do próprio pull request.
"""
import sys
from pathlib import Path

from verificar_acessibilidade import RAIZ, servidor

PASTA = RAIZ / 'prints'
BIOMAS = ['caatinga', 'cerrado', 'mata']
MODOS = {'day': 'dia', 'night': 'noite'}
TELAS = {'computador': (1280, 900), 'celular': (390, 844)}


def situacoes(lugares):
    """Lista (nome do arquivo, bioma, modo, tela, lugar) de cada print."""
    for lugar in [''] + lugares:
        for bioma in BIOMAS:
            for modo in MODOS:
                yield (f'{lugar or "mapa"}-{bioma}-{MODOS[modo]}-computador', bioma, modo, 'computador', lugar)
        # No celular, um print por bioma (de dia) basta para ver o encaixe da tela.
        for bioma in BIOMAS:
            yield (f'{lugar or "mapa"}-{bioma}-dia-celular', bioma, 'day', 'celular', lugar)


def tirar(endereco_base, lugares):
    from playwright.sync_api import sync_playwright

    PASTA.mkdir(exist_ok=True)
    arquivos = []
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        for nome, bioma, modo, tela, lugar in situacoes(lugares):
            largura, altura = TELAS[tela]
            contexto = navegador.new_context(
                viewport={'width': largura, 'height': altura},
                reduced_motion='reduce',
                is_mobile=tela == 'celular',
                has_touch=tela == 'celular',
            )
            # Guarda bioma e modo antes de a página abrir, como se a pessoa já tivesse escolhido.
            contexto.add_init_script(
                f"localStorage.setItem('sitio-bioma','{bioma}');localStorage.setItem('sitio-modo','{modo}')"
            )
            pagina = contexto.new_page()
            pagina.goto(endereco_base + (f'#{lugar}' if lugar else ''))
            pagina.wait_for_timeout(1000)
            arquivo = PASTA / f'{nome}.png'
            pagina.screenshot(path=str(arquivo))
            arquivos.append(arquivo)
            contexto.close()
        navegador.close()
    return arquivos


def mosaico(arquivos):
    """Junta os prints de computador numa grade, com o nome de cada um em cima."""
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        print('Pillow não instalado: mosaico pulado.')
        return
    computador = [a for a in arquivos if a.stem.endswith('computador')]
    if not computador:
        return
    colunas, escala, legenda = 2, 0.5, 24
    miniaturas = []
    for a in computador:
        img = Image.open(a)
        img = img.resize((int(img.width * escala), int(img.height * escala)))
        miniaturas.append((a.stem, img))
    largura = max(i.width for _, i in miniaturas)
    altura = max(i.height for _, i in miniaturas) + legenda
    linhas = -(-len(miniaturas) // colunas)
    grade = Image.new('RGB', (largura * colunas, altura * linhas), 'white')
    desenho = ImageDraw.Draw(grade)
    for n, (nome, img) in enumerate(miniaturas):
        x, y = (n % colunas) * largura, (n // colunas) * altura
        desenho.text((x + 8, y + 6), nome, fill='black')
        grade.paste(img, (x, y + legenda))
    grade.save(PASTA / 'mosaico.png')


def main():
    lugares = sys.argv[1:]
    with servidor() as endereco:
        arquivos = tirar(endereco, lugares)
    mosaico(arquivos)
    print(f'{len(arquivos)} prints em {PASTA.relative_to(RAIZ)}/')
    return 0


if __name__ == '__main__':
    sys.exit(main())
