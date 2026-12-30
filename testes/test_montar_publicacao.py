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

    def test_comentario_com_codigo_na_mesma_linha_nao_leva_o_codigo(self):
        # O mapa.svg começa assim: o comentário termina na mesma linha da tag <svg>.
        exemplo = '<!-- cabeçalho\n     do mapa --><svg viewBox="0 0 9 6">\n<rect/>\n<!-- outro -->\n<g/></svg>\n'
        limpo = montar_publicacao.sem_comentarios(exemplo)
        self.assertIn('<svg viewBox="0 0 9 6">', limpo)
        self.assertIn('<rect/>', limpo)
        self.assertNotIn('<!--', limpo)

    def test_css_publicado_sai_sem_comentarios_e_com_as_mesmas_regras(self):
        exemplo = '/* a galinha-d\'angola */\na { color: red; } /* nota\n longa */\n\nb::after {\n  content: "/* fica */";\n}\n'
        self.assertEqual(montar_publicacao.css_sem_comentarios(exemplo),
                         'a { color: red; }\nb::after {\n  content: "/* fica */";\n}\n')
        for origem in (RAIZ / 'css').rglob('*.css'):
            publicado = self.pasta / origem.relative_to(RAIZ)
            if not publicado.exists():
                continue  # css/dev só vai na versão dev
            with self.subTest(arquivo=origem.name):
                texto = publicado.read_text(encoding='utf-8')
                self.assertNotIn('/*', texto)
                self.assertEqual(texto.count('{'), texto.count('}'))

    def test_as_cenas_publicadas_comecam_pela_tag_svg(self):
        for cena in (RAIZ / 'assets' / 'cenas').glob('*.svg'):
            limpo = montar_publicacao.sem_comentarios(cena.read_text(encoding='utf-8'))
            self.assertIn('<svg', limpo.split('>', 1)[0] + '>', f'{cena.name} perdeu a tag <svg> ao tirar comentários')

    def test_nada_que_o_site_pede_ficou_de_fora(self):
        self.assertEqual(montar_publicacao.conferir(self.pasta), [])


if __name__ == '__main__':
    unittest.main()


class TestesDaVersaoDev(unittest.TestCase):
    """A versão dev (prévias da Cloudflare) leva as faixas de revisão; a publicada, não."""

    @classmethod
    def setUpClass(cls):
        cls.temporaria = tempfile.TemporaryDirectory()
        cls.publicada = Path(cls.temporaria.name) / 'publicada'
        cls.dev = Path(cls.temporaria.name) / 'dev'
        montar_publicacao.montar(cls.publicada)
        montar_publicacao.montar(cls.dev, dev=True)

    @classmethod
    def tearDownClass(cls):
        cls.temporaria.cleanup()

    def test_a_publicada_nao_tem_nada_da_dev(self):
        for pasta in montar_publicacao.SO_DEV:
            with self.subTest(pasta=pasta):
                self.assertFalse((self.publicada / pasta).exists())
        for pagina in self.publicada.rglob('*.html'):
            self.assertNotIn('data-so-dev', pagina.read_text(encoding='utf-8'), pagina.name)
        self.assertEqual(montar_publicacao.conferir(self.publicada), [])

    def test_a_dev_tem_as_faixas_e_pede_para_nao_indexar(self):
        self.assertTrue((self.dev / 'js' / 'dev' / 'revisao.js').exists())
        self.assertTrue((self.dev / 'dev' / 'revisao.json').exists())
        self.assertIn('data-so-dev', (self.dev / 'index.html').read_text(encoding='utf-8'))
        self.assertIn('Disallow: /', (self.dev / 'robots.txt').read_text(encoding='utf-8'))
        self.assertIn('X-Robots-Tag: noindex', (self.dev / '_headers').read_text(encoding='utf-8'))
        self.assertEqual(montar_publicacao.conferir(self.dev, dev=True), [])

    def test_a_branch_decide_a_versao(self):
        import os
        from unittest import mock

        casos = {'': False, 'main': False, 'codigo/qualquer': True}
        for branch, esperado in casos.items():
            with self.subTest(branch=branch), mock.patch.dict(os.environ, {'CF_PAGES_BRANCH': branch}):
                self.assertEqual(montar_publicacao.eh_dev(False), esperado)
        for branch, esperado in casos.items():
            with self.subTest(workers=branch), mock.patch.dict(os.environ, {'WORKERS_CI_BRANCH': branch, 'CF_PAGES_BRANCH': ''}):
                self.assertEqual(montar_publicacao.eh_dev(False), esperado)
        self.assertTrue(montar_publicacao.eh_dev(True))
