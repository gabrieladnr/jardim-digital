"""Testes do scripts/sincronizar_backlog.py, sem internet e sem mexer no cofre de verdade.

O script mexe ao mesmo tempo nas notas do Obsidian e nas issues do GitHub. Por isso
cada teste monta um cofre de mentira numa pasta temporária e troca o GitHub por um
"dublê" (`GitHubFalso`): uma classe com os mesmos métodos, que guarda as issues na
memória e anota cada mudança pedida. Assim dá para conferir o que o script faria
em cada situação (só a nota mudou, só a issue mudou, os dois mudaram…).

Rode na pasta do repositório:
    python -m unittest discover -s testes -v
Usa só a biblioteca padrão do Python (unittest).
"""
import copy
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
import sincronizar_backlog as sb  # noqa: E402


class GitHubFalso:
    """Faz o papel da classe GitHub do script, guardando tudo na memória."""

    def __init__(self, issues, rotulos=('P1', 'P2', 'tema: mapa', 'fazendo', 'engavetado')):
        self.issues = {n: copy.deepcopy(i) for n, i in issues.items()}
        self.existentes = set(rotulos)
        self.atualizacoes = []
        self.criadas = []

    def issue(self, numero):
        return self.issues[numero]

    def atualizar(self, numero, **campos):
        self.atualizacoes.append((numero, campos))
        issue = self.issues[numero]
        if 'labels' in campos:
            issue['labels'] = [{'name': nome} for nome in campos['labels']]
        for chave in ('state', 'state_reason', 'body'):
            if chave in campos:
                issue[chave] = campos[chave]
        return issue

    def criar(self, **campos):
        numero = 900 + len(self.criadas)
        self.criadas.append(campos)
        return {'html_url': f'https://github.com/exemplo/repo/issues/{numero}'}

    def rotulos(self):
        return set(self.existentes)


def issue_solta(estado='open', motivo=None, rotulos=()):
    return {'state': estado, 'state_reason': motivo, 'labels': [{'name': r} for r in rotulos], 'body': 'texto'}


def nota(titulo, status, sincronizado=None, issue=None, chave=None, grupos='["Mapa"]', prioridade='P1'):
    linhas = ['tipo: "tarefa"', f'grupos: {grupos}', f'status: "{status}"']
    if sincronizado:
        linhas.append(f'sincronizado: "{sincronizado}"')
    if chave:
        linhas.append(f'chave: "{chave}"')
    if issue:
        linhas.append(f'issue: "https://github.com/exemplo/repo/issues/{issue}"')
    linhas.append(f'prioridade: {prioridade}')
    return '---\n' + '\n'.join(linhas) + f'\n---\n\n# {titulo}\n\nDescrição da tarefa.\n'


class CofreDeMentira(unittest.TestCase):
    """Cria uma pasta temporária com a estrutura do backlog para cada teste."""

    def setUp(self):
        self._pasta = tempfile.TemporaryDirectory()
        self.cofre = Path(self._pasta.name)
        self.backlog = self.cofre / sb.PASTA_BACKLOG
        self.backlog.mkdir(parents=True)
        self.mensagens = []

    def tearDown(self):
        self._pasta.cleanup()

    def escrever(self, nome, texto):
        (self.backlog / f'{nome}.md').write_text(texto, encoding='utf-8')

    def ler(self, nome):
        return sb.Nota(self.backlog / f'{nome}.md')

    def rodar(self, gh, aplicar=True, criar=False):
        return sb.sincronizar(self.cofre, gh, aplicar, criar, saida=self.mensagens.append)


class TestesDasFuncoesPequenas(unittest.TestCase):
    def test_chave_tira_acentos_e_espacos(self):
        self.assertEqual(sb.chave_de('Criar a Oficina'), 'criar-a-oficina')
        self.assertEqual(sb.chave_de('Devolver o título principal (h1) à página'), 'devolver-o-titulo-principal-h1-a-pagina')

    def test_status_da_issue(self):
        self.assertEqual(sb.status_da_issue(issue_solta()), 'A fazer')
        self.assertEqual(sb.status_da_issue(issue_solta(rotulos=['fazendo'])), 'Fazendo')
        self.assertEqual(sb.status_da_issue(issue_solta('closed', 'completed')), 'Feito')
        self.assertEqual(sb.status_da_issue(issue_solta('closed', 'not_planned')), 'Engavetado')

    def test_item_da_checklist(self):
        corpo = '- [ ] Primeira <!-- chave:um -->\n- [x] Segunda <!-- chave:dois -->\n'
        self.assertFalse(sb.item_da_checklist(corpo, 'um'))
        self.assertTrue(sb.item_da_checklist(corpo, 'dois'))
        self.assertIsNone(sb.item_da_checklist(corpo, 'tres'))


