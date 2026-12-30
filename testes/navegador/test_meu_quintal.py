"""Testes do Meu Quintal (meu-quintal/index.html).

- Plantar um hábito, regar, desmarcar e pôr em pousio, com o foco no lugar.
- Uma sessão completa rega o que a pessoa escolheu e abre a pausa; o relógio continua certo
  depois de recarregar a página.
- Meta concluída dá uma orquídea, que entra no Caderno de achados.
- Projeto do ano, Cesta da Estação, cópia de segurança e apagar tudo.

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
        self.pagina.goto(self.base + 'meu-quintal/index.html')
        self.pagina.wait_for_selector('#planta-do-canteiro input', state='attached')
        # Daqui em diante, o tempo só anda quando o teste manda (clock.run_for).
        self.pagina.clock.pause_at('2026-12-30T10:05:00')

    def preencher(self, formulario, **campos):
        self.pagina.locator(f'details:has(#{formulario}) > summary').click()
        for nome, valor in campos.items():
            campo = self.pagina.locator(f'#{formulario} [name="{nome}"]')
            if campo.evaluate('(c) => c.tagName') == 'SELECT':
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

    def test_regar_desmarcar_e_pousio(self):
        self.assertTrue(self.pagina.locator('#sem-canteiros').is_visible())
        self.preencher('form-canteiro', nome='Ler', quando='estacao', pousio='1')
        self.assertFalse(self.pagina.locator('#sem-canteiros').is_visible())
        self.botao('Regar hoje: Ler').click()
        self.assertIn('broto', self.aviso())
        # A tela se redesenhou, e o foco ficou no mesmo botão.
        self.assertIn('Regado hoje', self.pagina.evaluate('document.activeElement.textContent'))
        self.botao('Pousio hoje: Ler').click()
        c = self.pagina.evaluate(f'{GUARDADO}.canteiros[0]')
        self.assertEqual((c['regas'], c['pousios'], c['ate']), ([], ['2026-12-30'], '2027-03-19'))
        self.botao('Ler: sair do pousio').click()
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros[0].pousios'), [])
        # Tirar da lista pede para confirmar, e o que foi regado não se perde.
        self.botao('Tirar da lista: Ler').click()
        self.assertEqual(self.pagina.locator('.canteiro').count(), 1)
        self.botao('Tirar da lista?').click()
        self.assertEqual(self.pagina.locator('.canteiro').count(), 0)
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.canteiros.length'), 1)

    def test_bloco_de_duas_horas_e_cacto(self):
        self.preencher('form-pomar')
        self.preencher('form-cacto')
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
        self.assertEqual(relogio.inner_text(), '15:00')
        self.pagina.locator('#parar-um-pouco').click()
        self.pagina.clock.run_for(600 * 1000)
        self.assertEqual(relogio.inner_text(), '15:00', 'parado, o tempo não anda')
        self.pagina.locator('#parar-um-pouco').click()
        self.pagina.clock.run_for(5 * 60 * 1000)
        self.pagina.locator('#encerrar').click()
        self.assertIn('Escrever foi regado', self.aviso())
        # Uma sessão de menos de cinco minutos não rega nada.
        self.cultivar(0, 'Só cultivar', passar=60)
        self.pagina.locator('#encerrar').click()
        self.assertIn('não rega nada', self.aviso())
        self.assertEqual(self.pagina.evaluate(f'{GUARDADO}.sessoes.length'), 1)

    def test_meta_concluida_vira_orquidea_no_caderno(self):
        self.preencher('form-meta', nome='Inglês', alvo='1')
        self.preencher('form-meta', nome='Curso', medida='aulas', alvo='2')
        self.cultivar(90, 'Meta: Inglês')
        self.assertIn('Meta concluída: Inglês', self.aviso())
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
        self.botao('Regar hoje: =Ler').click()
        self.preencher('form-projeto', nome='Um ano de inglês', plano='Dois livros')
        self.assertIn('Verão 2027', self.pagina.locator('#projeto-do-ano').inner_text())
        self.assertIn('=Ler', self.pagina.locator('#cesta').inner_text())
        with tempfile.TemporaryDirectory() as pasta:
            arquivos = {}
            for botao in ('baixar-cesta', 'baixar-copia', 'baixar-planilha'):
                with self.pagina.expect_download() as baixado:
                    self.pagina.locator(f'#{botao}').click()
                arquivos[botao] = Path(pasta) / baixado.value.suggested_filename
                baixado.value.save_as(arquivos[botao])
            self.assertTrue(arquivos['baixar-cesta'].read_bytes().startswith(b'\x89PNG'))
            # Um nome que começa com "=" não pode virar fórmula na planilha.
            self.assertIn('"\'=Ler"', arquivos['baixar-planilha'].read_text(encoding='utf-8-sig'))
            self.pagina.locator('#apagar-tudo button').click()
            self.pagina.locator('#apagar-tudo button').click()
            self.assertEqual(self.pagina.locator('.canteiro').count(), 0)
            estragada = Path(pasta) / 'estragada.json'
            estragada.write_text(json.dumps({'versao': 1}), encoding='utf-8')
            self.pagina.locator('#restaurar-copia').set_input_files(estragada)
            self.pagina.wait_for_function("document.querySelector('#quintal-aviso').textContent.includes('não é uma cópia')")
            self.pagina.locator('#restaurar-copia').set_input_files(arquivos['baixar-copia'])
            self.pagina.wait_for_selector('.canteiro')
        self.pagina.locator('#trocar-modo').click()
        self.assertEqual(self.html('mode'), 'night')


if __name__ == '__main__':
    unittest.main()
