"""Testes do scripts/medir_cobertura.py: a conta dos trechos que rodaram e a junção dos testes.

Não abre o navegador: usa medições inventadas, no mesmo formato que o Chromium devolve.
Rode na pasta do repositório:
    python -m unittest testes/test_medir_cobertura.py -v
"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import medir_cobertura as mc  # noqa: E402


class TestesDaCobertura(unittest.TestCase):
    def test_trecho_de_dentro_corrige_o_de_fora(self):
        # A função inteira rodou (0 a 10), mas um trecho dentro dela (4 a 6) não.
        funcoes = [{'ranges': [{'startOffset': 0, 'endOffset': 10, 'count': 1},
                               {'startOffset': 4, 'endOffset': 6, 'count': 0}]}]
        rodou = mc.trechos_que_rodaram(funcoes, 10)
        self.assertEqual(sum(rodou), 8)
        self.assertEqual(list(rodou[4:6]), [0, 0])

    def test_junta_o_que_rodou_em_qualquer_teste(self):
        arquivo = 'js/main.js'
        tamanho = len((mc.RAIZ / arquivo).read_text(encoding='utf-8'))
        um = [{'url': 'http://x/' + arquivo, 'functions': [{'ranges': [{'startOffset': 0, 'endOffset': 10, 'count': 1}, {'startOffset': 10, 'endOffset': tamanho, 'count': 0}]}]}]
        outro = [{'url': 'http://x/' + arquivo, 'functions': [{'ranges': [{'startOffset': 0, 'endOffset': 10, 'count': 0}, {'startOffset': 10, 'endOffset': 20, 'count': 1}]}]}]
        por_arquivo = mc.juntar([json.dumps(um), json.dumps(outro)])
        self.assertEqual(sum(por_arquivo[arquivo]), 20)

    def test_dados_ficam_fora_do_total(self):
        linhas, total = mc.tabela({'js/dados/x.js': bytearray([1] * 100), 'js/a.js': bytearray([1, 0])})
        self.assertAlmostEqual(total, 0.5)
        self.assertEqual(len(linhas), 2)


if __name__ == '__main__':
    unittest.main()
