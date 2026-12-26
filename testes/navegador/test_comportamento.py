"""Testes de comportamento: o site abre num navegador de verdade e alguém "usa" ele.

Os outros testes conferem dados e scripts. Estes conferem o que acontece quando uma
pessoa clica e usa o teclado: trocar de bioma e de modo, abrir e fechar uma ficha,
abrir o menu pelo teclado, jogar uma rodada do Banho de Mangueira, ver as cenas
paradas com "reduzir movimento" e imprimir sem a navegação. Também falham
se aparecer qualquer erro de JavaScript no caminho.

Usa o Playwright, o mesmo navegador sem janela do verificar_acessibilidade.py, e o
unittest, da biblioteca padrão. Fica numa pasta à parte (testes/navegador/) porque
precisa do navegador instalado; os testes de testes/ rodam sem ele.

Rode na pasta do repositório:
    pip install playwright && python -m playwright install chromium   # uma vez
    python -m unittest discover -s testes/navegador -v
"""
import contextlib
import json
import os
import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
from verificar_acessibilidade import servidor  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402


class SiteNoNavegador(unittest.TestCase):
    """Sobe o servidor local e o navegador uma vez; cada teste abre uma página nova."""

    @classmethod
    def setUpClass(cls):
        cls._pilha = contextlib.ExitStack()
        cls.base = cls._pilha.enter_context(servidor())
        cls._playwright = cls._pilha.enter_context(sync_playwright())
        cls.navegador = cls._playwright.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        cls.navegador.close()
        cls._pilha.close()

    def setUp(self):
        # Cada teste começa sem nada guardado no navegador (bioma e modo padrão).
        self.contexto = self.navegador.new_context(viewport={'width': 1280, 'height': 900})
        self.pagina = self.contexto.new_page()
        self.erros = []
        self.pagina.on('pageerror', lambda erro: self.erros.append(str(erro)))
        # Medição de cobertura (scripts/medir_cobertura.py): só quando a variável COBERTURA
        # aponta para um arquivo. O Chromium anota quais trechos do JavaScript rodaram.
        self._cobertura = None
        if os.environ.get('COBERTURA'):
            self._cobertura = self.contexto.new_cdp_session(self.pagina)
            self._cobertura.send('Profiler.enable')
            self._cobertura.send('Profiler.startPreciseCoverage', {'callCount': False, 'detailed': True})

    def tearDown(self):
        if self._cobertura:
            # Alguns testes fecham a página antes do fim; aí a medição deles fica de fora.
            with contextlib.suppress(Exception):
                resultado = self._cobertura.send('Profiler.takePreciseCoverage')['result']
                with open(os.environ['COBERTURA'], 'a', encoding='utf-8') as arquivo:
                    arquivo.write(json.dumps([s for s in resultado if '/js/' in s['url']]) + '\n')
        self.contexto.close()
        self.assertEqual(self.erros, [], 'apareceram erros de JavaScript durante o teste')

    def abrir(self, ancora=''):
        self.pagina.goto(self.base + 'index.html' + ancora)
        self.pagina.wait_for_function("document.querySelectorAll('.map .especie-marca').length > 0")

    def html(self, atributo):
        return self.pagina.evaluate(f'document.documentElement.dataset.{atributo}')

    def ficha_aberta(self):
        return self.pagina.evaluate("document.getElementById('ficha-especie').open")


class TestesDoMural(SiteNoNavegador):
    def test_tarefas_vem_das_issues(self):
        """O mural mostra as áreas Conteúdo, Design e Navegação, com link para cada issue."""
        self.abrir()
        self.pagina.evaluate("location.hash = '#tarefas-do-sitio'")
        areas = self.pagina.locator('#tarefas details.mural-area summary').all_text_contents()
        self.assertEqual([a.split(' · ')[0] for a in areas], ['Conteúdo', 'Design', 'Navegação'])
        self.assertIn('tarefas concluídas', self.pagina.locator('#placar').text_content())
        self.assertIn('Atualizado em', self.pagina.locator('#tarefas-atualizado').text_content())
        link = self.pagina.locator('#tarefas a').first.get_attribute('href')
        self.assertRegex(link, r'^https://github\.com/gabrieladnr/jardim-digital/issues/\d+$')
        self.assertEqual(self.pagina.locator('#tarefas input[type=checkbox]').count(), 0)
        
