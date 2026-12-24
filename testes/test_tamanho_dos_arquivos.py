"""Teste do limite de tamanho dos arquivos de JavaScript (scripts/verificar_site.py, #267).

Rodar: python -m unittest discover -s testes
"""
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))

from verificar_site import LIMITE_DE_LINHAS, arquivos_compridos  # noqa: E402


class TestesDoTamanhoDosArquivos(unittest.TestCase):
    def test_arquivo_comprido_e_apontado_menos_os_dados(self):
        with tempfile.TemporaryDirectory() as pasta:
            raiz = Path(pasta)
            (raiz / 'js' / 'jogo').mkdir(parents=True)
            (raiz / 'js' / 'dados').mkdir()
            comprido = '\n'.join(['// linha'] * (LIMITE_DE_LINHAS + 1))
            (raiz / 'js' / 'jogo' / 'grande.js').write_text(comprido, encoding='utf-8')
            (raiz / 'js' / 'dados' / 'muitos-dados.js').write_text(comprido, encoding='utf-8')
            (raiz / 'js' / 'pequeno.js').write_text('// curto\n', encoding='utf-8')
            problemas = arquivos_compridos(raiz)
            self.assertEqual(len(problemas), 1)
            self.assertIn('js/jogo/grande.js', problemas[0])

    def test_o_site_esta_dentro_do_limite(self):
        self.assertEqual(arquivos_compridos(), [])


if __name__ == '__main__':
    unittest.main()
