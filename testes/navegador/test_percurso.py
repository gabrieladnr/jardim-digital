"""Teste de percurso completo: abre cada lugar do site em todas as combinações.

Para cada largura de tela (360, 768 e 1280 px), cada bioma (Caatinga, Cerrado e Mata
Atlântica) e cada modo (Diurno e Noturno), o teste:
- abre o site e visita, pelo endereço (#id), cada lugar e cada lugar de dentro;
- confere que o lugar aparece na tela;
- confere que a página não fica mais larga que a tela (nada de rolar para o lado);
- falha se aparecer qualquer erro de JavaScript ou erro no console;
- percorre os primeiros itens com a tecla Tab e confere que o foco aparece (contorno).

São 18 combinações; o navegador visita os lugares sem recarregar a página, então o
teste todo leva cerca de um minuto. Rode na pasta do repositório:
    python -m unittest testes/navegador/test_percurso.py -v
"""
import re
import unittest
from pathlib import Path

from test_comportamento import SiteNoNavegador

RAIZ = Path(__file__).resolve().parents[2]
LARGURAS = (360, 768, 1280)
BIOMAS = ('caatinga', 'cerrado', 'mata')
MODOS = ('day', 'night')
# Seções que não são lugares (a lista de resultados da busca só aparece ao buscar).
FORA = {'search-results'}
TABS = 12  # quantos itens percorrer com o Tab em cada combinação


def lugares():
    """Os ids dos lugares (cards) e dos lugares de dentro (subplaces), na ordem do index.html."""
    html = (RAIZ / 'index.html').read_text(encoding='utf-8')
    html = re.sub(r'<!--.*?-->', '', html, flags=re.S)  # os comentários trazem exemplos de id
    ids = re.findall(r'<(?:section|div) class="(?:card|subplace)"[^>]*\bid="([^"]+)"', html)
    return [i for i in ids if i not in FORA]


VISITAR = """async (id) => {
  location.hash = id;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const el = document.getElementById(id);
  const caixa = el.getBoundingClientRect();
  return {
    visivel: caixa.width > 0 && caixa.height > 0 && getComputedStyle(el).visibility !== 'hidden',
    largura: document.documentElement.scrollWidth,
    tela: window.innerWidth,
  };
}"""

FOCO = """() => {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  // O contorno pode estar no próprio elemento ou na moldura em volta dele (como no mapa).
  const temContorno = (n) => {
    const e = getComputedStyle(n);
    return (e.outlineStyle !== 'none' && parseFloat(e.outlineWidth) > 0) || (e.boxShadow && e.boxShadow !== 'none');
  };
  const visivel = temContorno(el) || (el.parentElement && temContorno(el.parentElement));
  return { nome: el.id || el.className || el.tagName, visivel };
}"""


class TestePercursoCompleto(SiteNoNavegador):
    def combinacao(self, largura, bioma, modo):
        contexto = self.navegador.new_context(viewport={'width': largura, 'height': 900})
        pagina = contexto.new_page()
        erros = []
        pagina.on('pageerror', lambda erro: erros.append(f'JS: {erro}'))
        pagina.on('console', lambda m: erros.append(f'console: {m.text}') if m.type == 'error' else None)
        pagina.add_init_script(
            f"localStorage.setItem('sitio-bioma', '{bioma}'); localStorage.setItem('sitio-modo', '{modo}');"
        )
        pagina.goto(self.base + 'index.html')
        pagina.wait_for_function("document.querySelectorAll('.map .especie-marca').length > 0")
        problemas = []
        for id_ in lugares():
            r = pagina.evaluate(VISITAR, id_)
            if not r['visivel']:
                problemas.append(f'#{id_} não aparece')
            if r['largura'] > r['tela'] + 1:
                problemas.append(f'#{id_} mais larga que a tela ({r["largura"]} px em {r["tela"]} px)')
        # Foco visível: volta ao começo e percorre os primeiros itens com o Tab.
        pagina.evaluate("location.hash = ''; window.scrollTo(0, 0); document.activeElement.blur()")
        for _ in range(TABS):
            pagina.keyboard.press('Tab')
            foco = pagina.evaluate(FOCO)
            if foco and not foco['visivel']:
                problemas.append(f'foco sem contorno em {foco["nome"]}')
        contexto.close()
        return problemas + erros

    def test_todos_os_lugares_em_todas_as_combinacoes(self):
        self.assertGreater(len(lugares()), 30)
        for largura in LARGURAS:
            for bioma in BIOMAS:
                for modo in MODOS:
                    with self.subTest(largura=largura, bioma=bioma, modo=modo):
                        self.assertEqual(self.combinacao(largura, bioma, modo), [])


if __name__ == '__main__':
    unittest.main()
