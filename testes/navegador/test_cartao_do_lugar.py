"""Testes do cartão do lugar no celular (#164)
=============================================
No celular, tocar numa placa do mapa abre um balão com o nome, a frase e o botão
"Entrar", em vez de sair do mapa (js/mapa/cartao-do-lugar.js). Com mouse, a placa
continua levando direto ao lugar. O mapa abre com a Casinha na tela e tem o atalho
"Ver como lista".

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -p "test_cartao_do_lugar.py"
"""
import unittest

from test_comportamento import SiteNoNavegador


class TestesDoCartaoDoLugar(SiteNoNavegador):
    def no_celular(self):
        """Troca a página por uma de celular com toque (390 × 844)."""
        self.contexto.close()
        self.contexto = self.navegador.new_context(
            viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True
        )
        self.pagina = self.contexto.new_page()
        self.pagina.on('pageerror', lambda erro: self.erros.append(str(erro)))
        self.abrir()

    def test_toque_na_placa_abre_o_cartao_e_entrar_leva_ao_lugar(self):
        self.no_celular()
        self.pagina.locator('.map .pin[href="#apiario"]').tap()
        cartao = self.pagina.locator('.mapa-cartao')
        cartao.wait_for(state='visible')
        self.assertEqual(self.pagina.evaluate('location.hash'), '')
        self.assertEqual(cartao.locator('.mapa-cartao-nome').inner_text(), 'Apiário')
        self.assertIn('abelhas nativas', cartao.locator('.mapa-cartao-frase').inner_text())
        # O foco vai para o "Entrar", e o balão cabe inteiro na tela.
        self.assertTrue(self.pagina.evaluate("document.activeElement.classList.contains('mapa-cartao-entrar')"))
        caixa = cartao.bounding_box()
        self.assertGreaterEqual(caixa['x'], 0)
        self.assertLessEqual(caixa['x'] + caixa['width'], 390)
        cartao.locator('.mapa-cartao-entrar').tap()
        self.pagina.wait_for_function('location.hash === "#apiario"')
        self.assertTrue(cartao.is_hidden())

    def test_fechar_devolve_o_foco_para_a_placa(self):
        self.no_celular()
        self.pagina.locator('.map .pin[href="#casinha"]').tap()
        self.pagina.locator('.mapa-cartao').wait_for(state='visible')
        self.pagina.locator('.mapa-cartao-fechar').tap()
        self.assertTrue(self.pagina.locator('.mapa-cartao').is_hidden())
        self.assertEqual(self.pagina.evaluate("document.activeElement.getAttribute('href')"), '#casinha')

    def test_mapa_abre_com_a_casinha_na_tela_e_tem_ver_como_lista(self):
        self.no_celular()
        placa = self.pagina.locator('.map .pin[href="#casinha"]').bounding_box()
        self.assertGreaterEqual(placa['x'], 0)
        self.assertLessEqual(placa['x'] + placa['width'], 390)
        lista = self.pagina.locator('.mapa-ver-lista')
        self.assertTrue(lista.is_visible())
        lista.tap()
        self.pagina.wait_for_function('location.hash === "#guia"')

    def test_com_mouse_a_placa_leva_direto_ao_lugar(self):
        self.abrir()
        self.pagina.locator('.map .pin[href="#apiario"]').click(force=True)
        self.pagina.wait_for_function('location.hash === "#apiario"')
        self.assertTrue(self.pagina.locator('.mapa-cartao').is_hidden())


if __name__ == '__main__':
    unittest.main()
