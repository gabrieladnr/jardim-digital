"""Testes de scripts/paginas_dos_lugares.py: os lugares que ganham página própria (#244).

Rode na pasta do repositório:
    python -m unittest discover -s testes
"""
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))
import montar_publicacao  # noqa: E402
import paginas_dos_lugares as paginas  # noqa: E402


class TestesDosLinks(unittest.TestCase):
    NOVOS = {'estufa': 'estufa/', 'sementes': 'estufa/#sementes'}

    def test_na_pagina_inicial(self):
        trocar = lambda t: paginas.trocar_links(t, self.NOVOS)
        self.assertEqual(trocar('<a href="#estufa">'), '<a href="estufa/" data-ancora="estufa">')
        self.assertEqual(trocar('<a href="#sementes">'), '<a href="estufa/#sementes" data-ancora="sementes">')
        for igual in ('<a href="#guia">', '<img src="assets/x.svg">', '<a href="https://a.br/#estufa">', '<a data-href="#estufa">'):
            self.assertEqual(trocar(igual), igual)

    def test_na_pagina_de_um_lugar(self):
        trocar = lambda t: paginas.trocar_links(t, self.NOVOS, '../', {'sementes'}, eh_pagina=True)
        self.assertEqual(trocar('<a href="#sementes">'), '<a href="#sementes">')
        self.assertEqual(trocar('<a href="#guia">'), '<a href="../#guia">')
        self.assertEqual(trocar('<form action="index.html">'), '<form action="../">')
        self.assertEqual(trocar('<img src="assets/x.svg">'), '<img src="../assets/x.svg">')
        self.assertEqual(trocar('<a href="mailto:a@b.br">'), '<a href="mailto:a@b.br">')


class TestesDaPublicacao(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporaria = tempfile.TemporaryDirectory()
        cls.pasta = Path(cls.temporaria.name) / 'publico'
        montar_publicacao.montar(cls.pasta)
        ler = lambda nome: (cls.pasta / nome).read_text(encoding='utf-8')
        cls.inicio, cls.estufa, cls.orquidario = ler('index.html'), ler('estufa/index.html'), ler('estufa/orquidario/index.html')

    @classmethod
    def tearDownClass(cls):
        cls.temporaria.cleanup()

    def dados(self, texto):
        return json.loads(re.search(r'id="paginas-do-sitio">(.*?)</script>', texto, re.S)[1])

    def test_cada_lugar_fica_numa_pagina_so(self):
        for id_, onde in (('estufa', 'estufa'), ('banco-de-sementes', 'estufa'), ('orquidario', 'orquidario')):
            for nome in ('inicio', 'estufa', 'orquidario'):
                with self.subTest(id=id_, pagina=nome):
                    self.assertEqual(getattr(self, nome).count(f' id="{id_}"'), int(nome == onde))

    def test_nenhum_id_antigo_se_perde(self):
        """Todo id que saiu da página inicial tem um endereço novo, e o id existe lá."""
        original = montar_publicacao.sem_comentarios((RAIZ / 'index.html').read_text(encoding='utf-8'))
        ancoras = self.dados(self.inicio)['ancoras']
        for id_ in paginas.ids_de(original):
            if f' id="{id_}"' in self.inicio:
                continue
            with self.subTest(id=id_):
                pagina = ancoras[id_].split('#')[0]
                self.assertIn(f' id="{id_}"', (self.pasta / pagina / 'index.html').read_text(encoding='utf-8'))

    def test_titulo_descricao_e_nivel_dos_titulos(self):
        self.assertIn('<title>Estufa de Protótipos · Sítio Tapiti</title>', self.estufa)
        self.assertIn('<title>O Precioso Orquidário · Sítio Tapiti</title>', self.orquidario)
        descricoes = {re.search(r'name="description" content="([^"]+)"', t)[1] for t in (self.inicio, self.estufa, self.orquidario)}
        self.assertEqual(len(descricoes), 3)
        for texto in (self.estufa, self.orquidario):
            niveis = [int(n) for n in re.findall(r'<h([1-6])', texto)]
            self.assertEqual(niveis[:2], [1, 2])
            self.assertTrue(all(b - a <= 1 for a, b in zip(niveis, niveis[1:])), niveis)

    def test_menu_marca_o_lugar(self):
        for texto, id_ in ((self.estufa, 'estufa'), (self.orquidario, 'orquidario')):
            self.assertEqual(re.findall(r'data-ancora="([^"]+)" aria-current="page"', texto), [id_])
            self.assertEqual(texto.count('<details class="side-grupo" open>'), 1)

    def test_as_outras_paginas_apontam_para_o_endereco_novo(self):
        for arquivo in self.pasta.rglob('*.html'):
            if arquivo.is_relative_to(self.pasta / 'estufa'):
                continue  # dentro da página do lugar, o link para ele mesmo continua com #
            antigos = re.findall(r'href="[^":]*#(?:estufa|orquidario)"', arquivo.read_text(encoding='utf-8'))
            self.assertEqual(antigos, [], arquivo.name)
        manuscrito = (self.pasta / 'biblioteca-da-matilde' / 'livro-0-manuscrito-da-matilde.html').read_text(encoding='utf-8')
        self.assertIn('href="../estufa/"', manuscrito)

    def test_conferir_acha_ancora_que_nao_existe(self):
        arquivo = self.pasta / 'estufa' / 'index.html'
        try:
            arquivo.write_text(self.estufa.replace('</main>', '<a href="../#nao-existe">x</a></main>'), encoding='utf-8')
            self.assertTrue(any('nao-existe' in p for p in montar_publicacao.conferir(self.pasta)))
        finally:
            arquivo.write_text(self.estufa, encoding='utf-8')
        self.assertEqual(montar_publicacao.conferir(self.pasta), [])


if __name__ == '__main__':
    unittest.main()
