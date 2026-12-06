"""Testes do scripts/comparar_prints.py com imagens pequenas feitas na hora.

Confere que imagens iguais (ou com diferenças de cor mínimas) contam como iguais,
que uma mudança de verdade aparece no resumo e gera o quadro antes | depois |
diferenças, e que prints novos ou que sumiram são avisados.
Precisa do Pillow; sem ele, os testes são pulados.

Rode na pasta do repositório:
    python -m unittest discover -s testes -v
"""
import contextlib
import io
import sys
import tempfile
import unittest
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # sem Pillow, o script de comparação não roda
    Image = None

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))


@unittest.skipIf(Image is None, 'Pillow não instalado')
class TestesDaComparacao(unittest.TestCase):
    def setUp(self):
        import comparar_prints

        self.cp = comparar_prints
        self._pasta = tempfile.TemporaryDirectory()
        raiz = Path(self._pasta.name)
        self.antes, self.depois = raiz / 'antes', raiz / 'depois'
        self.antes.mkdir()
        self.depois.mkdir()

    def tearDown(self):
        self._pasta.cleanup()

    def imagem(self, pasta, nome, cor, quadrado=None):
        img = Image.new('RGB', (100, 100), cor)
        if quadrado:
            img.paste(Image.new('RGB', (20, 20), quadrado), (10, 10))
        img.save(pasta / f'{nome}.png')

    def rodar(self):
        argv = sys.argv
        sys.argv = ['comparar_prints.py', str(self.antes), str(self.depois)]
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                self.cp.main()
        finally:
            sys.argv = argv
        return (self.depois / 'comparacao.md').read_text(encoding='utf-8')

    def test_prints_iguais_ou_quase_iguais_nao_mudam(self):
        self.imagem(self.antes, 'mapa', (200, 180, 120))
        self.imagem(self.depois, 'mapa', (205, 176, 120))  # diferença menor que a tolerância
        resumo = self.rodar()
        self.assertIn('Nenhum print mudou (1 comparados', resumo)
        self.assertEqual(list((self.depois / 'diferencas').iterdir()), [])

    def test_mudanca_de_verdade_aparece_no_resumo(self):
        self.imagem(self.antes, 'mapa', (200, 180, 120))
        self.imagem(self.depois, 'mapa', (200, 180, 120), quadrado=(20, 60, 200))
        resumo = self.rodar()
        self.assertIn('1 de 1 prints mudaram', resumo)
        self.assertIn('| `mapa` | 4.0% |', resumo)
        quadro = Image.open(self.depois / 'diferencas' / 'mapa.png')
        self.assertEqual(quadro.size, (300, 100))  # antes | depois | diferenças
        self.assertEqual(quadro.getpixel((215, 15)), self.cp.MAGENTA)

    def test_prints_novos_e_que_sumiram_sao_avisados(self):
        self.imagem(self.antes, 'velho', 'white')
        self.imagem(self.depois, 'novo', 'white')
        resumo = self.rodar()
        self.assertIn('Prints novos, sem comparação: `novo`', resumo)
        self.assertIn('Prints que deixaram de existir: `velho`', resumo)

    def test_tamanho_diferente_conta_como_mudanca(self):
        self.imagem(self.antes, 'mapa', 'white')
        Image.new('RGB', (100, 120), 'white').save(self.depois / 'mapa.png')
        self.assertIn('100.0%', self.rodar())


if __name__ == '__main__':
    unittest.main()
