"""Testes do scripts/juntar_blocos_svg.py (blocos da mesma cor juntados num <path>, #88).

Rodar: python -m unittest discover -s testes
"""
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))

from juntar_blocos_svg import contar, juntar_blocos  # noqa: E402

SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">{}</svg>'


def pintar(texto):
    """Pinta o SVG numa grade 10 × 10, na ordem dos elementos, para comparar o resultado."""
    import re
    grade = {}
    for tag in re.findall(r'<(rect|path)\b([^>]*)/>', texto):
        nome, attrs = tag
        cor = re.search(r'fill="([^"]*)"', attrs).group(1)
        if nome == 'rect':
            n = {k: int(v) for k, v in re.findall(r'\b(x|y|width|height)="(\d+)"', attrs)}
            caixas = [(n.get('x', 0), n.get('y', 0), n['width'], n['height'])]
        else:
            d = re.search(r'd="([^"]*)"', attrs).group(1)
            caixas = [tuple(map(int, m)) for m in re.findall(r'M(\d+) (\d+)h(\d+)v(\d+)h-\d+z', d)]
        for x, y, w, h in caixas:
            for i in range(x, x + w):
                for j in range(y, y + h):
                    grade[(i, j)] = cor
    return grade


class TestesDeJuntarBlocos(unittest.TestCase):
    def test_blocos_da_mesma_cor_viram_um_path(self):
        texto = SVG.format('<g><rect x="0" y="0" width="1" height="1" fill="#a"/>'
                           '<rect x="2" y="0" width="1" height="1" fill="#b"/>'
                           '<rect x="4" y="0" width="2" height="1" fill="#a"/></g>')
        resultado = juntar_blocos(texto)
        self.assertEqual(contar(resultado)[1], 0)
        self.assertEqual(resultado.count('<path'), 2)
        self.assertEqual(pintar(texto), pintar(resultado))

    def test_sobreposicao_mantem_a_ordem(self):
        # O 3º bloco (#a) fica por cima do 2º (#b): não pode ir para o path do 1º.
        texto = SVG.format('<g><rect x="0" y="0" width="1" height="1" fill="#a"/>'
                           '<rect x="3" y="3" width="4" height="4" fill="#b"/>'
                           '<rect x="4" y="4" width="1" height="1" fill="#a"/></g>')
        resultado = juntar_blocos(texto)
        self.assertEqual(resultado.count('<path'), 3)
        self.assertEqual(pintar(texto), pintar(resultado))

    def test_rect_com_id_ou_transform_fica_como_esta(self):
        texto = SVG.format('<g><rect id="pato" x="0" y="0" width="1" height="1" fill="#a"/>'
                           '<rect x="2" y="0" width="1" height="1" fill="#a" transform="rotate(5)"/></g>')
        self.assertEqual(contar(juntar_blocos(texto))[1], 2)

    def test_primeiro_rect_do_svg_principal_fica(self):
        # O CSS do mapa pinta o primeiro <rect> filho do <svg> com a cor do chão.
        texto = SVG.format('<rect width="10" height="10" fill="#chao"/><rect x="1" y="1" width="1" height="1" fill="#a"/>')
        resultado = juntar_blocos(texto)
        import re
        self.assertEqual(re.findall(r'<rect\b[^>]*>', resultado).__len__(), 1)
        self.assertIn('#chao', re.search(r'<rect\b[^>]*>', resultado).group(0))
        self.assertEqual(contar(resultado)[1], 1)

    def test_as_cenas_do_site_ficam_mais_leves(self):
        """Cada cena publicada tem menos elementos. (A comparação de pixels das cenas é
        feita no navegador, em testes/navegador/test_publicacao_leve.py.)"""
        for cena in sorted((RAIZ / 'assets' / 'cenas').glob('*.svg')):
            with self.subTest(cena=cena.name):
                antes = cena.read_text(encoding='utf-8')
                depois = juntar_blocos(antes)
                self.assertLess(contar(depois)[0], contar(antes)[0])


if __name__ == '__main__':
    unittest.main()
