"""Testes do espelho do site no Obsidian (scripts/espelhar_site.py)."""
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'scripts'))
import espelhar_site as espelho  # noqa: E402

HTML = """
<section class="card" data-area="canteiros" id="estufa">
<h2>Estufa de Protótipos <span class="selo">em andamento</span></h2>
<p>Três cogumelos: <button type="button">Orelha-de-pau</button> (Cerrado).</p>
<button type="button">Abrir a torneira</button>
<p>Projetos em andamento. Veja o <a href="#pomar">Pomar</a> e o <a href="https://exemplo.org">site</a>.</p>
<div class="subplace" id="orquidario"><h3>O Precioso Orquidário</h3><p>Orquídeas.</p></div>
<ul class="fichario" data-fichario="orquidea"></ul>
<script data-so-dev src="x.js"></script>
</section>
<section class="card" id="pomar"><h2>Pomar</h2><table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table></section>
<section class="card" id="guia" hidden><h2>Guia</h2><p><a href="#pomar"><strong>Pomar</strong><span>frutas</span></a><a href="#estufa">Estufa</a></p></section>
<section class="card" id="search-results" hidden><h2>Busca</h2></section>
"""


def raiz():
    leitor = espelho.Leitor()
    leitor.feed(HTML)
    return leitor.raiz


class TestesDoEspelho(unittest.TestCase):
    def test_enderecos_curtos_com_lugares_de_dentro(self):
        enderecos = [e for e, _, _ in espelho.paginas(raiz())]
        self.assertEqual(enderecos, ['estufa', 'estufa/orquidario', 'pomar', 'guia'])

    def test_texto_vira_markdown_com_links_para_as_notas(self):
        notas, _ = espelho.notas_dos_lugares(raiz(), '2026-12-22')
        props, corpo = notas['estufa.md']
        self.assertEqual(props['endereco'], '/estufa/')
        self.assertEqual(props['titulo'], 'Estufa de Protótipos')
        self.assertIn('# Estufa de Protótipos', corpo)
        self.assertIn('[[Sítio Tapiti/pomar|Pomar]]', corpo)
        self.assertIn('[site](https://exemplo.org)', corpo)
        self.assertIn('→ [[Sítio Tapiti/estufa/orquidario|O Precioso Orquidário]]', corpo)
        self.assertNotIn('Orquídeas.', corpo)  # o lugar de dentro tem nota própria
        self.assertIn('Parte montada pelo site', corpo)
        self.assertIn('Três cogumelos: Orelha-de-pau (Cerrado).', corpo)
        self.assertNotIn('Abrir a torneira', corpo)
        self.assertEqual(notas['estufa/orquidario.md'][0]['parte_de'], '[[Sítio Tapiti/estufa]]')
        self.assertIn('| 1 | 2 |', notas['pomar.md'][1])

    def test_reescrever_mantem_revisao_e_correcoes(self):
        with tempfile.TemporaryDirectory() as pasta:
            caminho = Path(pasta) / 'pomar.md'
            caminho.write_text(
                '---\nrevisao: "revisado"\nrevisado_em: "2026-12-22"\ntitulo: "velho"\n---\n\ntexto velho\n\n'
                '## Correções\n\n- trocar "pomar" por "Pomar"\n',
                encoding='utf-8',
            )
            novo = espelho.montar_nota(caminho, {'titulo': 'Pomar'}, '# Pomar\n\ntexto novo')
            self.assertIn('revisao: "revisado"', novo)
            self.assertIn('revisado_em: "2026-12-22"', novo)
            self.assertIn('texto novo', novo)
            self.assertNotIn('texto velho', novo)
            self.assertTrue(novo.rstrip().endswith('- trocar "pomar" por "Pomar"'))

    def test_lugar_escondido_entra_e_palavras_nao_grudam(self):
        # O Guia fica escondido (hidden) até alguém abrir: mesmo assim é um lugar do espelho.
        notas, _ = espelho.notas_dos_lugares(raiz(), '2026-12-22')
        corpo = notas['guia.md'][1]
        self.assertIn('[[Sítio Tapiti/pomar|**Pomar** frutas]] [[Sítio Tapiti/estufa|Estufa]]', corpo)

    def test_lesma_dos_enderecos(self):
        self.assertEqual(espelho.lesma('Ipê-roxo ou pau-d’arco'), 'ipe-roxo-ou-pau-darco')


if __name__ == '__main__':
    unittest.main()
