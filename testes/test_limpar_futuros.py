"""Testes do scripts/limpar_futuros.py e da coerência dos status no index.html.

Rodar: python -m unittest discover -s testes
"""
import re
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))

from limpar_futuros import limpar, problemas_dos_futuros  # noqa: E402

EXEMPLO = """<main>
<nav><a class="pin" data-status="futuro" href="#loja">Loja</a></nav>
<section class="card" id="aberto"><h2>Aberto</h2><p>Fica inteiro.</p></section>
<section class="card" id="loja" data-status="futuro">
<span id="antiga" class="ancora-antiga" aria-hidden="true"></span>
<p class="trilha"><a href="#mapa">Canto</a></p>
<h2>Loja <span class="selo" data-selo="futuro">em breve</span></h2>
<p data-resumo>Uma linha que explica.</p>
<p>Rascunho que não vai ao ar.</p>
<ul><li id="item-interno">Lista em preparação<br></li></ul>
<div class="subplace" id="dentro" data-status="futuro">
<h3>Dentro <span class="selo" data-selo="futuro">em breve</span></h3>
<p data-resumo>Resumo de dentro.</p>
<p>Mais rascunho.</p>
</div>
</section>
</main>"""


class LimparFuturos(unittest.TestCase):
    def setUp(self):
        self.limpo = limpar(EXEMPLO)

    def test_lugar_no_ar_fica_igual(self):
        self.assertIn('<section class="card" id="aberto"><h2>Aberto</h2><p>Fica inteiro.</p></section>', self.limpo)

    def test_futuro_fica_so_com_titulo_trilha_e_resumo(self):
        self.assertIn('Uma linha que explica.', self.limpo)
        self.assertIn('class="trilha"', self.limpo)
        self.assertIn('Loja <span class="selo"', self.limpo)
        self.assertIn('id="antiga"', self.limpo)
        self.assertNotIn('Rascunho que não vai ao ar', self.limpo)
        self.assertNotIn('Lista em preparação', self.limpo)

    def test_sublugar_futuro_tambem_e_limpo(self):
        self.assertIn('Resumo de dentro.', self.limpo)
        self.assertNotIn('Mais rascunho', self.limpo)

    def test_placa_futura_continua_com_o_nome(self):
        self.assertIn('href="#loja">Loja</a>', self.limpo)

    def test_ids_retirados_viram_ancoras(self):
        self.assertIn('<span id="item-interno" class="ancora-antiga" aria-hidden="true"></span>', self.limpo)

    def test_aponta_futuro_sem_resumo(self):
        sem_resumo = '<section id="x" data-status="futuro"><h2>X <span class="selo">em breve</span></h2><p>a</p></section>'
        self.assertEqual(len(problemas_dos_futuros(sem_resumo)), 1)
        self.assertEqual(problemas_dos_futuros(EXEMPLO), [])


class StatusNoSite(unittest.TestCase):
    """Placas, desenhos apagados e lugares contam a mesma história."""

    @classmethod
    def setUpClass(cls):
        cls.html = (RAIZ / 'index.html').read_text(encoding='utf-8')

    def status_das_placas(self):
        placas = {}
        for abertura in re.findall(r'<a class="pin"[^>]*>', self.html):
            status = re.search(r'data-status="(\w+)"', abertura)
            destino = re.search(r'href="#([^"]+)"', abertura).group(1)
            placas[destino] = status.group(1) if status else ''
        return placas

    def status_dos_lugares(self):
        return dict(re.findall(r'id="([^"]+)" data-status="(\w+)"', self.html))

    def test_placa_tem_o_status_do_lugar(self):
        lugares = self.status_dos_lugares()
        for destino, status in self.status_das_placas().items():
            with self.subTest(placa=destino):
                self.assertEqual(status, lugares.get(destino, ''))

    def test_placa_futura_tem_desenho_marcado(self):
        mapa = (RAIZ / 'assets' / 'cenas' / 'mapa.svg').read_text(encoding='utf-8')
        desenhos = set(re.findall(r'data-lugar="([^"]+)"', mapa))
        futuras = {d for d, s in self.status_das_placas().items() if s == 'futuro'}
        self.assertEqual(futuras - desenhos, set(), 'placa futura sem data-lugar no mapa.svg')

    def test_sem_marcas_antigas_de_status(self):
        for antiga in ['🚧', 'selo-em-breve', 'class="pin em-breve"', '<small>EM PREPARAÇÃO</small>']:
            with self.subTest(marca=antiga):
                self.assertFalse(antiga in self.html, f'o index.html ainda usa a marca antiga {antiga}')

    def test_site_sem_problemas_de_futuro(self):
        self.assertEqual(problemas_dos_futuros(self.html), [])


if __name__ == '__main__':
    unittest.main()
