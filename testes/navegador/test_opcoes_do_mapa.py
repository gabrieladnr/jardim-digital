"""Testes dos botões do olho (véu), da placa e da flor no cabeçalho (#155, #154 e #344).

- O olho tira e põe o véu, muda o aria-pressed e guarda a escolha no navegador.
- A placa mostra e esconde as placas dos lugares, no computador e no celular, e guarda a escolha.
- A flor tira as plantas soltas, as pistas e as decorações do mapa, do teclado e do leitor de
  tela, mantém os lugares e os bichos, e guarda a escolha.
- Cada botão tem nome para o leitor de tela e mostra a legenda no foco do teclado.
- No celular, com as placas escondidas, o primeiro toque num desenho mostra a placa e o segundo entra.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador

OPACIDADE = "(s) => getComputedStyle(document.querySelector(s)).opacity"


class TestesDasOpcoesDoMapa(SiteNoNavegador):
    def test_olho_tira_e_poe_o_veu(self):
        self.abrir()
        olho = self.pagina.locator('#veu-do-sitio')
        self.assertEqual(olho.get_attribute('aria-pressed'), 'false')
        olho.click()
        self.assertEqual(self.html('veu'), 'tirado')
        self.assertEqual(olho.get_attribute('aria-pressed'), 'true')
        self.pagina.reload()
        self.pagina.wait_for_selector('.map > svg')
        self.assertEqual(self.html('veu'), 'tirado', 'a escolha devia ficar guardada')
        self.pagina.locator('#veu-do-sitio').click()
        self.assertIsNone(self.html('veu'))

    def test_placa_esconde_e_mostra_no_computador(self):
        self.abrir()
        botao = self.pagina.locator('#placas-do-mapa')
        # Com mouse, o padrão é esconder: o botão começa apertado.
        self.assertEqual(botao.get_attribute('aria-pressed'), 'true')
        self.assertEqual(self.pagina.evaluate(OPACIDADE, '.map .pin'), '0')
        botao.click()
        self.assertEqual(self.html('placas'), 'visiveis')
        self.assertEqual(botao.get_attribute('aria-pressed'), 'false')
        self.pagina.wait_for_function("getComputedStyle(document.querySelector('.map .pin')).opacity === '1'")
        self.pagina.reload()
        self.pagina.wait_for_selector('.map > svg')
        self.assertEqual(self.html('placas'), 'visiveis', 'a escolha devia ficar guardada')

    def test_flor_esconde_os_enfeites_e_mantem_os_lugares(self):
        self.abrir()
        a_vista = lambda seletor: self.pagina.evaluate(
            "(s) => [...document.querySelectorAll('.map ' + s)].filter((e) => e.getClientRects().length).length", seletor)
        enfeites = ["[data-tipo='flor']", "[data-tipo='arbusto']", "[data-tipo='florifera']",
                    "[data-tipo='animal']", '.detalhes-mapa', '.paisagem-clicavel']
        ficam = ["[data-tipo='frutifera']", "[data-tipo='hortalica']", "[data-tipo='cacto']",
                 "[data-tipo='erva']", '.lago-morador', '.galinha-link', '#meu-quintal-mapa', '#ruas-mapa', '.pin']
        antes = {s: a_vista(s) for s in enfeites + ficam}
        self.assertTrue(all(antes.values()), antes)
        botao = self.pagina.locator('#enfeites-do-mapa')
        botao.click()
        self.assertEqual(botao.get_attribute('aria-pressed'), 'true')
        for seletor in enfeites:
            self.assertEqual(a_vista(seletor), 0, seletor)
        for seletor in ficam:
            self.assertEqual(a_vista(seletor), antes[seletor], seletor)
        # O Tab continua com uma parada no mapa, e ela está à vista.
        self.pagina.wait_for_function(
            "[...document.querySelectorAll('.map [tabindex=\"0\"]')].some((e) => e.getClientRects().length)")
        # A escolha fica guardada e vale também depois de trocar o bioma.
        self.pagina.reload()
        self.pagina.wait_for_selector('.map .especie-marca', state='attached')
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertEqual(a_vista("[data-tipo='flor']"), 0)
        self.assertFalse(self.pagina.evaluate("document.getElementById('caderno-sem-enfeites').hidden"))
        self.pagina.locator('#enfeites-do-mapa').click()
        self.assertGreater(a_vista("[data-tipo='flor']"), 0)

    def test_nome_e_legenda_no_foco(self):
        self.abrir()
        for seletor, nome in (('#veu-do-sitio', 'Ver o Sítio de verdade'), ('#placas-do-mapa', 'Esconder placas'),
                              ('#enfeites-do-mapa', 'Esconder plantas e enfeites')):
            with self.subTest(botao=seletor):
                botao = self.pagina.locator(seletor)
                self.assertEqual(botao.inner_text().strip().split('\n')[-1], nome)
                botao.focus()
                self.pagina.keyboard.press('Shift')
                self.assertEqual(self.pagina.evaluate(OPACIDADE, f'{seletor} .opcao-legenda'), '1')

    def test_celular_esconde_placas_e_toque_mostra_o_balao(self):
        self.contexto.close()
        self.contexto = self.navegador.new_context(
            viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, reduced_motion='reduce'
        )
        self.pagina = self.contexto.new_page()
        self.pagina.on('pageerror', lambda erro: self.erros.append(str(erro)))
        self.abrir()
        botao = self.pagina.locator('#placas-do-mapa')
        # No celular, o botão mora na faixa presa no alto do menu, junto com Bioma e Modo,
        # só com o ícone; o nome continua no botão para o leitor de tela.
        self.assertEqual(botao.evaluate("(b) => b.closest('#site-menu .menu-faixa') !== null"), True)
        self.pagina.locator('#toggle-menu').tap()
        self.assertTrue(botao.is_visible(), 'o botão da placa devia aparecer no menu do celular')
        self.assertIn('placas', botao.text_content())
        self.assertEqual(botao.get_attribute('aria-pressed'), 'false')
        botao.tap()
        self.assertEqual(self.html('placas'), 'escondidas')
        self.pagina.locator('#toggle-menu').tap()
        self.assertEqual(self.pagina.evaluate(OPACIDADE, '.map .pin'), '0')
        # Toque no desenho da Oficina: mostra a placa e o balão do lugar (#164), sem sair do mapa.
        oficina = self.pagina.locator('#oficina-mapa')
        oficina.scroll_into_view_if_needed()
        caixa = oficina.bounding_box()
        x, y = caixa['x'] + caixa['width'] / 2, caixa['y'] + caixa['height'] / 2
        self.pagina.touchscreen.tap(x, y)
        ativas = self.pagina.evaluate("() => [...document.querySelectorAll('.pin-ativa')].map((p) => p.textContent)")
        self.assertEqual(ativas, ['Oficina'])
        self.assertNotEqual(self.pagina.evaluate('() => location.hash'), '#oficina')
        cartao = self.pagina.locator('.mapa-cartao')
        self.assertTrue(cartao.is_visible())
        self.assertEqual(cartao.locator('.mapa-cartao-nome').inner_text(), 'Oficina')
        # O "Entrar" do balão leva ao lugar.
        cartao.locator('.mapa-cartao-entrar').tap()
        self.pagina.wait_for_function('() => location.hash === "#oficina"')


if __name__ == '__main__':
    unittest.main()
