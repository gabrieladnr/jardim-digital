"""Testes do alívio do mapa (#88) no navegador.

- Monta a versão publicada (scripts/montar_publicacao.py) numa pasta temporária e confere
  que o mapa dela tem menos de 2.000 elementos e é igual, pixel a pixel, ao do repositório,
  nos três biomas (de dia; à noite o brilho das janelas varia meio tom nas bordas).
- Confere que `juntarBlocos()` (js/especies/desenho-pixel.js) respeita a ordem dos blocos
  que se sobrepõem.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import functools
import http.server
import io
import socketserver
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

from test_comportamento import SiteNoNavegador

RAIZ = Path(__file__).resolve().parents[2]


def servir(pasta):
    class Silencioso(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Silencioso, directory=str(pasta)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/'


class TestesDaPublicacaoLeve(SiteNoNavegador):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._temporaria = tempfile.TemporaryDirectory()
        publico = Path(cls._temporaria.name) / 'publico'
        subprocess.run([sys.executable, str(RAIZ / 'scripts' / 'montar_publicacao.py'), '--pasta', str(publico)],
                       check=True, capture_output=True)
        cls._srv, cls.base_publicada = servir(publico)

    @classmethod
    def tearDownClass(cls):
        cls._srv.shutdown()
        cls._srv.server_close()
        cls._temporaria.cleanup()
        super().tearDownClass()

    def foto_do_mapa(self, base, bioma):
        self.pagina.goto(base)
        self.pagina.wait_for_function("document.querySelectorAll('.map .especie-marca').length > 0")
        self.pagina.select_option('#bioma-sitio', bioma)
        self.pagina.select_option('#modo-sitio', 'day')
        self.pagina.wait_for_timeout(400)
        return self.pagina.locator('.map').screenshot()

    def test_mapa_publicado_e_leve_e_igual(self):
        from PIL import Image, ImageChops

        self.pagina.set_viewport_size({'width': 1300, 'height': 1000})
        self.pagina.emulate_media(reduced_motion='reduce')  # sem animações, as fotos são comparáveis
        for bioma in ('caatinga', 'cerrado', 'mata'):
            with self.subTest(bioma=bioma):
                original = Image.open(io.BytesIO(self.foto_do_mapa(self.base, bioma))).convert('RGB')
                publicado = Image.open(io.BytesIO(self.foto_do_mapa(self.base_publicada, bioma))).convert('RGB')
                diferenca = ImageChops.difference(original, publicado).convert('L').point(lambda v: 255 if v > 8 else 0)
                self.assertLess(sum(diferenca.histogram()[255:]), 30, 'o mapa publicado mudou de aparência')
        elementos = self.pagina.evaluate("document.querySelectorAll('.map *').length")
        self.assertLess(elementos, 2000)

    def test_juntar_blocos_respeita_a_sobreposicao(self):
        self.abrir()
        caminhos = self.pagina.evaluate("""async () => {
          const { juntarBlocos } = await import('/js/especies/desenho-pixel.js');
          const NS = 'http://www.w3.org/2000/svg';
          const g = document.createElementNS(NS, 'g');
          for (const [x, y, w, h, fill] of [[0,0,1,1,'#a'], [3,3,4,4,'#b'], [4,4,1,1,'#a'], [9,9,1,1,'#b']]) {
            const r = document.createElementNS(NS, 'rect');
            Object.entries({ x, y, width: w, height: h, fill }).forEach(([k, v]) => r.setAttribute(k, v));
            g.append(r);
          }
          juntarBlocos(g);
          return [...g.children].map((el) => el.localName + ' ' + el.getAttribute('fill') + ' ' + el.getAttribute('d'));
        }""")
        # O 2º #a fica por cima do #b: vira um path novo. O 2º #b não encosta em nada: junta ao 1º.
        self.assertEqual(caminhos, [
            'path #a M0 0h1v1h-1z',
            'path #b M3 3h4v4h-4zM9 9h1v1h-1z',
            'path #a M4 4h1v1h-1z',
        ])


if __name__ == '__main__':
    unittest.main()
