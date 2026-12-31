"""Testes da ligação do Meu Quintal com a planilha do Google, no navegador.

A planilha é de mentira: o teste responde no lugar do Google, sem internet. As contas da
sincronia e o código da planilha têm testes próprios, em testes/sincronia.test.mjs.

- Sem ligar, a página não faz nenhum pedido para fora.
- Ligar, mandar as marcas do site, trazer as da planilha e plantar o que só existe nela.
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

    def __init__(self, marcas=None, vagas=3, ano='2027'):
        self.marcas, self.vagas, self.ano = marcas or {}, vagas, ano
        self.sessoes, self.pedidos, self.erro = [], [], None

    def responder(self, rota):
        pedido = json.loads(rota.request.post_data)
        self.pedidos.append(pedido['acao'])
        if pedido['acao'] == 'gravar':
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
            'ok': True, 'marcas': self.marcas, 'vagas': self.vagas,
            'meses': [f'{self.ano}-{m:02}' for m in range(1, 13)],
            'nomes': [{'nome': n, 'tipo': 'Projeto de estudo', 'vezes': 4} for n in self.marcas],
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

    def plantar(self, nome, tipo='habito'):
        self.pagina.locator('details:has(#form-canteiro) > summary').click()
        self.pagina.locator(f'#form-canteiro [name="tipo"][value="{tipo}"]').check()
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
        self.pagina.get_by_role('button', name='Regar hoje: Ler').click()
        self.pagina.clock.run_for(20000)
        self.assertEqual(self.pedidos_de_fora, [])
        self.ligar('https://exemplo.com/macros/s/AKfycb-endereco_de_teste_0123456789/exec')
        self.esperar('não parece o endereço')
        self.assertEqual(self.pedidos_de_fora, [])

    def test_as_marcas_vao_e_voltam(self):
        planilha = PlanilhaDeMentira({'Inglês': {'2027-01-04': 'rega', '2027-01-05': 'pousio'}})
        self.abrir(planilha)
        self.plantar('Ler')
        self.pagina.get_by_role('button', name='Regar hoje: Ler').click()
        self.ligar()
        self.esperar('1 marca foi para a planilha')
        self.assertEqual(planilha.marcas['Ler'], {'2027-01-10': 'rega'})
        # O que só existe na planilha vem com um toque, com o tipo e as marcas.
        self.pagina.get_by_role('button', name='Plantar no quintal').click()
        self.esperar('2 marcas vieram de lá')
        ingles = self.pagina.evaluate(f'{GUARDADO}.canteiros[1]')
        self.assertEqual([ingles[c] for c in ('nome', 'tipo', 'vezes', 'regas', 'pousios')],
                         ['Inglês', 'estudo', 4, ['2027-01-04'], ['2027-01-05']])
        # Trocar de página logo depois não sincroniza de novo: a linha conta como ficou.
        quantos = len(planilha.pedidos)
        self.ir('')
        linha = self.pagina.locator('#planilha-agora')
        self.assertIn('2 marcas vieram de lá', linha.inner_text())
        self.assertEqual(len(planilha.pedidos), quantos)
        # Uma mudança no site vai sozinha, alguns segundos depois.
        self.pagina.get_by_role('button', name='Ler: regado hoje. Desmarcar').click()
        self.pagina.clock.run_for(6000)
        self.pagina.wait_for_function(
            "document.getElementById('planilha-agora').textContent.includes('1 marca foi para a planilha')")
        self.assertEqual(planilha.marcas['Ler'], {})
        # E a mudança que veio da planilha não dispara outra sincronia em seguida.
        quantos = len(planilha.pedidos)
        self.pagina.clock.run_for(20000)
        self.assertEqual(len(planilha.pedidos), quantos)

    def test_trocar_de_pagina_antes_da_hora_nao_perde_a_marca(self):
        planilha = PlanilhaDeMentira({'Ler': {}})
        self.abrir(planilha)
        self.plantar('Ler')
        self.ligar()
        self.esperar('tudo igual')
        self.ir('')
        self.pagina.get_by_role('button', name='Regar hoje: Ler').click()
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
