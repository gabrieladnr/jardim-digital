"""Testes da ligação do Meu Quintal com a planilha do Google, no navegador.

A planilha é de mentira: o teste responde no lugar do Google, sem internet. As contas da
sincronia e o código da planilha têm testes próprios, em testes/sincronia.test.mjs.

- Sem ligar, a página não faz nenhum pedido para fora.
- Ligar: os nomes e os projetos da planilha viram canteiros e metas, e as marcas vão e voltam.
- Escolher a planta depois, trocar um nome no site e não trazer de volta o que a pessoa apagou.
- Uma planilha com o código antigo ou com colunas soltas continua funcionando.
- Endereço errado, planilha com erro, desligar e apagar tudo.
    python -m unittest discover -s testes/navegador -v
"""
import json
import unittest

from test_comportamento import SiteNoNavegador
from test_meu_quintal import GUARDADO

ENDERECO = 'https://script.google.com/macros/s/AKfycb-endereco_de_teste_0123456789/exec'


class PlanilhaDeMentira:
    """Guarda as marcas por nome e responde como o meu-quintal-planilha.gs."""

    def __init__(self, marcas=None, vagas=3, ano='2027', projetos=(), versao=2):
        self.marcas, self.vagas, self.ano = marcas or {}, vagas, ano
        self.projetos, self.versao = list(projetos), versao
        self.sessoes, self.pedidos, self.erro = [], [], None

    def responder(self, rota):
        pedido = json.loads(rota.request.post_data)
        self.pedidos.append(pedido['acao'])
        if pedido['acao'] == 'gravar':
            for r in pedido.get('renomes', []):
                self.marcas = {r['para'] if n == r['de'] else n: m for n, m in self.marcas.items()}
            for novo in pedido['novos']:
                if self.vagas:
                    self.marcas[novo['nome']], self.vagas = {}, self.vagas - 1
            for m in pedido['mudancas']:
                if m['nome'] in self.marcas:
                    self.marcas[m['nome']][m['dia']] = m['marca']
                    if not m['marca']:
                        del self.marcas[m['nome']][m['dia']]
            self.sessoes += pedido['sessoes']
        dados = {'ok': False, 'erro': self.erro} if self.erro else {
            'ok': True, 'versao': self.versao, 'projetos': self.projetos, 'marcas': self.marcas, 'vagas': self.vagas,
            'meses': [f'{self.ano}-{m:02}' for m in range(1, 13)],
            # O código antigo não contava o número da linha.
            'nomes': [{'nome': n, 'tipo': 'Projeto de estudo', 'vezes': 4,
                       'n': i if self.versao > 1 else 0} for i, n in enumerate(self.marcas, 1)],
            'sessoes': [s['id'] for s in self.sessoes],
        }
        rota.fulfill(status=200, headers={'access-control-allow-origin': '*'},
                     content_type='application/json', body=json.dumps(dados))


