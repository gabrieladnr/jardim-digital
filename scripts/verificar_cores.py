"""Confere se a interface usa só as cores da paleta (#266).

Uso (na pasta do repositório):
    python scripts/verificar_cores.py              # confere
    python scripts/verificar_cores.py --atualizar  # aceita as cores de hoje como conhecidas

Como funciona
-------------
As cores da interface vêm da paleta (`css/base/paleta.css`, `var(--cor-…)`), com versão
de dia e de noite. Só as ilustrações (mapa, cenas, jogo) podem ter cor própria.

- Um arquivo de ilustração diz isso no cabeçalho, com a linha `Cores: ilustração`.
  Nele, qualquer cor vale.
- Nos outros arquivos de CSS, as cores escritas à mão que já existiam ficam guardadas
  em `scripts/cores_conhecidas.json`, como dívida conhecida: aos poucos, elas devem
  virar variáveis da paleta.
- Uma cor nova, fora da paleta, num arquivo de interface faz a verificação falhar.
  Para resolver: use uma variável da paleta, crie uma nova em `paleta.css` (com a
  versão de noite) ou, se for ilustração, marque o arquivo com `Cores: ilustração`.

Este script é chamado pelo `verificar_site.py`. Só usa a biblioteca padrão do Python.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PALETA = 'css/base/paleta.css'
CONHECIDAS = RAIZ / 'scripts' / 'cores_conhecidas.json'
MARCA_ILUSTRACAO = 'Cores: ilustração'
# Cor escrita à mão: #abc, #aabbcc, #aabbccdd e funções rgb()/hsl().
COR = re.compile(r'#[0-9a-fA-F]{3,8}\b|\b(?:rgb|hsl)a?\([^)]*\)')
COMENTARIO = re.compile(r'/\*.*?\*/', re.S)


def cores_do_arquivo(texto):
    """As cores escritas à mão num CSS, fora dos comentários, em minúsculas e sem repetir."""
    return sorted({c.lower().replace(' ', '') for c in COR.findall(COMENTARIO.sub('', texto))})


def arquivos_de_interface(raiz=RAIZ):
    """{caminho: cores} dos CSS que não são a paleta nem ilustração."""
    resultado = {}
    for css in sorted((raiz / 'css').rglob('*.css')):
        caminho = css.relative_to(raiz).as_posix()
        texto = css.read_text(encoding='utf-8')
        if caminho == PALETA or MARCA_ILUSTRACAO in texto[:2000]:
            continue
        cores = cores_do_arquivo(texto)
        if cores:
            resultado[caminho] = cores
    return resultado


def conferir(raiz=RAIZ, conhecidas_arquivo=CONHECIDAS):
    """Lista de problemas: cores novas, fora da paleta, em arquivos de interface."""
    conhecidas = json.loads(conhecidas_arquivo.read_text(encoding='utf-8')) if conhecidas_arquivo.exists() else {}
    problemas = []
    for caminho, cores in arquivos_de_interface(raiz).items():
        novas = [c for c in cores if c not in conhecidas.get(caminho, [])]
        if novas:
            problemas.append(
                f'{caminho}: cor fora da paleta ({", ".join(novas)}). Use var(--cor-…) de '
                f'{PALETA}, crie uma variável nova lá ou, se for ilustração, marque o arquivo '
                f'com "{MARCA_ILUSTRACAO}" no cabeçalho.'
            )
    return problemas


def atualizar(raiz=RAIZ, conhecidas_arquivo=CONHECIDAS):
    """Guarda as cores de hoje como conhecidas (só com o aval da Gabriela)."""
    dados = arquivos_de_interface(raiz)
    conhecidas_arquivo.write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return sum(len(c) for c in dados.values())


if __name__ == '__main__':
    if '--atualizar' in sys.argv:
        print(f'{atualizar()} cores guardadas em {CONHECIDAS.relative_to(RAIZ).as_posix()}.')
    else:
        problemas = conferir()
        for p in problemas:
            print(' -', p)
        print('Cores em dia.' if not problemas else f'{len(problemas)} problema(s) de cor.')
        sys.exit(1 if problemas else 0)
