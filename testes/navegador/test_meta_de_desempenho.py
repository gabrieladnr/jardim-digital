"""Meta de desempenho na verificação automática (#103).

Monta a versão publicada (scripts/montar_publicacao.py), abre a página inicial e confere
as metas combinadas no MATURIDADE.md:
- peso da página inicial, sem compressão, até 1 MB (o jogo, que só é baixado quando o
  Quintal aparece, não entra na conta);
- o mapa com menos de 2.000 elementos (conferido também em test_publicacao_leve.py).
Se uma meta passar, o teste falha e diz quanto o site pesa agora. Para mudar uma meta,
combine com a Gabriela e mude aqui e no MATURIDADE.md.

Rode na pasta do repositório:
    python -m unittest discover -s testes/navegador -v
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from test_comportamento import SiteNoNavegador
from test_publicacao_leve import servir

RAIZ = Path(__file__).resolve().parents[2]
META_DE_PESO = 1024 * 1024  # bytes, sem compressão
META_DE_ELEMENTOS_DO_MAPA = 2000


class TestesDaMetaDeDesempenho(SiteNoNavegador):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls._temporaria = tempfile.TemporaryDirectory()
        publico = Path(cls._temporaria.name) / 'publico'
        subprocess.run([sys.executable, str(RAIZ / 'scripts' / 'montar_publicacao.py'), '--pasta', str(publico)],
                       check=True, capture_output=True)
        cls._srv, cls.base_publicada = servir(publico)

    @classmethod
    def tearDownClass(cls):
        cls._srv.shutdown()
        cls._srv.server_close()
        cls._temporaria.cleanup()
        super().tearDownClass()

    def test_pagina_inicial_dentro_da_meta(self):
        self.pagina.goto(self.base_publicada)
        self.pagina.wait_for_load_state('networkidle')
        # Tamanho de cada arquivo baixado (página, estilos, scripts, desenhos e fontes).
        pesos = self.pagina.evaluate(
            """() => [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
                .map((e) => [e.name, e.decodedBodySize])"""
        )
        total = sum(tamanho for _, tamanho in pesos)
        do_jogo = [nome for nome, _ in pesos if '/js/jogo/' in nome]
        self.assertEqual(do_jogo, [], 'o jogo foi baixado antes de o Quintal aparecer')
        maiores = ', '.join(
            f'{nome.rsplit("/", 1)[-1] or "index.html"} ({tamanho // 1024} KB)' for nome, tamanho in sorted(pesos, key=lambda p: -p[1])[:3]
        )
        self.assertLessEqual(
            total, META_DE_PESO,
            f'a página inicial pesa {total // 1024} KB, acima da meta de {META_DE_PESO // 1024} KB. Maiores: {maiores}',
        )
        elementos = self.pagina.evaluate("document.querySelectorAll('.map *').length")
        self.assertLess(elementos, META_DE_ELEMENTOS_DO_MAPA, f'o mapa tem {elementos} elementos')
        print(f'\n  Peso da página inicial: {total // 1024} KB em {len(pesos)} arquivos; mapa: {elementos} elementos.')