class TestesDaPlanilha(SiteNoNavegador):
    def abrir(self, planilha, hoje='2027-01-10'):
        self.pedidos_de_fora = []
        self.pagina.on('request', lambda r: self.pedidos_de_fora.append(r.url)
                       if not r.url.startswith((self.base, 'data:', 'blob:')) else None)
        self.pagina.route('https://script.google.com/**', planilha.responder)
        self.pagina.clock.install(time=f'{hoje}T10:00:00')
        self.ir('')

    def ir(self, pagina):
        """Abre uma das páginas do Meu Quintal ('' é a Hoje) e espera todas as partes dela."""
        self.pagina.goto(f'{self.base}meu-quintal/{pagina}')
        self.pagina.wait_for_selector('body[data-pronto]')

    def plantar(self, nome):
        self.pagina.locator('details:has(#form-canteiro) > summary').click()
        self.pagina.locator('#form-canteiro [name="nome"]').fill(nome)
        self.pagina.locator('#form-canteiro [type="submit"]').click()

    def ligar(self, endereco=ENDERECO):
        if 'ajustes' not in self.pagina.url:
            self.ir('ajustes/')
        self.pagina.locator('#form-planilha input').fill(endereco)
        self.pagina.locator('#form-planilha button').click()

    def esperar(self, frase):
        self.pagina.wait_for_function(
            "(f) => document.getElementById('estado-da-planilha').textContent.includes(f)", arg=frase)

    def test_sem_ligar_nada_sai_do_aparelho(self):
        self.abrir(PlanilhaDeMentira())
        self.plantar('Ler')
        self.pagina.get_by_role('button', name='Feito hoje: Ler').click()
        self.pagina.clock.run_for(20000)
        self.assertEqual(self.pedidos_de_fora, [])
        self.ligar('https://exemplo.com/macros/s/AKfycb-endereco_de_teste_0123456789/exec')
        self.esperar('não parece o endereço')
        self.assertEqual(self.pedidos_de_fora, [])

    def test_as_marcas_vao_e_voltam(self):
        planilha = PlanilhaDeMentira({'Inglês': {'2027-01-04': 'rega', '2027-01-05': 'pousio'}})
        self.abrir(planilha)
        self.plantar('Ler')
        self.pagina.get_by_role('button', name='Feito hoje: Ler').click()
        self.ligar()
        self.esperar('1 marca foi para a planilha')
        self.assertEqual(planilha.marcas['Ler'], {'2027-01-10': 'rega'})
        # O que só existe na planilha vem sozinho, com o tipo e as marcas.
        self.esperar('1 canteiro da planilha')
        self.esperar('2 marcas vieram de lá')
        self.assertIn('As plantas foram sorteadas', self.pagina.locator('#quintal-aviso').inner_text())
        ingles = self.pagina.evaluate(f'{GUARDADO}.canteiros[1]')
        self.assertEqual([ingles[c] for c in ('nome', 'tipo', 'porte', 'vezes', 'regas', 'pousios')],
                         ['Inglês', 'estudo', 'grande', 4, ['2027-01-04'], ['2027-01-05']])
        # Trocar de página logo depois não sincroniza de novo: a linha conta como ficou.
        quantos = len(planilha.pedidos)
        self.ir('')
        linha = self.pagina.locator('#planilha-agora')
        self.assertIn('2 marcas vieram de lá', linha.inner_text())
        self.assertEqual(len(planilha.pedidos), quantos)
        # Uma mudança no site vai sozinha, alguns segundos depois.
        self.pagina.get_by_role('button', name='Feito hoje: Ler').click()
        self.pagina.clock.run_for(6000)
        self.pagina.wait_for_function(
            "document.getElementById('planilha-agora').textContent.includes('1 marca foi para a planilha')")
        self.assertEqual(planilha.marcas['Ler'], {})
        # E a mudança que veio da planilha não dispara outra sincronia em seguida.
        quantos = len(planilha.pedidos)
        self.pagina.clock.run_for(20000)
        self.assertEqual(len(planilha.pedidos), quantos)

    def test_a_planilha_cria_os_canteiros_e_as_metas(self):
        ingles = {'n': 7, 'nome': 'Um ano de inglês', 'fim': '2027-12-10', 'horas': 150, 'feitas': 2.5}
        planilha = PlanilhaDeMentira({'Ler': {'2027-01-04': 'rega'}, 'Um ano de inglês': {}},
                                     projetos=[ingles, {**ingles, 'n': 8, 'nome': 'Sem horas', 'horas': 0}])
        self.abrir(planilha)
        self.ligar()
        self.esperar('2 canteiros e 1 meta da planilha')
        meta = self.pagina.evaluate(f'{GUARDADO}.metas')
        self.assertEqual([[m[c] for c in ('nome', 'medida', 'alvo', 'feito', 'ate')] for m in meta],
                         [['Um ano de inglês', 'horas', 150, 150, '2027-12-10']])
        # Mudar as horas na planilha muda a meta; apagar a meta no site é para sempre.
        ingles['horas'] = 100
        self.pagina.get_by_role('button', name='Sincronizar agora').click()
        self.pagina.wait_for_function(f'{GUARDADO}.metas[0].alvo === 100')
        self.ir('colheitas/')
        self.assertIn('2 h 30 min de 100 horas', self.pagina.locator('#lista-de-metas').inner_text())
        for _ in range(2):
            self.pagina.locator('#lista-de-metas').get_by_role('button', name='Apagar').click()
        self.ir('ajustes/')
        self.pagina.get_by_role('button', name='Sincronizar agora').click()
        self.esperar('tudo igual')
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.metas'), [])

    def test_escolher_a_planta_e_trocar_o_nome_depois(self):
        planilha = PlanilhaDeMentira({'Ler': {'2027-01-04': 'rega'}})
        self.abrir(planilha)
        self.ligar()
        self.esperar('1 canteiro da planilha')
        self.ir('')
        self.assertIn('(sorteada)', self.pagina.locator('.canteiro').inner_text())
        self.pagina.get_by_role('button', name='Escolher a planta: Ler').click()
        form = self.pagina.locator('#form-canteiro')
        self.assertEqual(form.locator('[name="nome"]').input_value(), 'Ler')
        # A lista já abre, e desistir não muda nada.
        self.assertTrue(self.pagina.locator('#planta-do-canteiro').is_visible())
        antes = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.pagina.locator('#desistir-da-mudanca').click()
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros[0]'), antes)
        self.assertEqual(self.pagina.evaluate('document.activeElement.textContent'), 'Escolher a planta')
        self.pagina.get_by_role('button', name='Escolher a planta: Ler').click()
        self.pagina.locator('#planta-do-canteiro').get_by_role('radio', name='Jabuticaba').check()
        form.locator('[name="nome"]').fill('Ler à noite')
        form.locator('.plantar').click()
        c = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.assertEqual((c['nome'], c['planta'], c['regas'], 'sorteada' in c),
                         ('Ler à noite', 'Plinia peruviana', ['2027-01-04'], False))
        # O nome novo vai para a mesma coluna, e não vira outro canteiro.
        self.pagina.clock.run_for(6000)
        self.pagina.wait_for_function(
            "document.getElementById('planilha-agora').textContent.includes('1 nome trocado')")
        self.assertEqual(planilha.marcas, {'Ler à noite': {'2027-01-04': 'rega'}})
        self.assertEqual(self.pagina.locator('.canteiro').count(), 1)

    def test_codigo_antigo_ainda_funciona_e_pede_o_novo(self):
        self.abrir(PlanilhaDeMentira({'Humor': {}}, versao=1))
        self.ligar()
        self.esperar('de uma versão anterior')
        self.assertIsNone(self.pagina.evaluate("localStorage.getItem('sitio-meu-quintal')"))
        self.pagina.get_by_role('button', name='Plantar no quintal').click()
        self.pagina.wait_for_function(f"{GUARDADO}.canteiros[0].nome === 'Humor'")

    def test_trocar_de_pagina_antes_da_hora_nao_perde_a_marca(self):
        planilha = PlanilhaDeMentira({'Ler': {}})
        self.abrir(planilha)
        self.plantar('Ler')
        self.ligar()
        self.esperar('tudo igual')
        self.ir('')
        self.pagina.get_by_role('button', name='Feito hoje: Ler').click()
        self.ir('cesta/')
        self.pagina.wait_for_function(
            "document.getElementById('planilha-agora').textContent.includes('1 marca foi para a planilha')")
        self.assertEqual(planilha.marcas['Ler'], {'2027-01-10': 'rega'})

    def test_apagar_tudo_nao_mexe_na_planilha(self):
        planilha = PlanilhaDeMentira({'Ler': {'2027-01-04': 'rega'}})
        self.abrir(planilha)
        self.plantar('Ler')
        self.ligar()
        self.esperar('1 marca veio de lá')
        self.pagina.locator('#apagar-tudo button').click()
        self.pagina.locator('#apagar-tudo button').click()
        self.pagina.clock.run_for(20000)
        self.assertEqual(planilha.marcas, {'Ler': {'2027-01-04': 'rega'}})
        self.assertIsNone(self.pagina.evaluate("localStorage.getItem('sitio-meu-quintal-planilha')"))
        self.assertTrue(self.pagina.locator('#form-planilha').is_visible())

    def test_erros_e_ano_fora_da_planilha_sao_explicados(self):
        planilha = PlanilhaDeMentira({'Ler': {}})
        self.abrir(planilha, hoje='2026-12-30')
        planilha.erro = 'Falta rodar a função "preparar" no Apps Script.'
        self.ligar()
        self.esperar('Falta rodar a função')
        planilha.erro = None
        self.pagina.get_by_role('button', name='Sincronizar agora').click()
        self.esperar('Hoje fica fora da planilha, que é de 2027')
        self.pagina.get_by_role('button', name='Desligar deste aparelho').click()
        self.assertTrue(self.pagina.locator('#form-planilha').is_visible())

    def test_o_tutorial_mostra_o_codigo_inteiro(self):
        self.abrir(PlanilhaDeMentira())
        self.ir('ajustes/')
        self.pagina.locator('#planilha details > summary').click()
        self.pagina.locator('#copiar-codigo').click()
        self.pagina.wait_for_function("document.getElementById('codigo-da-planilha').value.includes('function doPost')")
        self.assertTrue(self.pagina.locator('#codigo-da-planilha').is_visible())
        modelo = self.pagina.locator('#planilha a[download]').get_attribute('href')
        self.assertEqual(self.pagina.request.get(self.base + 'meu-quintal/ajustes/' + modelo).status, 200)


if __name__ == '__main__':
    unittest.main()
