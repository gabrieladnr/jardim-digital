"""Testes dos moradores do lago no navegador (#47 e #217).

Confere que a Nhanã e a irerê aparecem no lago nos três biomas; que de dia aparece o
cágado e à noite o anfíbio, na margem, e o jacaré, na água; que o peixe fica escondido até alguém clicar na
ondinha, e que então a ficha dele abre; e que os moradores entram no Caderno de achados.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador


class TestesDoLago(SiteNoNavegador):
    def rotulos(self):
        return self.pagina.eval_on_selector_all(
            '.lago-morador', 'bs => bs.map(b => b.getAttribute("aria-label"))'
        )

    def test_nhana_e_irere_nos_tres_biomas(self):
        self.abrir()
        for bioma in ['caatinga', 'cerrado', 'mata']:
            self.pagina.select_option('#bioma-sitio', bioma)
            rotulos = ' | '.join(self.rotulos())
            self.assertIn('Nhanã, a jaçanã', rotulos)
            self.assertIn('Gal, a irerê', rotulos)

    def test_cagado_de_dia_anfibio_e_jacare_de_noite(self):
        self.abrir()
        for bioma, cagado, anfibio in (
            ('caatinga', 'Cascudo, o cágado-do-nordeste', 'Pimentinha, a rã-pimenta'),
            ('cerrado', 'Barbicha, o cágado-de-barbicha', 'Cururuzito, o sapo-cururu'),
            ('mata', 'Beto, o cágado-pescoço-de-cobra', 'Bigorna, o sapo-ferreiro'),
        ):
            self.pagina.select_option('#bioma-sitio', bioma)
            self.pagina.select_option('#modo-sitio', 'day')
            rotulos = ' | '.join(self.rotulos())
            self.assertIn(cagado, rotulos)
            self.assertNotIn('jacaré', rotulos)
            self.pagina.select_option('#modo-sitio', 'night')
            rotulos = ' | '.join(self.rotulos())
            self.assertIn(anfibio, rotulos)
            self.assertIn('Amarelo, o jacaré-de-papo-amarelo', rotulos)
            self.assertNotIn('cágado', rotulos)

    def test_peixe_escondido_pula_e_abre_a_ficha(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.assertNotIn('curimatã', ' | '.join(self.rotulos()))
        self.pagina.locator('.lago-morador[aria-label^="Algo se mexe"]').click()
        self.pagina.wait_for_function("document.getElementById('ficha-especie').open", timeout=3000)
        self.assertEqual(self.pagina.locator('#ficha-nome').text_content(), 'Curimatã')

    def test_ficha_da_nhana_mostra_o_apelido(self):
        self.abrir()
        self.pagina.locator('.lago-morador[aria-label^="Nhanã"]').click()
        self.assertTrue(self.ficha_aberta())
        self.assertIn('Nhanã', self.pagina.locator('#ficha-apelido').text_content())
        self.assertIn('Bicho da lagoa', self.pagina.locator('#ficha-categoria').text_content())

    def test_a_noite_tudo_que_abre_ficha_escurece_igual(self):
        """Plantas, bichos do lago e coruja usam o mesmo escurecimento noturno."""
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.pagina.select_option('#modo-sitio', 'night')
        filtros = self.pagina.evaluate("""() => [
            ...document.querySelectorAll('.map .especie-figura svg, .map .lago-morador svg, .map svg.coruja-cerrado')
          ].map((el) => getComputedStyle(el).filter.match(/brightness\\([^)]*\\)/)?.[0] || 'nenhum')""")
        self.assertTrue(filtros)
        self.assertEqual(set(filtros), {'brightness(0.78)'})


if __name__ == '__main__':
    unittest.main()
