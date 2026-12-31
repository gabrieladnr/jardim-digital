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
        for igual in ('<a href="#guia">', '<img src="assets/x.svg">', '<a href="https://a.br/#estufa">',
                      '<a data-href="#estufa">', '&lt;a href="#estufa"&gt;'):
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

    def pagina(self, id_):
        endereco = next(p['endereco'] for p in paginas.PAGINAS if p['id'] == id_)
        return (self.pasta / endereco / 'index.html').read_text(encoding='utf-8')

    def test_todo_lugar_tem_pagina_e_a_inicial_fica_so_com_o_mapa(self):
        original = montar_publicacao.sem_comentarios((RAIZ / 'index.html').read_text(encoding='utf-8'))
        lugares = set(re.findall(r'<section class="card"[^>]*id="([^"]+)"', original)) - {'search-results'}
        com_pagina = {p['id'] for p in paginas.PAGINAS} | set(paginas.JA_TEM_PAGINA)
        self.assertEqual(lugares - com_pagina, set(), 'lugar sem linha em _LUGARES')
        self.assertEqual(re.findall(r'<section class="card"[^>]*id="([^"]+)"', self.inicio), ['search-results'])
        for lugar in paginas.PAGINAS:
            with self.subTest(lugar=lugar['id']):
                texto = self.pagina(lugar['id'])
                self.assertEqual(texto.count('<section class="card"'), 1)
                self.assertEqual(texto.count(f' id="{lugar["id"]}"'), 1)
                self.assertNotRegex(texto, r'<section class="card"[^>]* hidden')
                self.assertIn('js/lugar.js', texto)

    def test_nenhum_endereco_antigo_se_perde(self):
        """Todo #id usado em algum link e toda âncora antiga levam a uma página que tem o id."""
        original = montar_publicacao.sem_comentarios((RAIZ / 'index.html').read_text(encoding='utf-8'))
        usados = set(re.findall(r'<span id="([^"]+)" class="ancora-antiga"', original))
        for arquivo in [*RAIZ.glob('*.html'), *RAIZ.glob('biblioteca-da-matilde/**/*.html'),
                        *RAIZ.glob('meu-quintal/**/*.html'), *RAIZ.glob('assets/cenas/*.svg')]:
            texto = montar_publicacao.sem_comentarios(arquivo.read_text(encoding='utf-8'))
            texto = re.sub(r'&lt;.*?&gt;', '', texto)  # exemplos de código mostrados na página
            da_inicial = arquivo.name == 'index.html' and arquivo.parent == RAIZ or arquivo.suffix == '.svg'
            usados |= set(re.findall(r'href="#([^"]+)"' if da_inicial else r'href="(?:(?:\.\./)+index\.html|/)#([^"]+)"', texto))
        self.assertGreater(len(usados), 50)
        ancoras = self.dados(self.inicio)['ancoras']
        for id_ in sorted(usados):
            if f' id="{id_}"' in self.inicio:
                continue
            with self.subTest(id=id_):
                pagina = ancoras[id_].split('#')[0]
                texto = (self.pasta / pagina / 'index.html').read_text(encoding='utf-8')
                if id_ not in paginas.JA_TEM_PAGINA:
                    self.assertIn(f' id="{id_}"', texto)

    def test_titulo_descricao_e_nivel_dos_titulos(self):
        self.assertIn('<title>Estufa de Protótipos · Sítio Tapiti</title>', self.estufa)
        self.assertIn('<title>O Precioso Orquidário · Sítio Tapiti</title>', self.orquidario)
        textos = [self.inicio] + [self.pagina(p['id']) for p in paginas.PAGINAS]
        for expressao in (r'<title>(.*?)</title>', r'name="description" content="([^"]+)"'):
            valores = [re.search(expressao, t)[1] for t in textos]
            self.assertEqual(len(set(valores)), len(valores), 'título ou descrição repetidos')
        for lugar, texto in zip(paginas.PAGINAS, textos[1:]):
            with self.subTest(lugar=lugar['id']):
                niveis = [int(n) for n in re.findall(r'<h([1-6])', texto)]
                self.assertEqual(niveis[:2], [1, 2])
                self.assertTrue(all(b - a <= 1 for a, b in zip(niveis, niveis[1:])), niveis)

    def test_menu_marca_o_lugar_e_tem_as_cores(self):
        for texto, id_ in ((self.estufa, 'estufa'), (self.orquidario, 'orquidario')):
            self.assertEqual(re.findall(r'data-ancora="([^"]+)"[^>]*aria-current="page"', texto), [id_])
            self.assertEqual(texto.count('<details class="side-grupo" open>'), 1)
        self.assertRegex(self.inicio, r'data-ancora="estufa" style="--place-color:#2a7a72"')

    def test_lugar_em_breve_fica_fora_dos_buscadores(self):
        self.assertIn('content="noindex"', self.pagina('cafe-virtual'))
        self.assertNotIn('content="noindex"', self.pagina('casinha'))

    def test_busca_tem_o_texto_de_todos_os_lugares(self):
        busca = json.loads((self.pasta / 'busca.json').read_text(encoding='utf-8'))
        self.assertEqual({item['endereco'] for item in busca},
                         {p['endereco'] for p in paginas.PAGINAS} | set(paginas.JA_TEM_PAGINA.values()))
        self.assertTrue(all(item['titulo'] and len(item['texto']) > 40 for item in busca))

    def test_so_leva_as_aves_quem_precisa(self):
        for texto, leva in ((self.inicio, True), (self.pagina('guia'), True),
                            (self.pagina('caderno-de-achados'), True), (self.estufa, False)):
            self.assertEqual('<template id="aves-do-poleiro">' in texto, leva)
        self.assertEqual(self.inicio.count('data-ave-bioma='), 6)

    def test_as_outras_paginas_apontam_para_o_endereco_novo(self):
        for arquivo in self.pasta.rglob('*.html'):
            # O mapa (#mapa) continua na página inicial.
            antigos = re.findall(r'href="(?:\.\./)+index\.html#(?!mapa")[^"]*"', arquivo.read_text(encoding='utf-8'))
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
