"""Testes do ícone da aba (favicon): a Matilde pequena, em assets/icones/.

Toda página do site (index, 404, guia de estilo e Biblioteca da Matilde) pede o
ícone, e os arquivos pedidos existem. Assim o navegador não registra um erro 404
procurando o ícone a cada visita.

Rode na pasta do repositório:
    python -m unittest discover -s testes
"""
import re
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def paginas():
    yield RAIZ / 'index.html'
    yield RAIZ / '404.html'
    yield from sorted((RAIZ / 'bastidores').glob('*.html'))
    yield from sorted((RAIZ / 'biblioteca-da-matilde').rglob('*.html'))


class TestesDoIcone(unittest.TestCase):
    def test_arquivos_existem(self):
        for nome in ('favicon.ico', 'assets/icones/favicon.svg', 'assets/icones/apple-touch-icon.png'):
            with self.subTest(arquivo=nome):
                self.assertTrue((RAIZ / nome).exists())

    def test_toda_pagina_pede_o_icone_e_ele_existe(self):
        for pagina in paginas():
            texto = pagina.read_text(encoding='utf-8')
            links = re.findall(r'<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"', texto)
            with self.subTest(pagina=pagina.relative_to(RAIZ).as_posix()):
                self.assertEqual(len(links), 3)
                for link in links:
                    alvo = RAIZ / link.lstrip('/') if link.startswith('/') else (pagina.parent / link)
                    self.assertTrue(alvo.resolve().exists(), link)


if __name__ == '__main__':
    unittest.main()
