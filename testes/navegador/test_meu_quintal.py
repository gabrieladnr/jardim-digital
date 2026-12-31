"""Testes do Meu Quintal (meu-quintal/: Hoje, Colheitas, Cesta e Ajustes).

- Plantar em três perguntas: o tempo decide o porte, a planta vem sorteada e dá para trocar.
- Marcar como feito, desmarcar e pôr em pousio, com o foco no lugar.
- Uma sessão completa vale para o que a pessoa escolheu e abre a pausa; o relógio continua certo
  depois de recarregar a página.
- Meta concluída dá uma orquídea, que entra no Caderno de achados.
- Projeto do ano, Cesta da Estação, cópia de segurança e apagar tudo.
- As quatro páginas: a sessão continua e termina em qualquer uma, os links antigos chegam ao lugar
  certo, o botão Voltar não traz dados velhos e, sem lugar para guardar, dá para baixar a cópia.

O relógio do navegador é controlado pelo teste: nenhum minuto é esperado de verdade.
    python -m unittest discover -s testes/navegador -v
"""
import json
import tempfile
import unittest
from pathlib import Path

from test_comportamento import SiteNoNavegador

GUARDADO = "JSON.parse(localStorage.getItem('sitio-meu-quintal'))"


class TestesDoMeuQuintal(SiteNoNavegador):
    def setUp(self):
        super().setUp()
        self.pagina.clock.install(time='2026-12-30T10:00:00')
        self.abrir()
        # Daqui em diante, o tempo só anda quando o teste manda (clock.run_for).
        self.pagina.clock.pause_at('2026-12-30T10:05:00')

    def abrir(self, pagina=''):
        """Abre uma das páginas ('' é a Hoje) e espera todas as partes dela."""
        self.pagina.goto(f'{self.base}meu-quintal/{pagina}')
        self.pagina.wait_for_selector('body[data-pronto]')

    def ir(self, nome):
        """Troca de página pelo menu."""
        self.pagina.locator('.quintal-menu').get_by_role('link', name=nome).click()
        self.pagina.wait_for_selector('body[data-pronto] .quintal-menu [aria-current]:has-text("%s")' % nome)

    def preencher(self, formulario, **campos):
        self.pagina.locator(f'details:has(#{formulario}) > summary').click()
        for nome, valor in campos.items():
            campo = self.pagina.locator(f'#{formulario} [name="{nome}"]')
            if campo.evaluate('(c) => c.tagName') == 'SELECT':
                if not campo.is_visible():
                    self.pagina.locator('.mais-opcoes > summary').click()
                campo.select_option(valor)
            else:
                campo.fill(valor)
        self.pagina.locator(f'#{formulario} [type="submit"]').click()

    def aviso(self):
        return self.pagina.locator('#quintal-aviso').inner_text()

    def cultivar(self, minutos, alvo, passar=None):
        """Começa uma sessão e adianta o relógio (até o fim dela, se `passar` não disser outra coisa)."""
        self.pagina.locator(f'[name="duracao"][value="{minutos}"]').check()
        opcao = self.pagina.locator('#alvo-da-sessao option', has_text=alvo).first.get_attribute('value')
        self.pagina.locator('#alvo-da-sessao').select_option(opcao)
        self.pagina.locator('#comecar').click()
        self.pagina.clock.run_for((passar or minutos * 60 + 1) * 1000)

    def botao(self, nome):
        return self.pagina.get_by_role('button', name=nome)

    def test_marcar_desmarcar_e_pousio(self):
        self.assertTrue(self.pagina.locator('#sem-canteiros').is_visible())
        self.preencher('form-canteiro', nome='Ler', quando='2027-03-19', pousio='1')
        self.assertFalse(self.pagina.locator('#sem-canteiros').is_visible())
        self.botao('Feito hoje: Ler').click()
        self.assertIn('broto', self.aviso())
        # A tela se redesenhou, e o foco ficou no mesmo botão.
        self.assertEqual(self.pagina.evaluate('document.activeElement.textContent'), '✓ Feito hoje')
        self.assertEqual(self.botao('Feito hoje: Ler').get_attribute('aria-pressed'), 'true')
        self.botao('Pousio hoje: Ler').click()
        c = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.assertEqual((c['regas'], c['pousios'], c['ate']), ([], ['2026-12-30'], '2027-03-19'))
        self.assertEqual(self.botao('Pousio hoje: Ler').get_attribute('aria-pressed'), 'true')
        self.botao('Pousio hoje: Ler').click()
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros[0].pousios'), [])
        # Tirar da lista pede para confirmar, e o que foi feito não se perde.
        self.botao('Tirar da lista: Ler').click()
        self.assertEqual(self.pagina.locator('.canteiro').count(), 1)
        self.botao('Tirar da lista?').click()
        self.assertEqual(self.pagina.locator('.canteiro').count(), 0)
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros.length'), 1)

    def test_o_tempo_decide_as_plantas_e_da_para_trocar(self):
        self.pagina.locator('details:has(#form-canteiro) > summary').click()
        form = self.pagina.locator('#form-canteiro')
        nascer = self.pagina.locator('#nome-da-planta')
        plantas = "(p) => import('/js/meu-quintal/plantas.js').then((m) => m.plantasPara(p).flatMap((g) => g.plantas.map((x) => x.nome)))"
        for porte in ('pequena', 'media', 'grande'):
            form.locator(f'[name="porte"][value="{porte}"]').check()
            self.assertIn(nascer.inner_text(), self.pagina.evaluate(plantas, porte))
        # Bastante sugere um projeto longo, mas quem escolhe o tipo é quem manda.
        self.assertEqual(form.locator('[name="tipo"]').input_value(), 'estudo')
        self.pagina.locator('.mais-opcoes > summary').click()
        form.locator('[name="tipo"]').select_option('tarefa')
        form.locator('[name="porte"][value="media"]').check()
        form.locator('[name="porte"][value="grande"]').check()
        self.assertEqual(form.locator('[name="tipo"]').input_value(), 'tarefa')
        # A lista só aparece quando a pessoa quer trocar.
        lista = self.pagina.locator('#planta-do-canteiro')
        self.assertFalse(lista.is_visible())
        self.pagina.locator('#trocar-planta').click()
        self.assertTrue(lista.is_visible())
        lista.get_by_role('radio', name='Jabuticaba').check()
        self.assertEqual(nascer.inner_text(), 'Jabuticaba')
        form.locator('[name="vezes"][value="5"]').check()
        form.locator('[name="nome"]').fill('Limpar o quintal')
        form.locator('.plantar').click()
        c = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.assertEqual([c[k] for k in ('nome', 'tipo', 'porte', 'planta', 'vezes')],
                         ['Limpar o quintal', 'tarefa', 'grande', 'Plinia peruviana', 5])
        # O formulário volta ao começo.
        self.assertFalse(form.is_visible())
        self.assertEqual(form.locator('[name="porte"]:checked').get_attribute('value'), 'media')

    def test_mudar_um_canteiro_guarda_os_dias_feitos(self):
        self.preencher('form-canteiro', nome='Ler', quando='2027-03-19')
        self.botao('Feito hoje: Ler').click()
        planta = self.pagina.evaluate(f'{GUARDADO}.canteiros[0].planta')
        self.botao('Mudar: Ler').click()
        form = self.pagina.locator('#form-canteiro')
        self.assertIn('Mudar: Ler', self.pagina.locator('#titulo-de-plantar').inner_text())
        form.locator('[name="nome"]').fill('Ler no almoço')
        form.locator('[name="vezes"][value="5"]').check()
        form.locator('.plantar').click()
        c = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.assertEqual((c['nome'], c['vezes'], c['planta'], c['ate'], len(c['regas'])),
                         ('Ler no almoço', 5, planta, '2027-03-19', 1))
        self.assertEqual(self.pagina.evaluate('document.activeElement.textContent'), 'Mudar')
        # Depois de mudar, o formulário volta a plantar.
        self.preencher('form-canteiro', nome='Caminhar')
        self.assertEqual(self.pagina.locator('.canteiro').count(), 2)

    def test_bloco_de_duas_horas_e_cacto(self):
        self.ir('Colheitas')
        self.preencher('form-pomar')
        self.preencher('form-cacto')
        self.ir('Hoje')
        self.cultivar(50, 'Pomar')
        self.assertIn('faltam 1 h', self.aviso())
        self.assertTrue(self.pagina.locator('#banho-na-pausa').is_visible())
        self.pagina.clock.run_for(10 * 60 * 1000)
        self.assertIn('A pausa acabou', self.aviso())
        self.cultivar(50, 'Pomar')
        self.assertIn('fechou um bloco de 2 horas', self.aviso())
        self.pagina.locator('#encerrar').click()
        self.cultivar(15, 'Cacto')
        self.assertIn('brotinho', self.aviso())
        self.pagina.locator('#encerrar').click()
        # Cacto é só para sessão curta.
        self.pagina.locator('[name="duracao"][value="50"]').check()
        self.assertEqual(self.pagina.locator('#alvo-da-sessao option', has_text='Cacto').count(), 0)

    def test_relogio_continua_certo_depois_de_recarregar(self):
        self.preencher('form-canteiro', nome='Escrever')
        self.pagina.locator('#som-do-fim').check()
        self.cultivar(25, 'Escrever', passar=600)
        relogio = self.pagina.locator('#relogio')
        self.assertEqual(relogio.inner_text(), '15:00')
        self.pagina.reload()
        self.pagina.wait_for_selector('body[data-pronto]')
        self.assertEqual(relogio.inner_text(), '15:00')
        self.pagina.locator('#parar-um-pouco').click()
        self.pagina.clock.run_for(600 * 1000)
        self.assertEqual(relogio.inner_text(), '15:00', 'parado, o tempo não anda')
        self.pagina.locator('#parar-um-pouco').click()
        self.pagina.clock.run_for(5 * 60 * 1000)
        self.pagina.locator('#encerrar').click()
        self.assertIn('Escrever: feito hoje', self.aviso())
        # Uma sessão de menos de cinco minutos não conta.
        self.cultivar(0, 'Só cultivar', passar=60)
        self.pagina.locator('#encerrar').click()
        self.assertIn('não conta', self.aviso())
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.sessoes.length'), 1)

    def test_meta_concluida_vira_orquidea_no_caderno(self):
        self.ir('Colheitas')
        self.preencher('form-meta', nome='Inglês', alvo='1')
        self.preencher('form-meta', nome='Curso', medida='aulas', alvo='2')
        self.ir('Hoje')
        self.cultivar(90, 'Meta: Inglês')
        self.assertIn('Meta concluída: Inglês', self.aviso())
        self.ir('Colheitas')
        for _ in range(2):
            self.botao('Mais uma aula ou capítulo em Curso').click()
        self.assertIn('Meta concluída: Curso', self.aviso())
        orquideas = self.pagina.evaluate(f'{GUARDADO}.metas.map((m) => m.orquidea)')
        self.assertEqual(len(set(orquideas)), 2, 'cada meta devia dar uma orquídea diferente')
        achados = self.pagina.evaluate("JSON.parse(localStorage.getItem('sitio-achados')).mata")
        self.assertEqual(sorted(achados), sorted(orquideas))
        self.botao('Apagar Curso').click()
        self.botao('Apagar mesmo? Apagar Curso').click()
        self.assertEqual(self.pagina.locator('#lista-de-metas .colheita').count(), 1)

    def test_projeto_cesta_e_copia_de_seguranca(self):
        self.preencher('form-canteiro', nome='=Ler')
        self.botao('Feito hoje: =Ler').click()
        self.ir('Colheitas')
        self.preencher('form-projeto', nome='Um ano de inglês', plano='Dois livros')
        self.assertIn('Verão 2027', self.pagina.locator('#projeto-do-ano').inner_text())
        self.ir('Cesta')
        self.assertIn('=Ler', self.pagina.locator('#cesta').inner_text())
        with tempfile.TemporaryDirectory() as pasta:
            arquivos = {}
            for botao in ('baixar-cesta', 'baixar-copia', 'baixar-planilha'):
                if botao == 'baixar-copia':
                    self.ir('Ajustes')
                with self.pagina.expect_download() as baixado:
                    self.pagina.locator(f'#{botao}').click()
                arquivos[botao] = Path(pasta) / baixado.value.suggested_filename
                baixado.value.save_as(arquivos[botao])
            self.assertTrue(arquivos['baixar-cesta'].read_bytes().startswith(b'\x89PNG'))
            # Um nome que começa com "=" não pode virar fórmula na planilha.
            self.assertIn('"\'=Ler"', arquivos['baixar-planilha'].read_text(encoding='utf-8-sig'))
            self.pagina.locator('#apagar-tudo button').click()
            self.pagina.locator('#apagar-tudo button').click()
            self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros'), [])
            estragada = Path(pasta) / 'estragada.json'
            estragada.write_text(json.dumps({'versao': 1}), encoding='utf-8')
            self.pagina.locator('#restaurar-copia').set_input_files(estragada)
            self.pagina.wait_for_function("document.querySelector('#quintal-aviso').textContent.includes('não é uma cópia')")
            self.pagina.locator('#restaurar-copia').set_input_files(arquivos['baixar-copia'])
            self.pagina.wait_for_function(f'{GUARDADO}.canteiros.length === 1')
        self.ir('Hoje')
        self.assertEqual(self.pagina.locator('.canteiro').count(), 1)
        self.pagina.locator('#trocar-modo').click()
        self.assertEqual(self.html('mode'), 'night')

    def test_a_sessao_continua_e_termina_em_outra_pagina(self):
        self.preencher('form-canteiro', nome='Escrever')
        self.cultivar(25, 'Escrever', passar=600)
        self.ir('Cesta')
        faixa = self.pagina.locator('#sessao-agora')
        self.assertIn('15:00', faixa.inner_text())
        self.assertIn('Cultivando Escrever', faixa.inner_text())
        self.pagina.clock.run_for(15 * 60 * 1000 + 1000)
        self.assertIn('Escrever: feito hoje', self.aviso())
        self.assertIn('Pausa', faixa.inner_text())
        self.assertIn('25 min', self.pagina.locator('.cesta-numeros').inner_text())
        faixa.get_by_role('link').click()
        self.pagina.wait_for_selector('body[data-pronto][data-pagina="hoje"]')
        self.assertTrue(self.pagina.locator('#banho-na-pausa').is_visible())

    def test_links_antigos_levam_para_a_pagina_certa(self):
        for antigo, novo in (('#planilha', 'ajustes/#planilha'), ('#titulo-cesta', 'cesta/'),
                             ('#titulo-projeto', 'colheitas/#titulo-projeto')):
            self.pagina.goto('about:blank')
            self.pagina.goto(f'{self.base}meu-quintal/{antigo}')
            self.pagina.wait_for_url(f'**/meu-quintal/{novo}')

    def test_uma_tela_antiga_nao_apaga_o_que_mudou_depois(self):
        self.preencher('form-canteiro', nome='Ler')
        # Outra aba (ou a página guardada pelo botão Voltar) planta mais um, e esta não fica sabendo.
        self.pagina.evaluate(f'''() => {{
            const q = {GUARDADO};
            q.canteiros.push({{ ...q.canteiros[0], id: 'outro', nome: 'Caminhar' }});
            localStorage.setItem('sitio-meu-quintal', JSON.stringify(q));
        }}''')
        self.botao('Feito hoje: Ler').click()
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros.map((c) => c.nome)'), ['Ler', 'Caminhar'])
        self.assertEqual(self.pagina.locator('.canteiro').count(), 2)

    def test_sem_lugar_para_guardar_a_copia_esta_em_qualquer_pagina(self):
        self.pagina.add_init_script(
            "Storage.prototype.setItem = () => { throw new Error('sem lugar'); }")
        self.abrir('colheitas/')
        self.assertFalse(self.pagina.locator('#nao-guardou').is_visible())
        self.preencher('form-meta', nome='Inglês')
        self.assertTrue(self.pagina.locator('#nao-guardou').is_visible())
        with self.pagina.expect_download() as baixado:
            self.botao('Baixar a cópia agora').click()
        self.assertIn('Inglês', Path(baixado.value.path()).read_text(encoding='utf-8'))

    def test_no_celular_o_menu_fica_embaixo_e_os_canteiros_vem_antes(self):
        self.pagina.set_viewport_size({'width': 390, 'height': 844})
        menu = self.pagina.locator('.quintal-menu').bounding_box()
        self.assertAlmostEqual(menu['y'] + menu['height'], 844, delta=1)
        altura = lambda seletor: self.pagina.locator(seletor).bounding_box()['y']
        self.assertLess(altura('#titulo-canteiros'), altura('#titulo-cultivo'))
        self.assertEqual(self.pagina.evaluate('document.documentElement.scrollWidth'), 390)


if __name__ == '__main__':
    unittest.main()
