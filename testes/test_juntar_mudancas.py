"""Testes do scripts/juntar_mudancas.py (mudanças em arquivos separados, juntadas no CHANGELOG).

Rodar: python -m unittest discover -s testes
"""
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / 'scripts'))

from juntar_mudancas import arquivos_de_mudanca, lancar, linhas_dos_arquivos, separar_nao_lancado  # noqa: E402

CHANGELOG = """# Mudanças

Texto de abertura.

## Não lançado

- Linha antiga ainda não lançada.

## 0.1.0 · 2026-12-03

- Primeira versão.
"""


class TestesDeJuntarMudancas(unittest.TestCase):
    def test_le_os_arquivos_em_ordem_sem_o_readme(self):
        with tempfile.TemporaryDirectory() as pasta:
            pasta = Path(pasta)
            (pasta / 'README.md').write_text('# Explicação\n', encoding='utf-8')
            (pasta / '272-galinhas.md').write_text('- Galinhas novas.\n', encoding='utf-8')
            (pasta / '270-ervas.md').write_text('- Ervas.\n- Divisões.\n', encoding='utf-8')
            arquivos = arquivos_de_mudanca(pasta)
            self.assertEqual([a.name for a in arquivos], ['270-ervas.md', '272-galinhas.md'])
            self.assertEqual(linhas_dos_arquivos(arquivos), ['- Ervas.', '- Divisões.', '- Galinhas novas.'])

    def test_arquivo_sem_linha_de_lista_e_recusado(self):
        with tempfile.TemporaryDirectory() as pasta:
            arquivo = Path(pasta) / 'x.md'
            arquivo.write_text('Texto solto\n', encoding='utf-8')
            with self.assertRaises(ValueError):
                linhas_dos_arquivos([arquivo])

    def test_lancar_cria_a_versao_e_esvazia_o_nao_lancado(self):
        novo = lancar(CHANGELOG, ['- Galinhas novas.'], '0.2.0', '2026-12-23')
        _, pendentes, depois = separar_nao_lancado(novo)
        self.assertEqual(pendentes, '')
        self.assertTrue(depois.startswith('## 0.2.0 · 2026-12-23\n\n- Galinhas novas.\n- Linha antiga ainda não lançada.\n'))
        self.assertIn('## 0.1.0 · 2026-12-03', novo)
        self.assertIn('Texto de abertura.', novo)

    def test_lancar_mantem_subtitulos_e_listas_de_dentro(self):
        com_subtitulo = CHANGELOG.replace(
            '- Linha antiga ainda não lançada.', '### Adicionado\n\n- Item.\n  - **Detalhe:** dentro.'
        )
        novo = lancar(com_subtitulo, [], '0.2.0', '2026-12-23')
        self.assertIn('## 0.2.0 · 2026-12-23\n\n### Adicionado\n\n- Item.\n  - **Detalhe:** dentro.\n', novo)

    def test_versao_repetida_ou_mal_escrita_e_recusada(self):
        with self.assertRaises(ValueError):
            lancar(CHANGELOG, ['- X.'], '0.1.0', '2026-12-23')
        with self.assertRaises(ValueError):
            lancar(CHANGELOG, ['- X.'], 'v2', '2026-12-23')

    def test_a_pasta_do_repositorio_esta_em_ordem(self):
        """Todo arquivo de mudancas/ tem o formato certo (senão o lançamento falharia)."""
        linhas_dos_arquivos(arquivos_de_mudanca(RAIZ / 'mudancas'))


if __name__ == '__main__':
    unittest.main()
