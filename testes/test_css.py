"""Testes do CSS: regras que valem para todos os arquivos de estilo.

A paleta (css/base/paleta.css) tem as cinco famílias, cada cor com versão de dia
e de noite, e todo var(--cor-…) usado no CSS existe nela.

Sem !important e sem o truque :not(#_): quando duas regras brigam, a solução é
tirar a regra antiga ou acertar a ordem, não aumentar a força de uma delas.
As exceções legítimas (menos movimento, impressão) também são resolvidas sem
!important: veja "Preferências da pessoa" no ARQUITETURA.md.

Rode na pasta do repositório:
    python -m unittest discover -s testes
"""
import re
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def sem_comentarios(texto):
    """Tira os comentários /* ... */, que podem citar !important para explicar."""
    return re.sub(r'/\*.*?\*/', '', texto, flags=re.S)


class TestesDoCss(unittest.TestCase):
    def arquivos(self):
        return sorted((RAIZ / 'css').rglob('*.css'))

    def test_sem_important(self):
        for arquivo in self.arquivos():
            with self.subTest(arquivo=arquivo.relative_to(RAIZ).as_posix()):
                self.assertNotIn('!important', sem_comentarios(arquivo.read_text(encoding='utf-8')))

    def test_sem_id_falso_para_ganhar_forca(self):
        for arquivo in self.arquivos():
            with self.subTest(arquivo=arquivo.relative_to(RAIZ).as_posix()):
                self.assertIsNone(re.search(r'#_\b', sem_comentarios(arquivo.read_text(encoding='utf-8'))))

    def test_movimento_das_cenas_so_sem_pedido_de_menos_movimento(self):
        # As animações das cenas internas moram dentro de @media (prefers-reduced-motion: no-preference).
        for nome in ('toca-da-matilde', 'casinha-e-mural', 'estufa'):
            with self.subTest(cena=nome):
                texto = sem_comentarios((RAIZ / 'css' / 'lugares' / f'{nome}.css').read_text(encoding='utf-8'))
                inicio = texto.index('@media (prefers-reduced-motion: no-preference)')
                fora = texto[:inicio]
                fora = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', fora)
                self.assertIsNone(re.search(r'\banimation(-name)?\s*:(?!\s*none)', fora))

    def test_cada_cor_da_paleta_tem_versao_de_dia_e_de_noite(self):
        texto = sem_comentarios((RAIZ / 'css' / 'base' / 'paleta.css').read_text(encoding='utf-8'))
        dia, noite = texto.split(":root[data-mode='night']")
        nomes_dia = set(re.findall(r'(--cor-[\w-]+)\s*:', dia))
        nomes_noite = set(re.findall(r'(--cor-[\w-]+)\s*:', noite))
        self.assertTrue(nomes_dia)
        self.assertEqual(nomes_dia, nomes_noite)
        for familia in ('papel', 'terra', 'folha', 'agua', 'madeira'):
            self.assertTrue(any(n.startswith(f'--cor-{familia}') for n in nomes_dia), familia)

    def test_cores_usadas_existem_na_paleta(self):
        texto = (RAIZ / 'css' / 'base' / 'paleta.css').read_text(encoding='utf-8')
        existentes = set(re.findall(r'(--cor-[\w-]+)\s*:', texto))
        for arquivo in self.arquivos():
            usadas = set(re.findall(r'var\((--cor-(?:papel|terra|folha|agua|madeira)[\w-]*)\)', arquivo.read_text(encoding='utf-8')))
            with self.subTest(arquivo=arquivo.relative_to(RAIZ).as_posix()):
                self.assertEqual(usadas - existentes, set())


if __name__ == '__main__':
    unittest.main()
