"""Testes de scripts/gerar_revisao.py: o status de revisão que vai para a versão dev.

Rode na pasta do repositório:
    python -m unittest discover -s testes
"""
import json
import sys
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))
import gerar_revisao  # noqa: E402


class TestesDoStatus(unittest.TestCase):
    def test_sem_propriedade_e_nao_visto(self):
        self.assertEqual(gerar_revisao.status_da_nota({}), ('não visto', None))

    def test_aceita_maiusculas_e_corta_a_hora(self):
        props = {'revisao': ' Revisado ', 'revisado_em': '2026-12-18T10:00'}
        self.assertEqual(gerar_revisao.status_da_nota(props), ('revisado', '2026-12-18'))

    def test_valor_desconhecido_vira_nao_visto(self):
        self.assertEqual(gerar_revisao.status_da_nota({'revisao': 'talvez'})[0], 'não visto')


class TestesDoArquivoGravado(unittest.TestCase):
    """O dev/revisao.json do repositório aponta para conteúdos que existem."""

    @classmethod
    def setUpClass(cls):
        cls.dados = json.loads((RAIZ / 'dev' / 'revisao.json').read_text(encoding='utf-8'))

    def test_cada_item_tem_os_campos(self):
        for item in self.dados['itens']:
            self.assertEqual(set(item), {'pagina', 'alvo', 'nome', 'revisao', 'revisado_em', 'nota'})
            self.assertIn(item['revisao'], gerar_revisao.STATUS)

    def test_as_paginas_e_as_ancoras_existem(self):
        for item in self.dados['itens']:
            pagina = RAIZ / item['pagina']
            with self.subTest(nota=item['nota']):
                self.assertTrue(pagina.exists())
                if item['alvo'].startswith('#'):
                    self.assertIn(f'id="{item["alvo"][1:]}"', pagina.read_text(encoding='utf-8'))