class TestesDoCalendario(SiteNoNavegador):
    def test_dezembro_mostra_natal_e_lua_cheia(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#agenda-do-sitio'")
        self.pagina.select_option('#visao-cal', 'month')
        self.pagina.fill('#data-cal', '2026-12-10')
        self.pagina.dispatch_event('#data-cal', 'change')
        texto = self.pagina.locator('#resultado-cal').inner_text()
        self.assertIn('Feriado nacional · Natal', texto)
        self.assertIn('Lua · Lua cheia', texto)
        self.assertIn('Ponto facultativo · Véspera de Natal', texto)

    def test_visao_anual_sem_fases_da_lua(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#agenda-do-sitio'")
        self.pagina.select_option('#visao-cal', 'year')
        texto = self.pagina.locator('#resultado-cal').inner_text()
        self.assertIn('Tiradentes', texto)
        self.assertNotIn('Lua cheia', texto)


class TestesDaPagina404(SiteNoNavegador):
    def abrir_404(self, movimento, bioma='cerrado', modo='day'):
        from urllib.parse import urljoin
        self.pagina.emulate_media(reduced_motion=movimento)
        self.pagina.goto(self.base + 'index.html')
        self.pagina.evaluate(f"localStorage.setItem('sitio-bioma', '{bioma}'); localStorage.setItem('sitio-modo', '{modo}')")
        self.pagina.goto(urljoin(self.base, '/404.html'))

    def test_ave_sobrevoa_com_movimento(self):
        """A ave do Poleiro sobrevoa a 404 (#178), escondida do leitor de tela."""
        self.abrir_404('no-preference')
        ave = self.pagina.locator('.ave-voando')
        self.assertEqual(ave.get_attribute('aria-hidden'), 'true')
        self.assertEqual(ave.evaluate('e => getComputedStyle(e).animationName'), 'ave-sobrevoo')
        # A cor das asas é a do gavião-caboclo, a ave do Cerrado de dia.
        asa = self.pagina.locator('.ave-voando .pW').first.evaluate('e => getComputedStyle(e).fill')
        self.assertEqual(asa, 'rgb(168, 90, 50)')

    def test_ave_parada_com_menos_movimento_e_coruja_a_noite(self):
        self.abrir_404('reduce', 'caatinga', 'night')
        ave = self.pagina.locator('.ave-voando')
        self.assertEqual(ave.evaluate('e => getComputedStyle(e).animationName'), 'none')
        self.assertTrue(ave.is_visible())
        olho = self.pagina.locator('.ave-voando .pE').first.evaluate('e => getComputedStyle(e).fill')
        self.assertEqual(olho, 'rgb(244, 208, 58)')  # olho amarelo do caburé
        
class TestesDoCintilar(SiteNoNavegador):
    def test_mapa_cintila_uma_vez(self):
        """Ao abrir, o mapa ganha a classe .cintilando por um instante (#162), e ela sai."""
        self.pagina.emulate_media(reduced_motion='no-preference')
        self.abrir()
        self.pagina.wait_for_selector('.map.cintilando', state='attached', timeout=3000)
        animacao = self.pagina.evaluate("getComputedStyle(document.querySelector('.map .especie-marca')).animationName")
        self.assertEqual(animacao, 'cintilar')
        self.pagina.wait_for_selector('.map:not(.cintilando)', state='attached', timeout=4000)

    def test_sem_cintilar_com_menos_movimento(self):
        self.pagina.emulate_media(reduced_motion='reduce')
        self.abrir()
        self.pagina.wait_for_timeout(500)
        self.assertFalse(self.pagina.evaluate("document.querySelector('.map').classList.contains('cintilando')"))


class TestesDasPegadasDaMatilde(SiteNoNavegador):
    def test_trilha_de_pegadas_ate_a_toca(self):
        """Cinco pares de patas (6 blocos cada pata) vão pela rua e descem até a toca, escondidos do leitor de tela."""
        self.abrir()
        trilha = self.pagina.locator('.map .pegadas-matilde[aria-hidden="true"]')
        self.assertEqual(trilha.count(), 1)
        self.assertEqual(trilha.locator('rect').count(), 60)
        self.assertTrue(trilha.is_visible())


class TestesDaRaposa(SiteNoNavegador):
    def test_raposa_so_aparece_a_noite_e_abre_a_ficha(self):
        """A Cruzeiro-do-Sul some de dia e aparece à noite, com a espécie do bioma, e o galo se assusta."""
        self.abrir()
        self.pagina.select_option('#modo-sitio', 'day')
        self.assertEqual(self.pagina.locator('.map .raposa-da-noite').count(), 0)
        self.assertFalse(self.pagina.locator('.map .galo-alerta').is_visible())
        for bioma, especie in (('caatinga', 'Cerdocyon thous'), ('cerrado', 'Lycalopex vetulus'), ('mata', 'Lycalopex gymnocercus')):
            self.pagina.select_option('#bioma-sitio', bioma)
            self.pagina.select_option('#modo-sitio', 'night')
            raposa = self.pagina.locator('.map .raposa-da-noite')
            self.assertEqual(raposa.count(), 1)
            self.assertIn('Cruzeiro-do-Sul', raposa.get_attribute('aria-label'))
            # O galo se assusta: penas arrepiadas e "!" só com a raposa por perto.
            self.pagina.locator('#galinhas-mapa.raposa-por-perto').wait_for()
            self.assertEqual(self.pagina.locator('.map .galo-alerta').count(), 1)
            raposa.click()
            ficha = self.pagina.locator('#ficha-especie')
            ficha.wait_for(state='visible')
            self.assertIn(especie, ficha.inner_text())
            self.pagina.keyboard.press('Escape')
            self.pagina.select_option('#modo-sitio', 'day')


class TestesDaLagoaJacana(SiteNoNavegador):
    def test_lagoa_mostra_cinco_especies_por_bioma(self):
        """A Lagoa Jaçanã tem placa, item no menu e um fichário com quatro plantas e uma alga do bioma."""
        self.abrir()
        self.assertEqual(self.pagina.locator('.map .pin[href="#lagoa-jacana"]').count(), 1)
        self.assertEqual(self.pagina.locator('.side-nav a[href="#lagoa-jacana"], nav a[href="#lagoa-jacana"]').count() >= 1, True)
        for bioma, especie in (('caatinga', 'Copernicia prunifera'), ('cerrado', 'Xyris jupicai'), ('mata', 'Typha domingensis')):
            self.pagina.select_option('#bioma-sitio', bioma)
            self.pagina.goto(self.base + 'index.html#lagoa-jacana')
            cartoes = self.pagina.locator('#lagoa-jacana [data-fichario="lagoa"] > li')
            cartoes.first.wait_for()
            self.assertEqual(cartoes.count(), 5)
            self.assertIn(especie, self.pagina.locator('#lagoa-jacana [data-fichario="lagoa"]').inner_text())


class TestesDaPraca(SiteNoNavegador):
    def test_praca_tem_passarinhos_do_bioma_e_flores_do_mapa(self):
        """A Praça central tem placa, três passarinhos do bioma no Banho dos passarinhos e o fichário com as duas árvores floridas, os arbustos e as flores."""
        self.abrir()
        self.assertEqual(self.pagina.locator('.map .pin[href="#praca"]').count(), 1)
        for bioma, ave in (('caatinga', 'Dominga, o galo-de-campina'), ('cerrado', 'Chatão, o bem-te-vi'), ('mata', 'Tapiranga, o tiê-sangue')):
            self.pagina.select_option('#bioma-sitio', bioma)
            self.pagina.goto(self.base + 'index.html#praca')
            passarinhos = self.pagina.locator('#praca .praca-passarinho')
            passarinhos.first.wait_for()
            self.assertEqual(passarinhos.count(), 3)
            rotulos = ' '.join(passarinhos.nth(i).get_attribute('aria-label') for i in range(3))
            self.assertIn(ave, rotulos)
            self.assertEqual(self.pagina.locator('#praca [data-fichario] > li').count(), 21)
            # O fichário dos passarinhos: as três miniaturas, com o apelido.
            cartoes = self.pagina.locator('#praca-passarinhos-fichario > li')
            self.assertEqual(cartoes.count(), 3)
            self.assertEqual(self.pagina.locator('#praca-passarinhos-fichario svg').count(), 3)
            self.assertIn(ave.split(',')[0], self.pagina.locator('#praca-passarinhos-fichario').inner_text())
            # A paisagem clicável do mapa: 3 cartões na Caatinga e no Cerrado, 2 na Mata Atlântica.
            self.assertEqual(self.pagina.locator('#praca-paisagem-fichario > li').count(), 2 if bioma == 'mata' else 3)

    def test_passarinho_abre_a_ficha_pelo_teclado(self):
        """Um passarinho da praça recebe foco e abre a ficha com Enter."""
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.pagina.goto(self.base + 'index.html#praca')
        passarinho = self.pagina.locator('#praca .praca-passarinho').first
        passarinho.wait_for()
        passarinho.focus()
        self.pagina.keyboard.press('Enter')
        self.pagina.locator('#ficha-nome').wait_for(state='visible')
        self.assertEqual(self.pagina.locator('#ficha-nome').inner_text(), 'Canário-da-terra')
        self.assertIn('Chapinha', self.pagina.locator('#ficha-apelido').inner_text())


class TestesDoGalinheiro(SiteNoNavegador):
    def test_galinheiro_tem_cena_da_noite_e_fichas(self):
        """A cena tem as sete aves e a raposinha; os fichários têm as aves e as três raposas."""
        self.abrir()
        self.assertEqual(self.pagina.locator('.map .pin[href="#galinheiro"]').count(), 1)
        self.pagina.goto(self.base + 'index.html#galinheiro')
        cena = self.pagina.locator('#galinheiro .galinheiro-cena')
        cena.locator('.galinheiro-raposa').wait_for()
        self.assertEqual(cena.locator('.galinheiro-ave').count(), 6)
        self.assertEqual(cena.locator('.galinheiro-galo').count(), 1)
        self.assertEqual(self.pagina.locator('#galinheiro-aves-fichario > li').count(), 7)
        self.assertEqual(self.pagina.locator('#galinheiro-raposas-fichario > li').count(), 3)
        self.assertIn('Lycalopex vetulus', self.pagina.locator('#galinheiro-raposas-fichario').inner_text())
        # A raposinha abre a ficha pelo teclado.
        cena.locator('.galinheiro-raposa').focus()
        self.pagina.keyboard.press('Enter')
        self.pagina.locator('#ficha-nome').wait_for(state='visible')
        self.assertEqual(self.pagina.locator('#ficha-nome').inner_text(), 'Raposinha-do-campo')


class TestesDaCenaDaLagoa(SiteNoNavegador):
    def test_cena_da_lagoa_mostra_tudo_do_bioma(self):
        """A cena tem as 4 plantas, a alga e os 5 bichos do bioma; o peixe abre a ficha pelo teclado."""
        self.abrir()
        for bioma, peixe in (('caatinga', 'Curimatã'), ('mata', None), ('cerrado', None)):
            self.pagina.select_option('#bioma-sitio', bioma)
            self.pagina.goto(self.base + 'index.html#lagoa-jacana')
            achados = self.pagina.locator('#lagoa-jacana .lagoa-achado')
            achados.first.wait_for()
            self.assertEqual(achados.count(), 10)
            # O fichário dos bichos: as cinco miniaturas, com o apelido.
            self.assertEqual(self.pagina.locator('#lagoa-bichos-fichario > li').count(), 5)
            self.assertEqual(self.pagina.locator('#lagoa-bichos-fichario svg').count(), 5)
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.pagina.goto(self.base + 'index.html#lagoa-jacana')
        peixe = self.pagina.locator('#lagoa-jacana .lagoa-achado[aria-label^="Gonzagão"]')
        peixe.focus()
        self.pagina.keyboard.press('Enter')
        self.pagina.locator('#ficha-nome').wait_for(state='visible')
        self.assertEqual(self.pagina.locator('#ficha-nome').inner_text(), 'Curimatã')


class TestesDoPoleiro(SiteNoNavegador):
    def test_cada_ave_tem_miniatura(self):
        """As seis aves do Poleiro (de dia e de noite) ganham a miniatura em pixel art do Caderno."""
        self.abrir('#poleiro')
        cartoes = self.pagina.locator('#poleiro [data-ave-bioma]')
        self.assertEqual(cartoes.count(), 6)
        self.assertEqual(self.pagina.locator('#poleiro [data-ave-bioma] .ave-miniatura svg').count(), 6)
        self.assertEqual(self.pagina.locator('#poleiro .ave-miniatura[aria-hidden="true"]').count(), 6)


class TestesDaBiblioteca(SiteNoNavegador):
    def test_estante_com_as_15_partes_e_ficha(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#biblioteca'")
        livros = self.pagina.locator('svg.biblioteca-cena .livro-parte')
        self.assertEqual(livros.count(), 15)
        livros.nth(11).focus()
        self.pagina.keyboard.press('Enter')
        ficha = self.pagina.locator('#ficha-livro')
        self.assertTrue(ficha.is_visible())
        self.assertIn('Tecnologias', self.pagina.locator('#ficha-livro-titulo').text_content())
        self.assertEqual(self.pagina.locator('#ficha-livro-capitulos li').count(), 8)
        self.assertEqual(self.pagina.locator('#ficha-livro-capitulos').get_attribute('start'), '74')
        self.pagina.keyboard.press('Escape')
        self.assertTrue(self.pagina.evaluate("document.activeElement.classList.contains('livro-parte')"))
        self.assertEqual(self.pagina.locator('#genealogias-partes details').count(), 15)
        self.assertEqual(self.pagina.locator('svg.biblioteca-cena a[href="#caderno-de-achados"]').count(), 1)

    def test_caderno_em_cima_da_estante_da_casinha(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#casinha'")
        self.assertEqual(self.pagina.locator('svg.casa-cena:not(.biblioteca-cena) a[href="#caderno-de-achados"]').count(), 1)


class TestesDoAmbiente(SiteNoNavegador):
    def test_ficha_mostra_a_miniatura_do_caderno(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        for alvo in (".map .especie-marca[data-tipo='frutifera']", '.map .lago-morador'):
            self.pagina.locator(alvo).first.click(force=True)
            desenho = self.pagina.locator('#ficha-desenho')
            self.assertTrue(desenho.is_visible(), alvo)
            self.assertEqual(desenho.locator('svg').count(), 1, alvo)
            self.assertEqual(desenho.get_attribute('aria-hidden'), 'true')
            self.pagina.keyboard.press('Escape')

    def test_moradores_tem_so_bichos_com_nome(self):
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        lista = self.pagina.locator('#lista-especies-bioma').text_content()
        for nome in ('Matilde', 'Nhanã', 'Molenga', 'Galão da Massa', 'Pipeta', 'Gal, a irerê', 'Bandida, a traíra', 'Milton, o gavião-caboclo'):
            self.assertIn(nome, lista)
        # Plantas, abelhas e bichos sem nome ficam no Caderno de achados.
        for sem_nome in ('Pequizeiro', 'Jataí'):
            self.assertNotIn(sem_nome, lista)
        self.assertTrue(self.pagina.locator('#catalogo-bioma a[href="#caderno-de-achados"]').count())
        # #241: só o nome e a espécie, sem repetir "atende por".
        self.assertNotIn('atende por', lista)

    def test_trocar_de_bioma_muda_o_mapa_e_fica_guardado(self):
        self.abrir()
        lista_antes = self.pagina.locator('#lista-especies-bioma').text_content()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertEqual(self.html('biome'), 'cerrado')
        self.assertIn('Cerrado', self.pagina.locator('#pistas-do-bioma').text_content())
        self.assertNotEqual(self.pagina.locator('#lista-especies-bioma').text_content(), lista_antes)
        self.abrir()  # recarrega: o bioma escolhido continua
        self.assertEqual(self.html('biome'), 'cerrado')

    def test_trocar_de_modo_e_fica_guardado(self):
        self.abrir()
        self.pagina.select_option('#modo-sitio', 'night')
        self.assertEqual(self.html('mode'), 'night')
        self.abrir()
        self.assertEqual(self.html('mode'), 'night')
        self.pagina.select_option('#modo-sitio', 'day')
        self.assertEqual(self.html('mode'), 'day')


class TestesDasFichas(SiteNoNavegador):
    def test_ficha_abre_e_fecha_pelo_teclado_e_o_foco_volta(self):
        self.abrir()
        marca = self.pagina.locator('.map .especie-marca').first
        marca.focus()
        self.pagina.keyboard.press('Enter')
        self.assertTrue(self.ficha_aberta())
        self.assertTrue(self.pagina.locator('#ficha-nome').text_content().strip())
        self.pagina.keyboard.press('Escape')
        self.assertFalse(self.ficha_aberta())
        self.assertEqual(self.pagina.evaluate("document.activeElement.className"), 'especie-marca')

    def test_achar_uma_pista_conta_no_contador(self):
        self.abrir()
        self.assertIn('0 de', self.pagina.locator('#pistas-do-bioma').text_content())
        self.pagina.locator('.map .especie-marca[data-tipo="animal"]').first.click()
        self.assertTrue(self.ficha_aberta())
        self.assertIn('Animal encontrado', self.pagina.locator('#ficha-categoria').text_content())
        self.pagina.keyboard.press('Escape')
        self.assertIn('1 de', self.pagina.locator('#pistas-do-bioma').text_content())


class TestesDoMenu(SiteNoNavegador):
    def test_menu_abre_e_fecha_pelo_teclado(self):
        self.abrir()
        botao = self.pagina.locator('#toggle-menu')
        botao.focus()
        self.pagina.keyboard.press('Enter')
        self.assertEqual(botao.get_attribute('aria-expanded'), 'true')
        self.pagina.keyboard.press('Escape')
        self.assertEqual(botao.get_attribute('aria-expanded'), 'false')
        self.assertEqual(self.pagina.evaluate('document.activeElement.id'), 'toggle-menu')


class TestesDoJogo(SiteNoNavegador):
    def abrir_quintal(self):
        # O jogo só é baixado quando o Quintal aparece (#90): espera ele ficar pronto.
        self.abrir('#quintal-da-matilde')
        self.pagina.wait_for_selector('#water-canvas[data-jogo="pronto"]', state='attached')

    def test_jogo_so_e_baixado_quando_o_quintal_aparece(self):
        pedidos = []
        self.pagina.on('request', lambda pedido: pedidos.append(pedido.url))
        self.abrir()
        self.pagina.wait_for_timeout(500)
        self.assertFalse([u for u in pedidos if '/js/jogo/' in u], 'o jogo foi baixado antes de abrir o Quintal')
        self.pagina.evaluate("location.hash = '#quintal-da-matilde'")
        self.pagina.wait_for_selector('#water-canvas[data-jogo="pronto"]', state='attached')
        self.assertTrue([u for u in pedidos if u.endswith('/js/jogo/banho-de-mangueira.js')])

    def test_jogo_carregado_depois_usa_o_bioma_escolhido(self):
        # O jogo chega depois do aviso de troca de bioma: mesmo assim usa a Caatinga.
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.abrir_quintal()
        self.assertIn('Umbuzeiro', self.pagina.locator('#found-tree').text_content())
        self.assertIn('Umbuzeiro', self.pagina.locator('#jogo-cena').text_content())

    def test_jogo_pelo_teclado_descreve_a_cena_e_a_mira(self):
        """#100: quem não vê o desenho ouve o que há no quintal e onde a mira está."""
        self.abrir()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.abrir_quintal()
        canvas = self.pagina.locator('#water-canvas')
        self.assertEqual(canvas.get_attribute('aria-describedby'), 'jogo-cena jogo-teclado')
        cena = self.pagina.locator('#jogo-cena').text_content()
        self.assertIn('torneira', cena)
        self.assertIn('Pequizeiro', cena)
        self.assertTrue(self.pagina.locator('#jogo-teclado').is_visible())
        canvas.focus()
        for _ in range(14):
            self.pagina.keyboard.press('ArrowLeft')
        self.assertIn('Mira: Pequi.', self.pagina.locator('#jogo-mira').text_content())

    def test_chegar_pelo_link_do_jogo_nao_abre_a_torneira(self):
        self.abrir()
        self.pagina.evaluate("location.hash = '#banho-de-mangueira'")
        self.pagina.wait_for_selector('#water-canvas[data-jogo="pronto"]', state='attached')
        self.pagina.wait_for_timeout(500)
        self.assertTrue(self.pagina.locator('#jogo-controles').is_visible())
        self.assertEqual(self.pagina.locator('#tap').text_content().strip(), 'Abrir a torneira')

    def test_como_jogar_fica_acima_das_descobertas_e_sem_brincadeiras(self):
        self.abrir_quintal()
        self.assertEqual(self.pagina.locator('#garden-actions').count(), 0)
        self.assertEqual(self.pagina.locator('.how summary').text_content(), 'Como jogar')
        ordem = self.pagina.evaluate(
            "document.querySelector('.how').compareDocumentPosition(document.querySelector('.found-panel'))"
        )
        self.assertTrue(ordem & 4, 'Como jogar deveria vir antes das Descobertas')

    def colher_pequi_pelo_teclado(self):
        """No Cerrado, a mira chega ao pequi com as setas, e o Enter colhe."""
        canvas = self.pagina.locator('#water-canvas')
        canvas.focus()
        for _ in range(14):
            self.pagina.keyboard.press('ArrowLeft')
        self.assertIn('Mira: Pequi.', self.pagina.locator('#jogo-mira').text_content())
        self.pagina.keyboard.press('Enter')

    def test_uma_rodada_do_banho_de_mangueira(self):
        self.abrir_quintal()
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertFalse(self.pagina.locator('#jogo-controles').is_visible())
        self.pagina.click('#comecar-jogo')
        self.assertTrue(self.pagina.locator('#jogo-controles').is_visible())
        self.assertIn('Torneira aberta', self.pagina.locator('#water-status').text_content())
        # O som começa desligado (regra de acessibilidade do projeto).
        self.assertIn('som desligado', self.pagina.locator('#water-status').text_content())
        # Fechar a torneira pelo teclado.
        self.pagina.locator('#tap').focus()
        self.pagina.keyboard.press('Enter')
        self.assertIn('Torneira fechada', self.pagina.locator('#water-status').text_content())
        # Colher um fruto conta como descoberta.
        self.assertIn('Descobertas: 0', self.pagina.locator('#found-count').text_content())
        self.colher_pequi_pelo_teclado()
        self.assertIn('colhidos: 1', self.pagina.locator('#garden-discovery').text_content())
        self.assertIn('Descobertas: 1', self.pagina.locator('#found-count').text_content())

    def test_descobertas_ficam_guardadas_por_bioma(self):
        """O que se acha no jogo fica guardado no navegador e é separado por bioma (#76)."""
        self.abrir_quintal()
        self.pagina.evaluate("localStorage.removeItem('sitio-achados')")
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.pagina.click('#comecar-jogo')
        self.pagina.locator('#tap').focus()
        self.pagina.keyboard.press('Enter')  # fecha a torneira: nada mais é achado sozinho
        self.colher_pequi_pelo_teclado()
        contagem = self.pagina.locator('#found-count').text_content()
        self.assertNotIn('Descobertas: 0', contagem)
        # O total é o número de itens do painel, e a barra vai até ele.
        itens = self.pagina.locator('#found-list li').count()
        self.assertTrue(contagem.endswith(f' de {itens}'), contagem)
        self.assertEqual(self.pagina.locator('#found-bar').get_attribute('max'), str(itens))
        achados = self.pagina.evaluate("JSON.parse(localStorage.getItem('sitio-achados'))")
        self.assertIn('jogo:fruit', achados['cerrado'])
        self.assertEqual(achados['mata'], [])
        # Outro bioma, outro painel; de volta ao Cerrado, o achado continua lá.
        self.pagina.select_option('#bioma-sitio', 'mata')
        self.assertIn('Descobertas: 0', self.pagina.locator('#found-count').text_content())
        self.pagina.reload()
        self.pagina.wait_for_selector('#water-canvas[data-jogo="pronto"]', state='attached')
        self.pagina.select_option('#bioma-sitio', 'cerrado')
        self.assertEqual(self.pagina.locator('#found-count').text_content(), contagem)


class TestesDoCaderno(SiteNoNavegador):
    """Caderno de achados (#163): silhueta até achar, contador e "Ver todas as espécies"."""

    def test_achar_no_mapa_revela_no_caderno(self):
        self.abrir()
        self.pagina.evaluate("localStorage.removeItem('sitio-achados')")
        self.pagina.select_option('#bioma-sitio', 'mata')
        self.pagina.goto(self.pagina.url.split('#')[0] + '#caderno-de-achados')
        resumo = self.pagina.locator('#caderno-resumo')
        self.assertIn('Mata Atlântica: 0 de', resumo.text_content())
        self.assertEqual(self.pagina.locator('#caderno-catalogo .caderno-cartao').count(), 0)
        # Toda silhueta tem desenho e é anunciada como espécie não achada.
        silhuetas = self.pagina.locator('#caderno-catalogo .caderno-silhueta')
        self.assertGreater(silhuetas.count(), 40)
        self.assertEqual(self.pagina.locator('.caderno-silhueta svg').count(), silhuetas.count())
        # Abrir a ficha da Harpia no Poleiro conta como achado e revela a miniatura.
        self.pagina.goto(self.pagina.url.split('#')[0] + '#mapa')
        self.pagina.click('#poleiro-ave-mapa')
        self.pagina.keyboard.press('Escape')
        self.pagina.goto(self.pagina.url.split('#')[0] + '#caderno-de-achados')
        self.assertIn('Mata Atlântica: 1 de', resumo.text_content())
        self.assertEqual(self.pagina.locator('#caderno-catalogo .caderno-cartao').count(), 1)
        # "Ver todas as espécies" mostra tudo; abrir uma ficha pelo Caderno não conta.
        self.pagina.click('#caderno-ver-todas')
        cartoes = self.pagina.locator('#caderno-catalogo .caderno-cartao')
        self.assertGreater(cartoes.count(), 40)
        self.assertEqual(self.pagina.locator('.caderno-silhueta').count(), 0)
        cartoes.last.click()
        self.pagina.keyboard.press('Escape')
        self.assertIn('Mata Atlântica: 1 de', resumo.text_content())
        # Outra aba, outro bioma.
        self.pagina.click('[data-caderno-bioma="caatinga"]')
        self.assertIn('Caatinga: 0 de', resumo.text_content())
        # Com "Ver todas", a que não foi achada neste bioma tem o selo "ainda não achada".
        self.assertEqual(
            self.pagina.locator('#caderno-catalogo .caderno-ainda').count(),
            self.pagina.locator('#caderno-catalogo .caderno-cartao').count(),
        )
        self.assertIn('ainda não achada', self.pagina.locator('.caderno-ainda').first.text_content())

    def test_pegada_achada_vale_so_no_bioma_e_fica_guardada(self):
        """Achar uma pegada na Caatinga não marca nada na Mata, e continua achada depois de recarregar."""
        self.abrir()
        self.pagina.evaluate("localStorage.removeItem('sitio-achados')")
        self.pagina.reload()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        pegada = self.pagina.locator('.map .especie-marca[data-tipo="animal"]').first
        pegada.click()
        self.pagina.keyboard.press('Escape')
        self.assertEqual(pegada.get_attribute('data-descoberta'), 'true')
        self.pagina.reload()
        self.pagina.select_option('#bioma-sitio', 'caatinga')
        self.assertEqual(self.pagina.locator('.map .especie-marca[data-descoberta="true"]').count(), 1)
        self.assertIn('1 de', self.pagina.locator('#pistas-do-bioma').text_content())
        self.pagina.select_option('#bioma-sitio', 'mata')
        self.assertEqual(self.pagina.locator('.map .especie-marca[data-descoberta="true"]').count(), 0)
        self.pagina.goto(self.pagina.url.split('#')[0] + '#caderno-de-achados')
        self.assertIn('Mata Atlântica: 0 de', self.pagina.locator('#caderno-resumo').text_content())
        self.assertEqual(self.pagina.locator('#caderno-catalogo .caderno-cartao').count(), 0)
        self.pagina.click('[data-caderno-bioma="caatinga"]')
        self.assertEqual(self.pagina.locator('#caderno-catalogo .caderno-cartao').count(), 1)


if __name__ == '__main__':
    unittest.main()


class TestesDasPreferencias(SiteNoNavegador):
    """O que a pessoa pede ao sistema (menos movimento, imprimir) vale sobre o visual da tela."""

    def test_reduzir_movimento_para_as_cenas(self):
        self.contexto.close()
        self.contexto = self.navegador.new_context(viewport={'width': 1280, 'height': 900}, reduced_motion='reduce')
        self.pagina = self.contexto.new_page()
        self.pagina.on('pageerror', lambda erro: self.erros.append(str(erro)))
        for lugar in ('#casinha', '#mural', '#estufa', '#toca-da-matilde'):
            with self.subTest(lugar=lugar):
                self.abrir(lugar)
                animadas = self.pagina.evaluate(
                    """() => [...document.querySelectorAll('.casa-cena *, .estufa-cena *, .toca-cena *')]
                        .filter(e => getComputedStyle(e).animationName !== 'none').length"""
                )
                self.assertEqual(animadas, 0)

    def test_impressao_esconde_a_navegacao(self):
        for largura in (390, 1280):
            with self.subTest(largura=largura):
                self.pagina.set_viewport_size({'width': largura, 'height': 900})
                self.abrir('#casinha')
                self.pagina.evaluate("document.querySelector('.site-side').classList.add('open')")
                self.pagina.emulate_media(media='print')
                visiveis = self.pagina.evaluate(
                    """() => [...document.querySelectorAll('.site-header, .site-side, .site-bottom, .back-link, .skip')]
                        .filter(e => getComputedStyle(e).display !== 'none').map(e => e.className)"""
                )
                self.assertEqual(visiveis, [])
                self.pagina.emulate_media(media='screen')


class TestesDoGuiaDeEstilo(SiteNoNavegador):
    def test_guia_mostra_a_paleta_nos_dois_modos(self):
        for modo in ('day', 'night'):
            with self.subTest(modo=modo):
                self.pagina.goto(self.base + f'bastidores/guia-de-estilo.html?modo={modo}')
                self.pagina.wait_for_selector('.guia-amostra')
                self.assertEqual(self.html('mode'), modo)
                amostras = self.pagina.locator('.guia-amostra').count()
                with open('css/base/paleta.css', encoding='utf-8') as arquivo:
                    # Cada cor aparece duas vezes na paleta: uma de dia e uma de noite.
                    na_paleta = len(re.findall(r'^  --cor-', arquivo.read(), re.M)) // 2
                self.assertEqual(amostras, na_paleta)

    def test_guia_fica_fora_do_menu_e_dos_buscadores(self):
        self.pagina.goto(self.base + 'bastidores/guia-de-estilo.html')
        self.assertIn('noindex', self.pagina.get_attribute('meta[name="robots"]', 'content'))
        self.assertEqual(self.pagina.locator('iframe').count(), 2)
        self.abrir()
        self.assertEqual(self.pagina.locator('a[href*="guia-de-estilo"]').count(), 0)


class TestesDaPaginaNaoEncontrada(SiteNoNavegador):
    def test_404_tem_estilo_e_volta_ao_mapa(self):
        self.pagina.goto(self.base + '404.html')
        self.assertEqual(self.pagina.locator('h1').count(), 1)
        self.assertIn('noindex', self.pagina.get_attribute('meta[name="robots"]', 'content'))
        # O CSS carregou: o botão tem a borda dos botões de madeira.
        borda = self.pagina.evaluate("getComputedStyle(document.querySelector('.btn')).borderTopStyle")
        self.assertEqual(borda, 'solid')
        self.pagina.click('a[href="/"]')
        self.pagina.wait_for_selector('.map')
        self.assertEqual(self.erros, [])


class TestesDoTituloPrincipal(SiteNoNavegador):
    def test_um_h1_invisivel_com_ou_sem_lugar_aberto(self):
        for lugar in ('', '#casinha'):
            with self.subTest(lugar=lugar or 'mapa'):
                self.abrir(lugar)
                titulos = self.pagina.evaluate(
                    "[...document.querySelectorAll('h1')].filter(h => getComputedStyle(h).display !== 'none').map(h => [h.textContent, h.getBoundingClientRect().width])"
                )
                self.assertEqual(len(titulos), 1)
                self.assertEqual(titulos[0][0], 'Sítio Tapiti')
                self.assertLessEqual(titulos[0][1], 1)  # invisível na tela


class TestesDoAbacoDaMatilde(SiteNoNavegador):
    def test_abaco_mostra_o_total_e_um_livro_por_vareta(self):
        self.abrir('#toca-da-matilde')
        self.pagina.wait_for_function("document.querySelectorAll('#abaco-livros li').length === 8")
        self.assertRegex(self.pagina.locator('#abaco-resumo').text_content(), r'\d+ de \d+ textos')
        self.assertEqual(self.pagina.locator('.toca-cena .abaco-semente').count(), 80)
        # As sementes ficam escondidas de leitores de tela: quem conta é o texto.
        self.assertEqual(self.pagina.get_attribute('.toca-cena .abaco-toca', 'aria-hidden'), 'true')
