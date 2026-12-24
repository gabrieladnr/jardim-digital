"""Testes do scripts/gerar_tarefas.py: Tarefas do Sítio a partir das issues (sem internet).

Rodar: python -m unittest discover -s testes
"""
import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'scripts'))
import gerar_tarefas  # noqa: E402


def issue(numero, titulo, rotulos, estado='open', fechada=None, motivo=None):
    return {'number': numero, 'title': titulo, 'labels': [{'name': r} for r in rotulos],
            'state': estado, 'closed_at': fechada, 'state_reason': motivo}


class TestesDasTarefas(unittest.TestCase):
    def setUp(self):
        hoje = datetime(2026, 12, 24, tzinfo=timezone.utc)
        self.dados = gerar_tarefas.montar([
            issue(6, '[Conteúdo] JD-05 · Publicar cinco notas', ['área: conteúdo', 'P3']),
            issue(7, '[Conteúdo] Coisa urgente', ['área: conteúdo', 'P1']),
            issue(8, '[Conteúdo] Em andamento', ['área: conteúdo', 'P3', 'fazendo']),
            issue(9, '[Conteúdo] Pronta', ['área: conteúdo'], 'closed', '2026-12-20T10:00:00Z', 'completed'),
            issue(10, '[Conteúdo] Antiga', ['área: conteúdo'], 'closed', '2026-01-01T10:00:00Z', 'completed'),
            issue(11, '[Conteúdo] Engavetada', ['área: conteúdo', 'engavetado'], 'closed', '2026-12-20T10:00:00Z',
                  'not_planned'),
            issue(12, '[Testes] Bastidor', ['área: testes']),
        ], hoje)
        self.conteudo = self.dados['grupos'][0]

    def test_so_as_areas_que_quem_visita_ve(self):
        self.assertEqual([g['area'] for g in self.dados['grupos']], ['Conteúdo', 'Design', 'Navegação'])
        todas = [i['numero'] for g in self.dados['grupos'] for k in ('emObra', 'proximas', 'feitas') for i in g[k]]
        self.assertNotIn(12, todas)

    def test_separa_em_obra_proximas_e_prontas(self):
        self.assertEqual([i['numero'] for i in self.conteudo['emObra']], [8])
        self.assertEqual([i['numero'] for i in self.conteudo['proximas']], [7, 6])  # P1 antes de P3
        self.assertEqual([i['numero'] for i in self.conteudo['feitas']], [9])  # só as recentes
        self.assertEqual(self.conteudo['totalFeitas'], 2)  # a engavetada não conta

    def test_titulo_sem_bastidor(self):
        self.assertEqual(self.conteudo['proximas'][1]['titulo'], 'Publicar cinco notas')


if __name__ == '__main__':
    unittest.main()
