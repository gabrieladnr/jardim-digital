"""Testes do scripts/verificar_documentacao.py num repositório Git de mentira.

Cada teste cria um repositório temporário com um ARQUITETURA.md e alguns arquivos,
aponta o script para ele e confere o que é acusado: arquivo sem citação, arquivo sem
cabeçalho e mudança no site sem mudança registrada (em mudancas/ ou no CHANGELOG).

Rode na pasta do repositório:
    python -m unittest discover -s testes -v
"""
import contextlib
import io
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import verificar_documentacao as vd  # noqa: E402


class RepositorioDeMentira(unittest.TestCase):
    def setUp(self):
        self._pasta = tempfile.TemporaryDirectory()
        self.raiz = Path(self._pasta.name)
        self._raiz_original = vd.RAIZ
        vd.RAIZ = self.raiz
        self.git('init', '-q', '-b', 'main')
        self.git('config', 'user.email', 'teste@exemplo.com')
        self.git('config', 'user.name', 'Teste')
        self.escrever('ARQUITETURA.md', '# Arquitetura\n\n| `js/busca.js` | Busca |\n')
        self.escrever('CHANGELOG.md', '# Mudanças\n')
        self.escrever('js/busca.js', '/** Busca e menu. */\nexport function iniciarBusca() {}\n')
        self.commit('início')

    def tearDown(self):
        vd.RAIZ = self._raiz_original
        self._pasta.cleanup()

    def git(self, *args):
        subprocess.run(['git', *args], cwd=self.raiz, check=True, capture_output=True)

    def escrever(self, caminho, texto):
        arquivo = self.raiz / caminho
        arquivo.parent.mkdir(parents=True, exist_ok=True)
        arquivo.write_text(texto, encoding='utf-8')
        self.git('add', caminho)

    def commit(self, mensagem):
        self.git('commit', '-q', '-m', mensagem)

    def conferir(self, base=None):
        with contextlib.redirect_stdout(io.StringIO()) as saida:
            problemas = vd.conferir(base)
        return problemas, saida.getvalue()


class TestesDaDocumentacao(RepositorioDeMentira):
    def test_tudo_citado_e_com_cabecalho(self):
        self.assertEqual(self.conferir()[0], [])

    def test_arquivo_novo_sem_citacao_falha(self):
        self.escrever('js/novo.js', '/** Novo. */\n')
        problemas, _ = self.conferir()
        self.assertEqual(len(problemas), 1)
        self.assertIn('js/novo.js: não aparece no ARQUITETURA.md', problemas[0])

    def test_arquivo_sem_cabecalho_falha(self):
        self.escrever('css/sem.css', 'body { color: red; }\n')
        self.escrever('ARQUITETURA.md', '# Arquitetura\n\n`js/busca.js` e `css/sem.css`\n')
        problemas, _ = self.conferir()
        self.assertEqual(problemas, ['css/sem.css: falta o comentário de cabeçalho dizendo o que o arquivo faz'])

    def maturidade(self, *linhas):
        tabela = '\n'.join(linhas)
        self.escrever('MATURIDADE.md', f'# Maturidade\n\n## Histórico\n\n| Data | Versão | Média |\n| --- | --- | --- |\n{tabela}\n')

    def test_versao_nova_sem_reavaliacao_falha(self):
        self.maturidade('| 05/12/2026 | Não lançado (depois da 0.1.0) | 3,0 |')
        self.escrever('CHANGELOG.md', '# Mudanças\n\n## 0.2.0 · 2026-12-21\n\n## 0.1.0 · 2026-12-03\n')
        problemas, _ = self.conferir()
        self.assertEqual(len(problemas), 1)
        self.assertIn('a versão 0.2.0 não tem linha no histórico', problemas[0])

    def test_versao_nova_com_reavaliacao_passa(self):
        self.maturidade('| 05/12/2026 | Não lançado (depois da 0.1.0) | 3,0 |', '| 21/12/2026 | 0.2.0 | 3,4 |')
        self.escrever('CHANGELOG.md', '# Mudanças\n\n## 0.2.0 · 2026-12-21\n\n## 0.1.0 · 2026-12-03\n')
        self.assertEqual(self.conferir()[0], [])

    def test_versao_anterior_a_primeira_avaliacao_nao_conta(self):
        self.maturidade('| 05/12/2026 | Não lançado (depois da 0.1.0) | 3,0 |')
        self.escrever('CHANGELOG.md', '# Mudanças\n\n## 0.1.0 · 2026-12-03\n')
        self.assertEqual(self.conferir()[0], [])

    def test_readme_sem_lugar_script_ou_workflow_falha(self):
        self.escrever('index.html', '<section class="card" data-area="casa" id="casinha"></section>\n')
        self.escrever('scripts/novo.py', '"""Script novo."""\n')
        self.escrever('.github/workflows/novo.yml', '# Workflow novo\n')
        self.escrever('README.md', '# Sítio\n')
        problemas, _ = self.conferir()
        self.assertIn('README.md: falta o lugar #casinha na tabela de lugares', problemas)
        self.assertIn('README.md: falta o script scripts/novo.py em "Documentos do repositório"', problemas)
        self.assertIn('README.md: falta o workflow novo.yml', problemas)
        self.assertIn('README.md: falta o documento ARQUITETURA.md', problemas)

    def test_readme_com_numero_errado_falha(self):
        self.escrever('css/main.css', "/* Índice. */\n@import url('a.css');\n@import url('b.css');\n")
        self.escrever('ARQUITETURA.md', '`js/busca.js` `css/main.css` ARQUITETURA.md CHANGELOG.md\n')
        self.escrever('README.md', 'O `css/main.css` importa 5 arquivos de estilo. ARQUITETURA.md CHANGELOG.md\n')
        problemas, _ = self.conferir()
        self.assertEqual(problemas, ['README.md: diz que o css/main.css importa 5 arquivos, mas são 2'])

    def test_site_mudou_sem_changelog_avisa_sem_falhar(self):
        self.git('checkout', '-q', '-b', 'tarefa')
        self.escrever('js/busca.js', '/** Busca e menu. */\nexport function iniciarBusca() { return 1; }\n')
        self.commit('mudança')
        problemas, saida = self.conferir(base='main')
        self.assertEqual(problemas, [])
        self.assertIn('nenhuma mudança foi registrada', saida)

    def test_site_mudou_com_changelog_nao_avisa(self):
        self.git('checkout', '-q', '-b', 'tarefa')
        self.escrever('js/busca.js', '/** Busca e menu. */\nexport function iniciarBusca() { return 1; }\n')
        self.escrever('CHANGELOG.md', '# Mudanças\n- Busca melhor.\n')
        self.commit('mudança')
        self.assertNotIn('registrada', self.conferir(base='main')[1])

    def test_site_mudou_com_arquivo_em_mudancas_nao_avisa(self):
        self.git('checkout', '-q', '-b', 'tarefa')
        self.escrever('js/busca.js', '/** Busca e menu. */\nexport function iniciarBusca() { return 1; }\n')
        self.escrever('mudancas/12-busca.md', '- Busca melhor.\n')
        self.commit('mudança')
        self.assertNotIn('registrada', self.conferir(base='main')[1])


if __name__ == '__main__':
    unittest.main()
