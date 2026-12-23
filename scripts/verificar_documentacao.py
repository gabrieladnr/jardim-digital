"""Confere se a documentação acompanha o código do site.

Uso (na pasta do repositório):
    python scripts/verificar_documentacao.py                 # confere o repositório como está
    python scripts/verificar_documentacao.py --base origin/main   # e compara a branch com o main

O que confere
-------------
1. **Mapa dos arquivos:** cada arquivo de `css/` e `js/` aparece citado no
   `ARQUITETURA.md` (pelo caminho, como `js/busca.js`). Um arquivo novo sem citação
   faz a verificação falhar: quem chega ao projeto precisa achar o que cada arquivo faz.
2. **Cabeçalho:** cada arquivo de `css/`, `js/`, `scripts/` e `testes/` começa com um
   comentário que explica o que ele faz (regra do AGENTS.md). Sem ele, também falha.
3. **Maturidade por versão:** quando o CHANGELOG ganha uma versão nova (`## 0.2.0 · data`),
   o histórico do `MATURIDADE.md` precisa ter uma linha com essa versão: a reavaliação
   faz parte de lançar uma versão. Versões anteriores à primeira avaliação não contam.
4. **README em dia:** o `README.md` cita cada lugar do site (`#id` de cada seção com
   `data-area`), cada script de `scripts/`, cada workflow de `.github/workflows/` e cada
   documento `.md` da raiz. Os números que ele dá também são conferidos: quantos arquivos
   o `css/main.css` importa e em quantas situações roda o teste de acessibilidade.
5. **Mudança registrada (só com --base):** se a branch mudou o site (`index.html`, `css/`,
   `js/` ou `assets/`) e não criou um arquivo em `mudancas/` (nem mexeu no `CHANGELOG.md`), avisa. É só um aviso, porque nem toda
   mudança interna precisa entrar no CHANGELOG.

O `verificar_site.py` roda as conferências 1 a 4. O workflow `verificar-site.yml`
roda este script com --base nos pull requests, para incluir a 5.
Usa só a biblioteca padrão do Python.
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
PASTAS_DO_SITE = ('index.html', 'css/', 'js/', 'assets/')
# Arquivos gerados por scripts: o cabeçalho vem do próprio script que os gera.
GERADOS = {'js/dados/notas.js'}
# Como cada tipo de arquivo começa um comentário.
INICIO_DE_COMENTARIO = {'.css': ('/*',), '.js': ('/*', '//'), '.mjs': ('/*', '//'), '.py': ('"""', '#')}


def arquivos(*pastas):
    """Lista os arquivos que o Git acompanha nas pastas pedidas."""
    saida = subprocess.run(['git', 'ls-files', *pastas], cwd=RAIZ, capture_output=True, text=True, check=True)
    return [linha for linha in saida.stdout.split('\n') if linha]


def sem_citacao():
    """Arquivos de css/ e js/ que não aparecem no ARQUITETURA.md."""
    texto = (RAIZ / 'ARQUITETURA.md').read_text(encoding='utf-8')
    return [a for a in arquivos('css', 'js') if a.endswith(('.css', '.js')) and a not in texto]


def sem_cabecalho():
    """Arquivos que não começam com um comentário."""
    faltando = []
    for arquivo in arquivos('css', 'js', 'scripts', 'testes'):
        inicio = INICIO_DE_COMENTARIO.get(Path(arquivo).suffix)
        if not inicio or arquivo in GERADOS:
            continue
        texto = (RAIZ / arquivo).read_text(encoding='utf-8').lstrip()
        if not texto.startswith(inicio):
            faltando.append(arquivo)
    return faltando


def versao_sem_reavaliacao():
    """Devolve a versão mais nova do CHANGELOG se ela ainda não tem linha no histórico da maturidade."""
    if not (RAIZ / 'CHANGELOG.md').exists() or not (RAIZ / 'MATURIDADE.md').exists():
        return None
    changelog = (RAIZ / 'CHANGELOG.md').read_text(encoding='utf-8')
    maturidade = (RAIZ / 'MATURIDADE.md').read_text(encoding='utf-8')
    achou = re.search(r'^## (\d+\.\d+\.\d+) · (\d{4})-(\d{2})-(\d{2})', changelog, re.M)
    if not achou or '## Histórico' not in maturidade:
        return None
    versao, data_versao = achou.group(1), achou.group(2, 3, 4)
    historico = maturidade.split('## Histórico', 1)[1]
    linhas = re.findall(r'^\| (\d{2})/(\d{2})/(\d{4}) \| ([^|]*)\|', historico, re.M)
    if not linhas:
        return None
    primeira = min((a, m, d) for d, m, a, _ in linhas)
    if data_versao < primeira:
        return None  # versão lançada antes da primeira avaliação
    if any(re.search(rf'(?<![\d.]){re.escape(versao)}(?![\d.])', coluna) for *_, coluna in linhas):
        return None
    return versao


