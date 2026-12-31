"""Testes das páginas do Meu Quintal (meu-quintal/), feitas à mão.

- A moldura (menu, avisos e botões do alto) é a mesma nas quatro páginas.
- O menu marca a página certa, e todo endereço relativo leva a um arquivo que existe.
    python -m unittest discover -s testes -v
"""
import re
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
QUINTAL = RAIZ / 'meu-quintal'
PAGINAS = {'hoje': '', 'colheitas': 'colheitas', 'cesta': 'cesta', 'ajustes': 'ajustes'}


def endereco_no_site(pasta, alvo):
    """Um endereço da página, contado a partir da raiz: '../cesta/' vira 'meu-quintal/cesta'."""
    caminho, _, ancora = alvo.partition('#')
    destino = (pasta / caminho).resolve().relative_to(RAIZ)
    return f'{destino.as_posix()}#{ancora}' if ancora else destino.as_posix()


class TestesDasPaginasDoQuintal(unittest.TestCase):
    def setUp(self):
        self.textos = {nome: (QUINTAL / pasta / 'index.html').read_text(encoding='utf-8')
                       for nome, pasta in PAGINAS.items()}

    def test_a_moldura_e_igual_nas_quatro(self):
        molduras = {}
        for nome, texto in self.textos.items():
            moldura = re.search(r'<!-- MOLDURA.*?<!-- FIM DA MOLDURA -->', texto, re.S).group()
            moldura = re.sub(r'href="([^"]+)"',
                             lambda m: f'href="{endereco_no_site(QUINTAL / PAGINAS[nome], m[1])}"', moldura)
            # O que muda de propósito: a página marcada no menu, o título e a linha da planilha,
            # que não existe em Ajustes porque lá ela tem uma caixa inteira.
            moldura = moldura.replace(' aria-current="page"', '')
            moldura = re.sub(r'<main id="conteudo" tabindex="-1">.*?(?=<p id="sessao-agora")', '', moldura, flags=re.S)
            molduras[nome] = re.sub(r'<p id="planilha-agora".*?</p>\n', '', moldura)
        for nome, moldura in molduras.items():
            self.assertEqual(moldura, molduras['hoje'], f'a moldura de {nome} está diferente da página Hoje')

    def test_o_menu_marca_a_pagina_certa(self):
        for nome, texto in self.textos.items():
            with self.subTest(pagina=nome):
                self.assertIn(f'data-pagina="{nome}"', texto)
                marcada = re.findall(r'aria-current="page"><span[^>]*>[^<]*</span> ([^<]+)<', texto)
                self.assertEqual([m.lower() for m in marcada], [nome])
                self.assertEqual(texto.count('<h1'), 1)

    def test_os_enderecos_existem(self):
        for nome, texto in self.textos.items():
            pasta = QUINTAL / PAGINAS[nome]
            for alvo in re.findall(r'(?:href|src)="([^"]+)"', texto):
                if alvo.startswith('https:'):
                    continue
                caminho, _, ancora = alvo.partition('#')
                arquivo = (pasta / caminho).resolve() if caminho else pasta / 'index.html'
                arquivo = arquivo / 'index.html' if arquivo.is_dir() else arquivo
                with self.subTest(pagina=nome, alvo=alvo):
                    self.assertTrue(arquivo.exists())
                    if ancora:
                        self.assertIn(f'id="{ancora}"', arquivo.read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
