"""Gera a lista das Tarefas do Sítio (o mural da Casinha) a partir das issues do GitHub.

Uso (na pasta do repositório):
    python scripts/gerar_tarefas.py            # simulação: mostra a lista
    python scripts/gerar_tarefas.py --aplicar  # reescreve js/dados/tarefas.js

Rode junto com a sincronização do backlog ("sincroniza o backlog") e leve a mudança
num pull request, como qualquer outra.

O que entra
-----------
Só o que quem visita o site vê: issues das áreas Conteúdo, Design e Navegação
(rótulos `área: conteúdo`, `área: design` e `área: navegação`). Testes, infra,
código, segurança e desempenho ficam de fora.
- Em obra: issues abertas com o rótulo `fazendo`.
- Próximas: as outras abertas, pela prioridade (P0 primeiro).
- Feitas há pouco: fechadas como concluídas nos últimos DIAS_RECENTES dias.
As engavetadas (fechadas como "não planejada") não aparecem. O título perde o prefixo
de área ("[Conteúdo] ") e o código da entrega ("JD-05 · "), que são de bastidor.

Acesso ao GitHub: como o sincronizar_backlog.py, usa GH_TOKEN (ou GITHUB_TOKEN) ou
`gh auth token`. Só usa a biblioteca padrão do Python.
"""
import argparse
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parent))
from sincronizar_backlog import descobrir_token  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'js' / 'dados' / 'tarefas.js'
REPO = 'gabrieladnr/jardim-digital'
AREAS = {'área: conteúdo': 'Conteúdo', 'área: design': 'Design', 'área: navegação': 'Navegação'}
DIAS_RECENTES = 60


def baixar_issues(token, repo=REPO):
    """Todas as issues do repositório (sem os pull requests), de 100 em 100."""
    issues, pagina = [], 1
    while True:
        pedido = Request(
            f'https://api.github.com/repos/{repo}/issues?state=all&per_page=100&page={pagina}',
            headers={'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json',
                     'User-Agent': 'sitio-tapiti-tarefas'},
        )
        with urlopen(pedido, timeout=30) as resposta:
            lote = json.load(resposta)
        issues += [i for i in lote if 'pull_request' not in i]
        if len(lote) < 100:
            return issues
        pagina += 1


def titulo_limpo(titulo):
    """Tira o prefixo de área e o código da entrega: "[Conteúdo] JD-05 · Publicar…" → "Publicar…"."""
    titulo = re.sub(r'^\[[^\]]+\]\s*', '', titulo)
    return re.sub(r'^JD-\d+\s*·\s*', '', titulo).strip()


def montar(issues, hoje=None):
    """Agrupa as issues por área, no formato de js/dados/tarefas.js."""
    hoje = hoje or datetime.now(timezone.utc)
    limite = hoje - timedelta(days=DIAS_RECENTES)
    grupos = []
    for rotulo, area in AREAS.items():
        emobra, proximas, feitas, total_feitas = [], [], [], 0
        for issue in issues:
            rotulos = {r['name'] for r in issue['labels']}
            if rotulo not in rotulos:
                continue
            prioridade = next((r for r in sorted(rotulos) if re.fullmatch(r'P\d', r)), 'P9')
            item = {'numero': issue['number'], 'titulo': titulo_limpo(issue['title'])}
            if issue['state'] == 'open':
                (emobra if 'fazendo' in rotulos else proximas).append((prioridade, item))
            elif issue.get('state_reason') != 'not_planned' and 'engavetado' not in rotulos:
                total_feitas += 1
                fechada = datetime.fromisoformat(issue['closed_at'].replace('Z', '+00:00'))
                if fechada >= limite:
                    feitas.append((issue['closed_at'], {**item, 'fechada': issue['closed_at'][:10]}))
        grupos.append({
            'area': area,
            'emObra': [i for _, i in sorted(emobra, key=lambda p: (p[0], p[1]['numero']))],
            'proximas': [i for _, i in sorted(proximas, key=lambda p: (p[0], p[1]['numero']))],
            'feitas': [i for _, i in sorted(feitas, key=lambda p: p[0], reverse=True)],
            'totalFeitas': total_feitas,
        })
    return {'geradoEm': hoje.date().isoformat(), 'repositorio': REPO, 'grupos': grupos}


def escrever(dados, saida=SAIDA):
    texto = (
        '/**\n'
        ' * Tarefas do Sítio (gerado)\n'
        ' * ------------------------\n'
        ' * Gerado por scripts/gerar_tarefas.py a partir das issues do GitHub (áreas Conteúdo,\n'
        ' * Design e Navegação). Não edite à mão: rode o script.\n'
        ' */\n'
        f'export const tarefasDoSitio = {json.dumps(dados, ensure_ascii=False, indent=2)};\n'
    )
    saida.write_text(texto, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description='Gera js/dados/tarefas.js a partir das issues do GitHub.')
    parser.add_argument('--aplicar', action='store_true', help='Grava o arquivo (sem isto, só mostra).')
    args = parser.parse_args()
    dados = montar(baixar_issues(descobrir_token()))
    for g in dados['grupos']:
        print(f"{g['area']}: {len(g['emObra'])} em obra, {len(g['proximas'])} próximas, "
              f"{len(g['feitas'])} feitas há pouco ({g['totalFeitas']} no total)")
    if args.aplicar:
        escrever(dados)
        print(f'Gravado em {SAIDA.relative_to(RAIZ).as_posix()}.')
    else:
        print('Simulação: nada foi gravado. Use --aplicar para gravar.')


if __name__ == '__main__':
    main()
