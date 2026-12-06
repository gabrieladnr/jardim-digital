"""Testes do scripts/versoes_do_manuscrito.py, num cofre de mentira.

O script guarda uma cópia do Manuscrito da Matilde sempre que o texto muda, e nunca
altera as cópias antigas. Estes testes conferem que:
- mudar só uma propriedade, um comentário ou a "Nota da Matilde" não conta como versão nova;
- a impressão digital (hash) é igual para textos iguais e muda com qualquer vírgula;
- a simulação não grava nada, e o --aplicar guarda uma versão por vez.

Rode na pasta do repositório:
    python -m unittest discover -s testes -v
"""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import versoes_do_manuscrito as vm  # noqa: E402

MANUSCRITO = """---
tipo: "livro"
selo: "Feito com IA"
---
# Manuscrito da Matilde

MANIFESTO EM CULTIVO v0.0.1

Um jardim é feito de [[links|ligações]] e não de feeds.

<!-- comentário só para a Gabriela -->

## Nota da Matilde

Li duas vezes.

## Segunda parte

Sementes guardadas.
"""


class TestesDoTexto(unittest.TestCase):
    def test_texto_ignora_titulo_comentarios_e_nota_da_matilde(self):
        _, corpo = vm.separar(MANUSCRITO)
        texto = vm.texto_do_manuscrito(corpo)
        self.assertNotIn('# Manuscrito da Matilde', texto)
        self.assertNotIn('comentário', texto)
        self.assertNotIn('Li duas vezes', texto)
        self.assertIn('## Segunda parte', texto)

    def test_mudar_a_nota_da_matilde_nao_muda_a_impressao(self):
        antes = vm.texto_do_manuscrito(vm.separar(MANUSCRITO)[1])
        depois = vm.texto_do_manuscrito(vm.separar(MANUSCRITO.replace('Li duas vezes.', 'Li três vezes.'))[1])
        self.assertEqual(vm.impressao(antes), vm.impressao(depois))

    def test_uma_virgula_muda_a_impressao(self):
        antes = vm.texto_do_manuscrito(vm.separar(MANUSCRITO)[1])
        depois = vm.texto_do_manuscrito(vm.separar(MANUSCRITO.replace('de feeds.', 'de feeds,'))[1])
        self.assertNotEqual(vm.impressao(antes), vm.impressao(depois))

    def test_numero_da_versao(self):
        self.assertEqual(vm.numero_da_versao('MANIFESTO EM CULTIVO v0.0.2'), '0.0.2')
        self.assertEqual(vm.numero_da_versao('sem número aqui'), 'sem número')

    def test_palavras_usam_o_texto_visivel_dos_links(self):
        self.assertEqual(vm.palavras('[[links|ligações]] e [[sementes]]'), ['ligações', 'e', 'sementes'])

    def test_mudancas_contam_palavras_que_entraram_e_sairam(self):
        self.assertEqual(vm.mudancas('um dois três', 'um quatro três cinco'), (2, 1))


class TestesDeGuardar(unittest.TestCase):
    def setUp(self):
        self._pasta = tempfile.TemporaryDirectory()
        self.cofre = Path(self._pasta.name)
        (self.cofre / vm.BIBLIOTECA).mkdir(parents=True)
        self.escrever(MANUSCRITO)

    def tearDown(self):
        self._pasta.cleanup()

    def escrever(self, texto):
        (self.cofre / vm.MANUSCRITO).write_text(texto, encoding='utf-8')

    def conferir(self, aplicar):
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            mudou = vm.conferir(self.cofre, aplicar)
        return mudou, saida.getvalue()

    def test_simulacao_nao_guarda(self):
        mudou, saida = self.conferir(aplicar=False)
        self.assertTrue(mudou)
        self.assertIn('Simulação', saida)
        self.assertEqual(vm.versoes_guardadas(self.cofre), [])

    def test_guarda_a_primeira_versao_e_depois_nao_repete(self):
        self.conferir(aplicar=True)
        guardadas = vm.versoes_guardadas(self.cofre)
        self.assertEqual(len(guardadas), 1)
        self.assertEqual(guardadas[0]['versao'], '0.0.1')
        self.assertIn('selo: "Feito com IA"', guardadas[0]['cabecalho'])
        mudou, saida = self.conferir(aplicar=True)
        self.assertFalse(mudou)
        self.assertIn('Sem mudanças', saida)
        self.assertEqual(len(vm.versoes_guardadas(self.cofre)), 1)

    def test_texto_mudado_com_o_mesmo_numero_gera_aviso(self):
        self.conferir(aplicar=True)
        self.escrever(MANUSCRITO.replace('Sementes guardadas.', 'Sementes guardadas e trocadas.'))
        mudou, saida = self.conferir(aplicar=False)
        self.assertTrue(mudou)
        self.assertIn('+2 e −0 palavras', saida)
        self.assertIn('o número continua v0.0.1', saida)


if __name__ == '__main__':
    unittest.main()