def readme_desatualizado():
    """O que o README.md deixou de citar ou conta errado."""
    readme = (RAIZ / 'README.md').read_text(encoding='utf-8') if (RAIZ / 'README.md').exists() else ''
    if not readme:
        return []
    faltas = []
    html = (RAIZ / 'index.html').read_text(encoding='utf-8') if (RAIZ / 'index.html').exists() else ''
    for lugar in re.findall(r'<section class="card"[^>]*\bdata-area="[^"]*"[^>]*\bid="([^"]+)"', html):
        if f'#{lugar}' not in readme:
            faltas.append(f'README.md: falta o lugar #{lugar} na tabela de lugares')
    for arquivo in arquivos('scripts'):
        if arquivo.endswith('.py') and arquivo not in readme:
            faltas.append(f'README.md: falta o script {arquivo} em "Documentos do repositório"')
    for arquivo in arquivos('.github/workflows'):
        if Path(arquivo).name not in readme:
            faltas.append(f'README.md: falta o workflow {Path(arquivo).name}')
    for arquivo in sorted(RAIZ.glob('*.md')):
        if arquivo.name != 'README.md' and arquivo.name not in readme:
            faltas.append(f'README.md: falta o documento {arquivo.name}')
    # Números que o README dá e que mudam com o código.
    main_css = RAIZ / 'css' / 'main.css'
    numero = re.search(r'importa (\d+) arquivos de estilo', readme)
    if numero and main_css.exists():
        imports = len(re.findall(r'^@import', main_css.read_text(encoding='utf-8'), re.M))
        if int(numero.group(1)) != imports:
            faltas.append(f'README.md: diz que o css/main.css importa {numero.group(1)} arquivos, mas são {imports}')
    numero = re.search(r'axe-core\]\([^)]*\) em (\d+) situações', readme)
    teste = RAIZ / 'scripts' / 'verificar_acessibilidade.py'
    if numero and teste.exists():
        codigo = teste.read_text(encoding='utf-8')
        bloco = re.search(r'^SITUACOES = \[(.*?)^\]', codigo, re.M | re.S)
        situacoes = len(re.findall(r"\(\s*'", bloco.group(1))) if bloco else None
        if situacoes and int(numero.group(1)) != situacoes:
            faltas.append(f'README.md: diz que o teste de acessibilidade roda em {numero.group(1)} situações, mas são {situacoes}')
    return faltas


def changelog_esquecido(base):
    """True se a branch mudou o site e não registrou a mudança (arquivo em mudancas/ ou CHANGELOG.md)."""
    saida = subprocess.run(['git', 'diff', '--name-only', f'{base}...HEAD'], cwd=RAIZ, capture_output=True, text=True)
    if saida.returncode != 0:
        print(f'Aviso: não consegui comparar com {base} ({saida.stderr.strip()}).')
        return False
    mudados = saida.stdout.split()
    mexeu_no_site = any(m == p or m.startswith(p) for m in mudados for p in PASTAS_DO_SITE)
    registrou = 'CHANGELOG.md' in mudados or any(
        m.startswith('mudancas/') and not m.lower().endswith('readme.md') for m in mudados
    )
    return mexeu_no_site and not registrou


def conferir(base=None):
    """Roda as conferências e devolve a lista de problemas (os avisos só são mostrados)."""
    problemas = [f'{a}: não aparece no ARQUITETURA.md (acrescente na seção "Mapa dos arquivos")' for a in sem_citacao()]
    problemas += [f'{a}: falta o comentário de cabeçalho dizendo o que o arquivo faz' for a in sem_cabecalho()]
    problemas += readme_desatualizado()
    versao = versao_sem_reavaliacao()
    if versao:
        problemas.append(
            f'CHANGELOG.md: a versão {versao} não tem linha no histórico do MATURIDADE.md. '
            'Reveja as notas e as medidas e acrescente a linha (issue #105).'
        )
    if base and changelog_esquecido(base):
        aviso = (
            'O site mudou nesta branch, mas nenhuma mudança foi registrada. Se ela aparece para quem visita, '
            'crie um arquivo em mudancas/ (veja mudancas/README.md).'
        )
        print(f'::warning::{aviso}' if 'GITHUB_ACTIONS' in __import__('os').environ else f'Aviso: {aviso}')
    return problemas


def main():
    parser = argparse.ArgumentParser(description='Confere se a documentação acompanha o código.')
    parser.add_argument('--base', help='branch para comparar (por exemplo, origin/main)')
    args = parser.parse_args()
    problemas = conferir(args.base)
    for problema in problemas:
        print(f'- {problema}')
    print(f'{len(problemas)} problema(s) na documentação.' if problemas else 'Documentação em dia.')
    return 1 if problemas else 0


if __name__ == '__main__':
    sys.exit(main())
