"""Testes dos pontos clicáveis do mapa: tamanho, teclado e toque.

Cada ponto do mapa (placas, plantas e bichos, a ave, a pena e a carta do Poleiro, a toca, a
mangueira e as galinhas) precisa:
- ter pelo menos 24 x 24 px de área de clique (WCAG 2.2, critério 2.5.8),
  contando a área invisível das placas;
- ser alcançado pelo Tab (teclado) e mostrar um contorno ao receber foco;
- receber o toque no meio dele, sem outro desenho por cima.
Roda no computador (1280 px) e no celular (390 px, com toque).

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador

PONTOS = (
    '.map .pin, .map .especie-marca, #poleiro-mapa, #poleiro-ave-mapa, #poleiro-carta, .map svg a.mangueira-link, '
    '.map svg a.galinha-link, #matilde-burrow'
)
# Placas: a área de toque invisível (::after em pontos-clicaveis.css) passa 2 px de cada lado e 4 px em cima e embaixo.
FOLGA_DAS_PLACAS = (4, 8)

MEDIR = """([seletor, folga]) => [...document.querySelectorAll(seletor)]
  .filter((e) => e.getBoundingClientRect().width > 0)
  .map((e, i) => {
    e.scrollIntoView({ block: 'center', inline: 'center' });
    const r = e.getBoundingClientRect();
    const placa = e.classList.contains('pin');
    const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return {
      nome: e.getAttribute('aria-label') || e.textContent.trim().slice(0, 40) || e.id,
      largura: r.width + (placa ? folga[0] : 0),
      altura: r.height + (placa ? folga[1] : 0),
      tab: e.tabIndex,
      tocado: !!topo && (topo === e || e.contains(topo)),
    };
  })"""


class TestesDosPontosDoMapa(SiteNoNavegador):
    def medir(self, largura, celular):
        self.contexto.close()
        self.contexto = self.navegador.new_context(
            viewport={'width': largura, 'height': 900}, is_mobile=celular, has_touch=celular, reduced_motion='reduce'
        )
        self.pagina = self.contexto.new_page()
        self.pagina.on('pageerror', lambda erro: self.erros.append(str(erro)))
        self.abrir()
        return self.pagina.evaluate(MEDIR, [PONTOS, FOLGA_DAS_PLACAS])

    def test_tamanho_teclado_e_toque(self):
        for tela, largura, celular in (('computador', 1280, False), ('celular', 390, True)):
            pontos = self.medir(largura, celular)
            self.assertGreater(len(pontos), 20)
            for ponto in pontos:
                with self.subTest(tela=tela, ponto=ponto['nome']):
                    self.assertGreaterEqual(round(ponto['largura']), 24)
                    self.assertGreaterEqual(round(ponto['altura']), 24)
                    self.assertGreaterEqual(ponto['tab'], 0)
                    self.assertTrue(ponto['tocado'], 'outro desenho está por cima do meio do ponto')

    def test_foco_pelo_teclado_mostra_contorno(self):
        self.abrir()
        for seletor in (
            '.map .pin', '.map .especie-marca', '#poleiro-mapa', '#poleiro-ave-mapa', '#poleiro-carta', '.map svg a.galinha-link'
        ):
            with self.subTest(ponto=seletor):
                self.pagina.locator(seletor).first.focus()
                self.pagina.keyboard.press('Shift')  # o navegador passa a tratar o foco como vindo do teclado
                estilo = self.pagina.evaluate(
                    "(s) => { const c = getComputedStyle(document.querySelector(s)); return [c.outlineStyle, c.outlineWidth]; }",
                    seletor,
                )
                self.assertEqual(estilo[0], 'solid')
                self.assertNotEqual(estilo[1], '0px')

    def test_foco_mostra_a_legenda_com_o_nome(self):
        """No foco, a legenda (js/mapa/legendas.js) aparece com o nome do ponto, sem o title do navegador."""
        self.abrir()
        for seletor in ('.map .especie-marca', '#poleiro-ave-mapa', '#poleiro-carta', '.map svg a.mangueira-link'):
            with self.subTest(ponto=seletor):
                self.pagina.locator(seletor).first.focus()
                legenda = self.pagina.evaluate(
                    "(s) => { const l = document.querySelector('.mapa-legenda'); const p = document.querySelector(s);"
                    " return [l.hidden, l.textContent, p.hasAttribute('title')]; }",
                    seletor,
                )
                self.assertFalse(legenda[0], 'a legenda devia aparecer')
                self.assertTrue(legenda[1].strip())
                self.assertFalse(legenda[2], 'o title do navegador devia sair')

    def test_livro_da_matilde_aparece_e_leva_ao_manuscrito(self):
        """Com a Matilde fora da toca, o livrinho dela aparece, mostra a legenda no foco e leva ao Manuscrito 0."""
        self.abrir()
        livro = self.pagina.locator('#matilde-read')
        self.assertEqual(livro.get_attribute('visibility'), 'hidden')
        self.pagina.locator('#matilde-burrow').click()
        self.assertEqual(livro.get_attribute('visibility'), 'visible')
        livro.focus()
        texto = self.pagina.evaluate("() => document.querySelector('.mapa-legenda').textContent")
        self.assertIn('Manuscrito 0', texto)
        self.assertTrue(livro.get_attribute('href').endswith('livro-0-manuscrito-da-matilde.html'))
        caixa = livro.bounding_box()
        self.assertGreaterEqual(round(caixa['width']), 24)
        self.assertGreaterEqual(round(caixa['height']), 24)

    def test_desenho_do_lugar_mostra_a_placa_e_leva_ao_lugar(self):
        """Com mouse, passar pelo desenho da Oficina mostra a placa; o clique leva ao lugar."""
        self.abrir()
        caixa = self.pagina.locator('svg[viewBox="0 0 900 650"]').bounding_box()
        escala = caixa['width'] / 900
        x, y = caixa['x'] + 330 * escala, caixa['y'] + 250 * escala
        self.pagina.mouse.move(x, y)
        ativas = self.pagina.evaluate("() => [...document.querySelectorAll('.pin-ativa')].map((p) => p.textContent)")
        self.assertEqual(ativas, ['Oficina'])
        self.pagina.mouse.click(x, y)
        self.assertEqual(self.pagina.evaluate('() => location.hash'), '#oficina')


if __name__ == '__main__':
    unittest.main()
