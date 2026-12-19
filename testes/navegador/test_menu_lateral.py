"""Testes do menu lateral por categorias (#215).

- As categorias são as combinadas: Jogos, Lojinha e Apoiar existem; Dinheiro não existe mais.
- Toda categoria começa fechada e abre ao clicar no nome (também pelo teclado).
- O Banho de Mangueira fica em Jogos, e a Lojinha e o Apoie o Sítio têm categorias próprias.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import unittest

from test_comportamento import SiteNoNavegador

CATEGORIAS = [
    'Começar', 'Sobre mim', 'Textos', 'Projetos meus', 'Recomendações', 'Newsletter',
    'Explorar', 'Jogos', 'Redes', 'Lojinha', 'Apoiar', 'Bastidores',
]


class TestesDoMenuLateral(SiteNoNavegador):
    def grupos(self):
        return self.pagina.evaluate(
            """() => [...document.querySelectorAll('#site-menu > details.side-grupo')].map((d) => ({
                nome: d.querySelector('summary').textContent.trim(),
                aberto: d.open,
                links: [...d.querySelectorAll('a')].map((a) => a.getAttribute('href')),
            }))"""
        )

    def test_categorias_comecam_fechadas(self):
        self.abrir()
        grupos = self.grupos()
        self.assertEqual([g['nome'] for g in grupos], CATEGORIAS)
        self.assertFalse(any(g['aberto'] for g in grupos), 'as categorias deviam começar fechadas')

    def test_lugares_nas_categorias_novas(self):
        self.abrir()
        por_nome = {g['nome']: g['links'] for g in self.grupos()}
        self.assertEqual(por_nome['Jogos'], ['#banho-de-mangueira'])
        self.assertEqual(por_nome['Lojinha'], ['#lojinha'])
        self.assertEqual(por_nome['Apoiar'], ['#apoie'])
        self.assertNotIn('#banho-de-mangueira', por_nome['Explorar'])

    def test_abre_pelo_teclado(self):
        self.abrir()
        self.pagina.locator('#toggle-menu').click()
        nome = self.pagina.locator('#site-menu summary', has_text='Jogos')
        nome.focus()
        self.pagina.keyboard.press('Enter')
        self.assertTrue(self.pagina.evaluate("() => document.querySelectorAll('#site-menu details')[7].open"))
        self.assertTrue(self.pagina.locator('#site-menu a[href="#banho-de-mangueira"]').is_visible())


if __name__ == '__main__':
    unittest.main()
