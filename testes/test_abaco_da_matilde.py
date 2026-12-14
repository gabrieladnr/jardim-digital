"""Testes do ábaco de sementes da Matilde (scripts/gerar_biblioteca.py e o desenho da Toca).

Rodar: python -m unittest discover -s testes
"""
import re
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))

import gerar_biblioteca as gb  # noqa: E402


def ficha(leitura=None, progresso=None):
    """Uma ficha de mentira no formato (arquivo, propriedades, corpo, integral)."""
    props = {}
    if leitura:
        props['leitura'] = leitura
    if progresso is not None:
        props['progresso'] = progresso
    return (Path('ficha.md'), props, '', False)


class AbacoDoLivro(unittest.TestCase):
    def setUp(self):
        self.fichas = [ficha('lido'), ficha('lido'), ficha('lendo', 50), ficha(), ficha('na fila')]

    def test_contagem(self):
        # 2 lidos (100 cada) + 1 lendo pela metade = 250 de 500 → 50%.
        self.assertEqual(gb.contagem_de_leitura(self.fichas), (2, 1, 5, 50))

    def test_uma_semente_por_texto(self):
        html = gb.abaco_do_livro(self.fichas)
        self.assertEqual(html.count('class="abaco-semente'), 5)
        self.assertEqual(html.count('abaco-lida'), 2)
        self.assertEqual(html.count('abaco-lendo'), 1)
        self.assertIn('A Matilde já leu 2 de 5 textos e está lendo 1.', html)

    def test_sementes_lidas_ficam_depois_do_espaco(self):
        html = gb.abaco_do_livro(self.fichas)
        espaco = html.index('abaco-espaco')
        self.assertTrue(all(m.start() > espaco for m in re.finditer('abaco-lida', html)))

    def test_livro_ainda_nao_lido_mostra_zero(self):
        self.assertIn('A Matilde já leu 0 de 3 textos.', gb.abaco_do_livro([ficha(), ficha(), ficha()]))


class AbacoNaToca(unittest.TestCase):
    def test_dez_sementes_por_livro_tematico(self):
        toca = (RAIZ / 'assets' / 'cenas' / 'toca.svg').read_text(encoding='utf-8')
        for livro in range(2, 10):
            with self.subTest(livro=livro):
                self.assertEqual(toca.count(f'class="abaco-semente" data-livro="{livro}"'), 10)

    def test_dados_gerados_cobrem_os_mesmos_livros(self):
        dados = (RAIZ / 'js' / 'dados' / 'leitura-da-matilde.js').read_text(encoding='utf-8')
        self.assertIn('ARQUIVO GERADO', dados)
        self.assertEqual(re.findall(r'livro: (\d+)', dados), [str(n) for n in range(2, 10)])


if __name__ == '__main__':
    unittest.main()
