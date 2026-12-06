"""Compara dois conjuntos de prints do Sítio e mostra o que mudou.

Uso (na pasta do repositório):
    python scripts/comparar_prints.py PASTA_ANTES PASTA_DEPOIS
    python scripts/comparar_prints.py base/prints prints

No GitHub, o workflow `prints.yml` tira os prints do `main` (antes) e os do pull
request (depois) na mesma máquina e roda este script. Assim, uma mudança que não era
para acontecer (um botão que mudou de cor sem querer, um desenho que sumiu) aparece no
comentário do pull request, mesmo que ninguém abra os prints.

O que faz
---------
1. Para cada print que existe nas duas pastas, compara pixel a pixel (com o Pillow).
   Diferenças muito pequenas de cor (até 16 em 255) não contam: o navegador às vezes
   suaviza a borda de uma letra de um jeito um pouco diferente.
2. Conta quantos pixels mudaram. Abaixo de 0,1% da imagem, considera igual.
3. Para cada print que mudou, salva em `PASTA_DEPOIS/diferencas/` uma imagem com três
   partes lado a lado: antes, depois e as diferenças pintadas de magenta.
4. Escreve `PASTA_DEPOIS/comparacao.md`, um resumo em Markdown que o workflow usa no
   comentário, e mostra o mesmo resumo na tela.

O script nunca falha por causa de uma diferença: mudar o visual é muitas vezes o
objetivo do pull request. Ele só avisa, para alguém conferir se a mudança era esperada.
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

TOLERANCIA_DE_COR = 16  # diferença máxima por canal (0 a 255) que ainda conta como igual
LIMITE = 0.001  # fração de pixels diferentes abaixo da qual o print conta como igual
MAGENTA = (255, 0, 200)


def comparar(antes, depois):
    """Devolve (fração de pixels diferentes, máscara das diferenças) de duas imagens."""
    a, b = Image.open(antes).convert('RGB'), Image.open(depois).convert('RGB')
    if a.size != b.size:
        # Tamanhos diferentes (a página ficou mais alta, por exemplo): conta como tudo mudado.
        return 1.0, None, a, b
    diferenca = ImageChops.difference(a, b).convert('L')
    mascara = diferenca.point(lambda v: 255 if v > TOLERANCIA_DE_COR else 0)
    mudados = mascara.histogram()[255]
    return mudados / (a.width * a.height), mascara, a, b


def montar_quadro(a, b, mascara, destino):
    """Salva antes | depois | diferenças (em magenta sobre o depois, esmaecido)."""
    largura, altura = max(a.width, b.width), max(a.height, b.height)
    quadro = Image.new('RGB', (largura * 3, altura), 'white')
    quadro.paste(a, (0, 0))
    quadro.paste(b, (largura, 0))
    fundo = Image.blend(b, Image.new('RGB', b.size, 'white'), 0.6)
    if mascara is not None:
        fundo.paste(Image.new('RGB', b.size, MAGENTA), (0, 0), mascara)
    quadro.paste(fundo, (largura * 2, 0))
    quadro.save(destino)


def resumir(resultados, so_antes, so_depois):
    """Monta o resumo em Markdown."""
    mudaram = [(nome, f) for nome, f in resultados if f >= LIMITE]
    linhas = []
    if not mudaram and not so_antes and not so_depois:
        linhas.append(f'Nenhum print mudou ({len(resultados)} comparados com o `main`).')
    else:
        linhas.append(
            f'**{len(mudaram)} de {len(resultados)} prints mudaram** em relação ao `main`. '
            'Confira se cada mudança era esperada.'
        )
        if mudaram:
            linhas += ['', '| Print | Pixels diferentes |', '| --- | --- |']
            linhas += [f'| `{nome}` | {fracao * 100:.1f}% |' for nome, fracao in mudaram]
            linhas += ['', 'As imagens com antes, depois e as diferenças em magenta estão na pasta `diferencas/`.']
    if so_depois:
        linhas.append(f'\nPrints novos, sem comparação: {", ".join(f"`{n}`" for n in so_depois)}.')
    if so_antes:
        linhas.append(f'\nPrints que deixaram de existir: {", ".join(f"`{n}`" for n in so_antes)}.')
    return '\n'.join(linhas) + '\n'


def main():
    if len(sys.argv) != 3:
        print(__doc__.split('\n\n')[1])
        return 2
    pasta_antes, pasta_depois = Path(sys.argv[1]), Path(sys.argv[2])
    nomes_antes = {p.stem for p in pasta_antes.glob('*.png') if p.stem != 'mosaico'}
    nomes_depois = {p.stem for p in pasta_depois.glob('*.png') if p.stem != 'mosaico'}
    saida = pasta_depois / 'diferencas'
    saida.mkdir(exist_ok=True)
    resultados = []
    for nome in sorted(nomes_antes & nomes_depois):
        fracao, mascara, a, b = comparar(pasta_antes / f'{nome}.png', pasta_depois / f'{nome}.png')
        resultados.append((nome, fracao))
        if fracao >= LIMITE:
            montar_quadro(a, b, mascara, saida / f'{nome}.png')
    resumo = resumir(resultados, sorted(nomes_antes - nomes_depois), sorted(nomes_depois - nomes_antes))
    (pasta_depois / 'comparacao.md').write_text(resumo, encoding='utf-8')
    print(resumo)
    return 0


if __name__ == '__main__':
    sys.exit(main())
