"""Testes dos fichários com miniatura no navegador (#242, #205 e #208).

Confere que o Apiário, o Jardim Seco, o Banco de Sementes, o Orquidário e o Borboletário
mostram cartões com miniatura, nome e nome científico; que os fichários por bioma mudam
com o bioma; que o Borboletário mostra os três biomas sempre; e que o cartão abre a ficha.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador


class TestesDoFichario(SiteNoNavegador):
    def cartoes(self, seletor):
        return self.pagina.locator(f'{seletor} .cartao-especie')

    def test_cada_lugar_tem_cartoes_com_miniatura(self):
        self.abrir()
        for seletor in ('#apiario-fichas', '#jardim-seco .fichario', '#banco-de-sementes .fichario',
                        '#orquidario-fichario', '#borboletario'):
            cartoes = self.cartoes(seletor)
            self.assertGreater(cartoes.count(), 0, seletor)
            for i in range(cartoes.count()):
                cartao = cartoes.nth(i)
                self.assertEqual(cartao.locator('.cartao-especie-desenho svg').count(), 1, seletor)
                self.assertTrue(cartao.locator('strong').text_content().strip(), seletor)
                self.assertTrue(cartao.locator('i').text_content().strip(), seletor)

    def test_fichario_por_bioma_muda_com_o_bioma(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        seco = self.pagina.locator('#jardim-seco .fichario').text_content()
        self.assertIn('Mandacaru', seco)
        self.assertIn('Jandaíra', self.pagina.locator('#apiario-fichas').text_content())
        self.pagina.select_option('#bioma-sitio', 'mata')
        self.assertIn('Flor-de-maio', self.pagina.locator('#jardim-seco .fichario').text_content())
        self.assertIn('Pau-brasil', self.pagina.locator('#banco-de-sementes .fichario').text_content())

    def test_borboletario_e_orquidario_mostram_os_tres_biomas(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertEqual(self.cartoes('#borboletario').count(), 6)
        self.assertEqual(self.cartoes('#orquidario-fichario').count(), 13)
        self.assertIn('Morfo-branca', self.pagina.locator('#borboletario').text_content())

    def test_cartao_abre_a_ficha(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#borboletario'")
        self.cartoes('#borboletario').first.click()
        self.pagina.wait_for_function("document.getElementById('ficha-especie').open", timeout=3000)


if __name__ == '__main__':
    unittest.main()
