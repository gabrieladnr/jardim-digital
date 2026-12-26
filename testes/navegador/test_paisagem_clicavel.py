"""Testes da paisagem clicável de cada bioma (#219).

- Cada bioma mostra os seus pontos, e trocar de bioma troca os pontos.
- Clicar num ponto abre a ficha, com o nome certo; o barro do açude mostra o rótulo próprio.
- Os pontos têm nome para o leitor de tela e pelo menos 24 × 24 px.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador

NOMES = "() => [...document.querySelectorAll('.map .paisagem-clicavel .paisagem-ponto')].map((b) => b.dataset.legenda)"


class TestesDaPaisagemClicavel(SiteNoNavegador):
    def test_cada_bioma_tem_os_seus_pontos(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        # O capim-dourado aparece duas vezes: no Quintal e na beira da lagoa.
        self.assertEqual(self.pagina.evaluate(NOMES), ['Cupinzeiro', 'Capim-dourado', 'Capim-dourado', 'Buriti'])
        self.pagina.select_option('#bioma-sitio', 'mata')
        self.assertEqual(self.pagina.evaluate(NOMES), ['Bromélia', 'Samambaiaçu'])

    def test_ponto_abre_a_ficha(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.pagina.locator('.paisagem-ponto[data-legenda="Macambira"]').click()
        self.assertEqual(self.pagina.locator('#ficha-nome').text_content(), 'Macambira')
        self.assertEqual(self.pagina.locator('#ficha-cientifico').text_content(), 'Bromelia laciniosa')
        self.pagina.keyboard.press('Escape')
        self.pagina.locator('.paisagem-ponto[data-legenda="Barro rachado do açude"]').click()
        self.assertEqual(self.pagina.locator('#ficha-categoria').text_content(), 'Caatinga · Paisagem da seca')

    def test_tamanho_e_nome(self):
        self.abrir()
        for bioma in ('caatinga', 'cerrado', 'mata'):
            # O seletor de bioma só aparece na tela larga; a medida é feita nas duas.
            self.pagina.set_viewport_size({'width': 1280, 'height': 900})
            self.pagina.select_option('#bioma-sitio', bioma)
            for largura in (1280, 390):
                self.pagina.set_viewport_size({'width': largura, 'height': 900})
                medidas = self.pagina.evaluate(
                    """() => [...document.querySelectorAll('.map .paisagem-ponto')].map((b) => {
                      const r = b.getBoundingClientRect();
                      return [b.getAttribute('aria-label'), r.width, r.height];
                    })"""
                )
                for nome, w, h in medidas:
                    self.assertTrue(nome and nome.endswith('abrir a ficha'), nome)
                    self.assertGreaterEqual(min(w, h), 24, f'{nome} em {largura}px: {w:.0f} × {h:.0f}')


if __name__ == '__main__':
    unittest.main()
