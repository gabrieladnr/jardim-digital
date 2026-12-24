"""Testes do scripts/verificar_cores.py (#266): cor nova fora da paleta na interface falha.

Rodar: python -m unittest discover -s testes
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'scripts'))
import verificar_cores  # noqa: E402


class TestesDasCores(unittest.TestCase):
    def montar(self, arquivos, conhecidas=None):
        pasta = Path(tempfile.mkdtemp())
        for caminho, texto in arquivos.items():
            (pasta / caminho).parent.mkdir(parents=True, exist_ok=True)
            (pasta / caminho).write_text(texto, encoding='utf-8')
        lista = pasta / 'conhecidas.json'
        lista.write_text(json.dumps(conhecidas or {}), encoding='utf-8')
        return pasta, lista

    def test_cor_nova_na_interface_falha(self):
        pasta, lista = self.montar({'css/layout/menu.css': '/* Menu */\na { color: #123456; }\n'})
        problemas = verificar_cores.conferir(pasta, lista)
        self.assertEqual(len(problemas), 1)
        self.assertIn('#123456', problemas[0])

    def test_cor_conhecida_paleta_e_ilustracao_passam(self):
        pasta, lista = self.montar(
            {
                'css/base/paleta.css': ':root { --cor-papel: #fff8e8; }\n',
                'css/layout/menu.css': 'a { color: #ABCDEF; background: var(--cor-papel); }\n',
                'css/temas/mapa.css': '/* Mapa\n   Cores: ilustração\n*/\n.x { fill: #010203; }\n',
            },
            {'css/layout/menu.css': ['#abcdef']},
        )
        self.assertEqual(verificar_cores.conferir(pasta, lista), [])

    def test_cor_em_comentario_nao_conta(self):
        pasta, lista = self.montar({'css/layout/menu.css': '/* antes era #ff0000 */\na { color: inherit; }\n'})
        self.assertEqual(verificar_cores.conferir(pasta, lista), [])

    def test_a_lista_do_repositorio_esta_em_dia(self):
        self.assertEqual(verificar_cores.conferir(), [])


if __name__ == '__main__':
    unittest.main()
