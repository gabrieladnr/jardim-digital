"""Testes de scripts/montar_publicacao.py: o que vai e o que não vai para a web.

Rode na pasta do repositório:
    python -m unittest discover -s testes
"""
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))
import montar_publicacao  # noqa: E402


class TestesDaPublicacao(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporaria = tempfile.TemporaryDirectory()
        cls.pasta = Path(cls.temporaria.name) / 'publico'
        montar_publicacao.montar(cls.pasta)

    @classmethod
    def tearDownClass(cls):
        cls.temporaria.cleanup()

    def test_o_site_vai(self):
        for nome in ('index.html', '404.html', 'robots.txt', 'css/main.css', 'js/main.js', 'assets/cenas/mapa.svg'):
            with self.subTest(arquivo=nome):
                self.assertTrue((self.pasta / nome).exists())
        self.assertTrue(any((self.pasta / 'biblioteca-da-matilde').glob('*.html')))

    def test_os_bastidores_ficam(self):
        for nome in ('bastidores', 'scripts', 'testes', 'backlog', '.github', 'node_modules', 'README.md', 'AGENTS.md'):
            with self.subTest(arquivo=nome):
                self.assertFalse((self.pasta / nome).exists())
        self.assertEqual(list(self.pasta.glob('*.md')), [])

    def test_comentarios_saem_mas_scripts_ficam(self):
        exemplo = '<p>a</p>\n  <!-- nota interna -->\n<p>b<!-- outra --></p>\n<script>const x = "<!-- fica -->";</script>'
        limpo = montar_publicacao.sem_comentarios(exemplo)
        self.assertEqual(limpo, '<p>a</p>\n<p>b</p>\n<script>const x = "<!-- fica -->";</script>')
        self.assertNotIn('<!--', (self.pasta / 'index.html').read_text(encoding='utf-8'))

    def test_nada_que_o_site_pede_ficou_de_fora(self):
        self.assertEqual(montar_publicacao.conferir(self.pasta), [])


if __name__ == '__main__':
    unittest.main()