class TestesDaNota(CofreDeMentira):
    def test_definir_troca_ou_acrescenta_depois_do_status_sem_mexer_no_texto(self):
        self.escrever('Tarefa', nota('Tarefa', 'A fazer'))
        n = self.ler('Tarefa')
        n.definir('status', 'Feito')
        n.definir('chave', 'tarefa')
        n.salvar()
        texto = (self.backlog / 'Tarefa.md').read_text(encoding='utf-8')
        self.assertIn('status: "Feito"\nchave: "tarefa"', texto)
        self.assertTrue(texto.endswith('# Tarefa\n\nDescrição da tarefa.\n'))
        self.assertEqual(self.ler('Tarefa').titulo, 'Tarefa')


class TestesDaSincronizacao(CofreDeMentira):
    def test_simulacao_nao_grava_nada(self):
        original = nota('Tarefa', 'Feito', 'A fazer', issue=1)
        self.escrever('Tarefa', original)
        gh = GitHubFalso({1: issue_solta()})
        resumo = self.rodar(gh, aplicar=False)
        self.assertEqual(resumo['para o GitHub'], 1)
        self.assertEqual(gh.atualizacoes, [])
        self.assertEqual((self.backlog / 'Tarefa.md').read_text(encoding='utf-8'), original)

    def test_so_a_nota_mudou_fecha_a_issue(self):
        self.escrever('Tarefa', nota('Tarefa', 'Feito', 'A fazer', issue=1))
        gh = GitHubFalso({1: issue_solta()})
        self.rodar(gh)
        self.assertEqual(gh.issues[1]['state'], 'closed')
        self.assertEqual(gh.issues[1]['state_reason'], 'completed')
        self.assertEqual(self.ler('Tarefa').get('sincronizado'), 'Feito')

    def test_so_a_issue_mudou_atualiza_a_nota(self):
        self.escrever('Tarefa', nota('Tarefa', 'A fazer', 'A fazer', issue=1))
        gh = GitHubFalso({1: issue_solta('closed', 'completed')})
        resumo = self.rodar(gh)
        self.assertEqual(resumo['para a nota'], 1)
        self.assertEqual(self.ler('Tarefa').get('status'), 'Feito')
        self.assertEqual(gh.atualizacoes, [])

    def test_issue_engavetada_engaveta_a_nota(self):
        self.escrever('Tarefa', nota('Tarefa', 'A fazer', 'A fazer', issue=1))
        gh = GitHubFalso({1: issue_solta('closed', 'not_planned', ['engavetado'])})
        self.rodar(gh)
        self.assertEqual(self.ler('Tarefa').get('status'), 'Engavetado')

    def test_nota_fazendo_coloca_o_rotulo(self):
        self.escrever('Tarefa', nota('Tarefa', 'Fazendo', 'A fazer', issue=1))
        gh = GitHubFalso({1: issue_solta(rotulos=['P1'])})
        self.rodar(gh)
        self.assertEqual({r['name'] for r in gh.issues[1]['labels']}, {'P1', 'fazendo'})
        self.assertEqual(gh.issues[1]['state'], 'open')

    def test_os_dois_mudaram_e_conflito_sem_mexer_em_nada(self):
        original = nota('Tarefa', 'Feito', 'A fazer', issue=1)
        self.escrever('Tarefa', original)
        gh = GitHubFalso({1: issue_solta('closed', 'not_planned')})
        resumo = self.rodar(gh)
        self.assertEqual(resumo['conflitos'], 1)
        self.assertEqual(gh.atualizacoes, [])
        self.assertEqual((self.backlog / 'Tarefa.md').read_text(encoding='utf-8'), original)

    def test_iguais_nao_mudam(self):
        self.escrever('Tarefa', nota('Tarefa', 'A fazer', 'A fazer', issue=1))
        gh = GitHubFalso({1: issue_solta()})
        resumo = self.rodar(gh)
        self.assertEqual(resumo['iguais'], 1)
        self.assertEqual(gh.atualizacoes, [])

    def test_tarefa_de_entrega_marca_o_item_da_checklist(self):
        corpo = '<!-- backlog-jd:JD-01 -->\n- [ ] Tarefa <!-- chave:tarefa -->\n- [ ] Outra <!-- chave:outra -->\n'
        self.escrever('Tarefa', nota('Tarefa', 'Feito', 'A fazer', issue=5, chave='tarefa'))
        gh = GitHubFalso({5: {**issue_solta(), 'body': corpo}})
        self.rodar(gh)
        self.assertIn('- [x] Tarefa <!-- chave:tarefa -->', gh.issues[5]['body'])
        self.assertIn('- [ ] Outra <!-- chave:outra -->', gh.issues[5]['body'])
        self.assertEqual(gh.issues[5]['state'], 'open')

    def test_entrega_sem_o_item_gera_aviso(self):
        self.escrever('Tarefa', nota('Tarefa', 'Feito', 'A fazer', issue=5, chave='sumiu'))
        gh = GitHubFalso({5: {**issue_solta(), 'body': '<!-- backlog-jd:JD-01 -->\n- [ ] Outra <!-- chave:outra -->\n'}})
        resumo = self.rodar(gh)
        self.assertEqual(resumo['avisos'], 1)
        self.assertEqual(gh.atualizacoes, [])

    def test_criar_issue_para_tarefa_nova(self):
        self.escrever('Tarefa nova', nota('Tarefa nova', 'A fazer', grupos='["Mapa", "Inexistente"]', prioridade='P2'))
        gh = GitHubFalso({})
        resumo = self.rodar(gh, criar=True)
        self.assertEqual(resumo['novas issues'], 1)
        criada = gh.criadas[0]
        self.assertEqual(criada['title'], 'Tarefa nova')
        self.assertEqual(sorted(criada['labels']), ['P2', 'tema: mapa'])  # só rótulos que existem
        self.assertIn('<!-- chave:tarefa-nova -->', criada['body'])
        n = self.ler('Tarefa nova')
        self.assertTrue(n.get('issue').endswith('/issues/900'))
        self.assertEqual(n.get('chave'), 'tarefa-nova')
        self.assertEqual(n.get('sincronizado'), 'A fazer')

    def test_area_vira_prefixo_e_rotulo(self):
        texto = nota('Tarefa nova', 'A fazer').replace('prioridade: P1', 'area_maturidade: "Testes"\nprioridade: P1')
        self.escrever('Tarefa nova', texto)
        gh = GitHubFalso({})
        self.rodar(gh, criar=True)
        criada = gh.criadas[0]
        self.assertEqual(criada['title'], '[Testes] Tarefa nova')
        self.assertIn('área: testes', criada['labels'])
        self.assertEqual(self.ler('Tarefa nova').get('chave'), 'tarefa-nova')  # a chave não leva o prefixo

    def test_area_desconhecida_gera_aviso_e_fica_sem_prefixo(self):
        texto = nota('Tarefa nova', 'A fazer').replace('prioridade: P1', 'area_maturidade: "Jardinagem"\nprioridade: P1')
        self.escrever('Tarefa nova', texto)
        gh = GitHubFalso({})
        resumo = self.rodar(gh, criar=True)
        self.assertEqual(resumo['avisos'], 1)
        self.assertEqual(gh.criadas[0]['title'], 'Tarefa nova')

    def test_sem_criar_tarefa_nova_fica_como_esta(self):
        self.escrever('Tarefa nova', nota('Tarefa nova', 'A fazer'))
        gh = GitHubFalso({})
        resumo = self.rodar(gh)
        self.assertEqual(resumo['novas issues'], 0)
        self.assertEqual(gh.criadas, [])

    def test_ideias_sao_ignoradas(self):
        self.escrever('Ideia', nota('Ideia', 'A fazer').replace('tipo: "tarefa"', 'tipo: "ideia"'))
        gh = GitHubFalso({})
        resumo = self.rodar(gh, criar=True)
        self.assertEqual(sum(resumo.values()), 0)


if __name__ == '__main__':
    unittest.main()
