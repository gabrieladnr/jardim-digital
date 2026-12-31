"""Testes da planilha modelo do Meu Quintal (assets/modelos/meu-quintal.xlsx).

Um .xlsx é um .zip com arquivos XML: dá para conferir com a biblioteca padrão do Python.
O teste garante que as abas e os cabeçalhos que o código da planilha procura continuam lá, e
que o modelo público não leva marcas preenchidas nem o nome de quem editou.

    python -m unittest discover -s testes -v
"""
import re
import unittest
import zipfile
from html import unescape
from pathlib import Path

MODELO = Path(__file__).resolve().parents[1] / 'assets' / 'modelos' / 'meu-quintal.xlsx'
MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']


class TestesDaPlanilhaModelo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with zipfile.ZipFile(MODELO) as z:
            cls.partes = {n: z.read(n).decode('utf-8') for n in z.namelist() if n.endswith('.xml')}
        cls.textos = [unescape(t) for t in re.findall(r'<t(?: [^>]*)?>([^<]*)</t>', ''.join(cls.partes.values()))]

    def test_tem_as_abas_que_o_codigo_procura(self):
        abas = [unescape(n) for n in re.findall(r'<sheet [^>]*name="([^"]+)"', self.partes['xl/workbook.xml'])]
        for nome in ['Comece aqui', 'Projetos', 'Sessões', *MESES]:
            self.assertIn(nome, abas)

    def test_tem_os_cabecalhos_que_o_codigo_procura(self):
        for texto in ('Data', 'Observação', 'Nº', 'Nome', 'Código', 'Hábito', 'Tarefa', 'Projeto'):
            self.assertIn(texto, self.textos)

    def test_as_formulas_apontam_para_abas_que_existem(self):
        abas = {unescape(n) for n in re.findall(r'<sheet [^>]*name="([^"]+)"', self.partes['xl/workbook.xml'])}
        formulas = unescape(' '.join(re.findall(r'<f>([^<]*)</f>', ''.join(self.partes.values()))))
        citadas = set(re.findall(r"'([^']+)'!", formulas)) | set(re.findall(r'(?<![\w\'])(\w+)!', formulas))
        self.assertLessEqual(citadas, abas)

    def test_vem_sem_marcas_e_sem_autor(self):
        self.assertNotIn('Feito', self.textos)
        self.assertNotIn('Pousio', self.textos)
        self.assertIn('<dc:creator', self.partes['docProps/core.xml'])
        self.assertRegex(self.partes['docProps/core.xml'], r'<dc:creator[^>]*>Sítio Tapiti<')
        self.assertNotIn('lastModifiedBy', self.partes['docProps/core.xml'])


if __name__ == '__main__':
    unittest.main()
