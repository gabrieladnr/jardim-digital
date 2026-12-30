"""Testes das páginas próprias dos lugares na versão publicada (#244).

- Um link antigo (#estufa) leva à página nova, e o botão Voltar não prende a pessoa nela.
- A placa do mapa e o desenho levam a /estufa/; de lá, a cena leva ao Orquidário.
- Fichas, bioma e modo funcionam, e o que foi achado conta no Caderno da página inicial.
- A busca acha os lugares que saíram da inicial, a partir de qualquer página.
- No celular, Bioma e Modo ficam no menu, e a página não rola para os lados.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from test_comportamento import SiteNoNavegador
from test_publicacao_leve import servir

RAIZ = Path(__file__).resolve().parents[2]


class TestesDasPaginasDosLugares(SiteNoNavegador):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._temporaria = tempfile.TemporaryDirectory()
        publico = Path(cls._temporaria.name) / 'publico'
        subprocess.run([sys.executable, str(RAIZ / 'scripts' / 'montar_publicacao.py'), '--pasta', str(publico)],
                       check=True, capture_output=True)
        cls._srv, cls.base = servir(publico)

    @classmethod
    def tearDownClass(cls):
        cls._srv.shutdown()
        cls._srv.server_close()
        cls._temporaria.cleanup()
        super().tearDownClass()

    def ir(self, caminho):
        self.pagina.goto(self.base + caminho)
        self.pagina.wait_for_load_state('networkidle')

    def esperar(self, caminho):
        self.pagina.wait_for_url(self.base + caminho)

    def test_links_antigos_levam_a_pagina_nova(self):
        casos = {'#estufa': 'estufa/', '#orquidario': 'estufa/orquidario/', '#sementes': 'estufa/#sementes',
                 'estufa/#orquidario': 'estufa/orquidario/'}
        for antigo, novo in casos.items():
            with self.subTest(antigo=antigo):
                self.pagina.goto('about:blank')
                self.pagina.goto(self.base + antigo)
                self.esperar(novo)

    def test_voltar_depois_de_um_link_antigo(self):
        self.ir('')
        self.pagina.evaluate("location.hash = '#estufa'")
        self.esperar('estufa/')
        self.pagina.go_back()
        self.esperar('')

    def test_do_mapa_a_estufa_e_ao_orquidario(self):
        self.abrir()
        self.assertEqual(self.pagina.locator('.pin[data-ancora="estufa"]').count(), 1)
        self.pagina.locator('.pin[data-ancora="estufa"]').evaluate('(p) => p.click()')
        self.esperar('estufa/')
        self.pagina.wait_for_selector('.estufa-cena .orquidario-planta')
        porta = self.pagina.locator('.estufa-cena a.estufa-alvo').first
        self.assertEqual(porta.get_attribute('href'), '../estufa/orquidario/')
        self.pagina.locator('.estufa-portas a').first.click()
        self.esperar('estufa/orquidario/')
        self.assertEqual(self.pagina.locator('#orquidario-fichario .fichario-cartao, #orquidario-fichario button').count() >= 13, True)
        self.pagina.locator('.back-link').click()
        self.pagina.wait_for_selector('.map > svg')

    def test_ficha_bioma_e_caderno(self):
        self.ir('estufa/')
        self.pagina.wait_for_selector('.estufa-cena .orquidario-planta')
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertEqual(self.html('biome'), 'cerrado')
        cartoes = self.pagina.locator('[data-borboletas] button')
        self.assertEqual(cartoes.count(), 6)
        cartoes.first.click()
        self.assertTrue(self.ficha_aberta())
        self.pagina.keyboard.press('Escape')
        achados = self.pagina.evaluate("Object.entries(localStorage).filter(([c]) => c.includes('achados')).length")
        self.assertEqual(achados, 1)
        self.pagina.select_option('#modo-sitio', 'night')
        self.ir('estufa/orquidario/')
        self.assertEqual((self.html('biome'), self.html('mode')), ('cerrado', 'night'))

    def test_busca_a_partir_de_qualquer_pagina(self):
        for inicio in ('', 'estufa/orquidario/'):
            with self.subTest(inicio=inicio or 'inicial'):
                self.ir(inicio)
                self.pagina.fill('#query', 'orquideas da prateleira')
                self.pagina.keyboard.press('Enter')
                resultado = self.pagina.locator('#search-list a', has_text='O Precioso Orquidário')
                resultado.wait_for()
                self.assertNotIn('busca=', self.pagina.url)
                resultado.click()
                self.esperar('estufa/orquidario/')

    def test_celular(self):
        self.pagina.set_viewport_size({'width': 360, 'height': 760})
        for caminho in ('estufa/', 'estufa/orquidario/'):
            with self.subTest(pagina=caminho):
                self.ir(caminho)
                self.assertTrue(self.pagina.locator('#bioma-sitio').evaluate("(s) => !!s.closest('.menu-faixa')"))
                sobra = self.pagina.evaluate('document.documentElement.scrollWidth - innerWidth')
                self.assertLessEqual(sobra, 0)
                self.pagina.click('#toggle-menu')
                self.assertTrue(self.pagina.locator('#site-menu a[aria-current="page"]').is_visible())


if __name__ == '__main__':
    unittest.main()
