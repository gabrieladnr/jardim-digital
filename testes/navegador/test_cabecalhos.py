"""Testes dos cabeçalhos de segurança (_headers) no navegador.

Monta a pasta de publicação (scripts/montar_publicacao.py), serve essa pasta com
os cabeçalhos do _headers aplicados, como a Cloudflare Pages faz, e abre as
páginas principais. O teste falha se o navegador bloquear alguma coisa por causa
da CSP (política de segurança de conteúdo) ou se aparecer erro de JavaScript.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import fnmatch
import functools
import http.server
import sys
import tempfile
import threading
import unittest
from pathlib import Path

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / 'scripts'))
import montar_publicacao  # noqa: E402
from paginas_dos_lugares import PAGINAS  # noqa: E402


def ler_cabecalhos(arquivo):
    """Lê o formato do _headers: uma linha com o caminho e, abaixo, os cabeçalhos com recuo."""
    regras, atual = [], None
    for linha in arquivo.read_text(encoding='utf-8').splitlines():
        if not linha.strip() or linha.lstrip().startswith('#'):
            continue
        if not linha.startswith((' ', '\t')):
            atual = (linha.strip(), [])
            regras.append(atual)
        else:
            nome, _, valor = linha.strip().partition(':')
            atual[1].append((nome.strip(), valor.strip()))
    return regras


class Servidor(http.server.SimpleHTTPRequestHandler):
    regras = []

    def end_headers(self):
        caminho = self.path.split('?')[0].split('#')[0]
        for padrao, cabecalhos in self.regras:
            if fnmatch.fnmatch(caminho, padrao):
                for nome, valor in cabecalhos:
                    self.send_header(nome, valor)
        super().end_headers()

    def log_message(self, *args):
        pass


class TestesDosCabecalhos(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporaria = tempfile.TemporaryDirectory()
        pasta = Path(cls.temporaria.name) / 'publico'
        montar_publicacao.montar(pasta)
        Servidor.regras = ler_cabecalhos(pasta / '_headers')
        cls.http = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Servidor, directory=str(pasta)))
        threading.Thread(target=cls.http.serve_forever, daemon=True).start()
        cls.base = f'http://127.0.0.1:{cls.http.server_address[1]}/'
        cls.playwright = sync_playwright().start()
        cls.navegador = cls.playwright.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.navegador.close()
        cls.playwright.stop()
        cls.http.shutdown()
        cls.http.server_close()
        cls.temporaria.cleanup()

    def test_paginas_funcionam_com_a_csp(self):
        paginas = [
            'index.html',
            'index.html#casinha',
            'index.html#estufa',
            'index.html#mural',
            'index.html#toca-da-matilde',
            'index.html#quintal-da-matilde',
            'index.html#poleiro',
            '404.html',
            'biblioteca-da-matilde/livro-0-manuscrito-da-matilde.html',
            'biblioteca-da-matilde/vocabulario/jardim.html',
            'meu-quintal/',
            'meu-quintal/colheitas/',
            'meu-quintal/cesta/',
            'meu-quintal/ajustes/',
            *(p['endereco'] for p in PAGINAS),
        ]
        for endereco in paginas:
            with self.subTest(pagina=endereco):
                pagina = self.navegador.new_page()
                bloqueios, erros = [], []
                pagina.on('pageerror', lambda e: erros.append(str(e)))
                pagina.on('console', lambda m: bloqueios.append(m.text) if 'Content Security Policy' in m.text else None)
                resposta = pagina.goto(self.base + endereco)
                self.assertIn("default-src 'self'", resposta.headers.get('content-security-policy', ''))
                pagina.wait_for_timeout(700)
                # O script de tema do <head> rodou (ele marca o modo no <html>).
                self.assertIn(pagina.evaluate("document.documentElement.dataset.mode"), ('day', 'night'))
                self.assertEqual(bloqueios, [])
                self.assertEqual(erros, [])
                pagina.close()

    def test_a_csp_deixa_falar_so_com_a_planilha_do_google(self):
        pagina = self.navegador.new_page()
        pagina.route(lambda url: url.startswith('https://'), lambda r: r.fulfill(body='ok', headers={'access-control-allow-origin': '*'}))
        pagina.goto(self.base + 'meu-quintal/index.html')
        chegou = lambda url: pagina.evaluate("(u) => fetch(u).then(() => true, () => false)", url)
        self.assertTrue(chegou('https://script.google.com/macros/s/x/exec'))
        self.assertTrue(chegou('https://script.googleusercontent.com/macros/echo'))
        self.assertFalse(chegou('https://exemplo.com/'))
        pagina.close()

    def test_cabecalhos_de_seguranca_chegam(self):
        pagina = self.navegador.new_page()
        resposta = pagina.goto(self.base + 'index.html')
        cabecalhos = resposta.headers
        self.assertEqual(cabecalhos.get('x-content-type-options'), 'nosniff')
        self.assertIn("frame-ancestors 'none'", cabecalhos.get('content-security-policy', ''))
        self.assertNotIn('{SCRIPTS_DA_PAGINA}', cabecalhos.get('content-security-policy', ''))
        pagina.close()


if __name__ == '__main__':
    unittest.main()
