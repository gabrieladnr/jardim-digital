"""Testes do mapa pelo teclado (#89): uma parada do Tab, setas, Home e End.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador

NO_MAPA = "!!document.activeElement.closest('.map')"
NOME = "(document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim()"


class TestesDoTecladoNoMapa(SiteNoNavegador):
    def entrar_no_mapa(self):
        self.abrir()
        self.pagina.focus('.skip-mapa')
        self.pagina.keyboard.press('Tab')
        self.assertTrue(self.pagina.evaluate(NO_MAPA), 'o Tab depois do atalho deveria entrar no mapa')

    def test_o_mapa_e_uma_parada_so_do_tab(self):
        self.abrir()
        self.pagina.wait_for_timeout(300)
        no_tab = self.pagina.evaluate("""() => [...document.querySelectorAll('.map a[href], .map button, .map [tabindex]')]
            .filter((el) => el.tabIndex >= 0 && el.getClientRects().length).length""")
        self.assertEqual(no_tab, 1)

    def test_setas_andam_e_tab_sai(self):
        self.entrar_no_mapa()
        primeiro = self.pagina.evaluate(NOME)
        self.pagina.keyboard.press('ArrowRight')
        self.assertTrue(self.pagina.evaluate(NO_MAPA))
        self.assertNotEqual(self.pagina.evaluate(NOME), primeiro)
        self.pagina.keyboard.press('End')
        ultimo = self.pagina.evaluate(NOME)
        self.pagina.keyboard.press('Home')
        self.assertEqual(self.pagina.evaluate(NOME), primeiro)
        self.assertNotEqual(ultimo, primeiro)
        self.pagina.keyboard.press('Tab')
        self.assertFalse(self.pagina.evaluate(NO_MAPA), 'o Tab deveria sair do mapa')

    def test_tab_volta_ao_ultimo_ponto_escolhido(self):
        self.entrar_no_mapa()
        self.pagina.keyboard.press('ArrowDown')
        escolhido = self.pagina.evaluate(NOME)
        self.pagina.keyboard.press('Tab')
        self.pagina.keyboard.press('Shift+Tab')
        self.assertEqual(self.pagina.evaluate(NOME), escolhido)

    def test_trocar_de_bioma_mantem_uma_parada(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.pagina.wait_for_timeout(300)
        no_tab = self.pagina.evaluate("""() => [...document.querySelectorAll('.map a[href], .map button, .map [tabindex]')]
            .filter((el) => el.tabIndex >= 0 && el.getClientRects().length).length""")
        self.assertEqual(no_tab, 1)

    def test_atalho_leva_ao_guia_dos_lugares(self):
        self.abrir()
        self.pagina.focus('.skip-mapa')
        self.pagina.keyboard.press('Enter')
        self.pagina.wait_for_selector('#guia:not([hidden])')


if __name__ == '__main__':
    unittest.main()
