"""Cria as issues das entregas planejadas (JD-01 a JD-19) a partir de backlog/entregas.json.

Uso (na pasta do repositório):
    python scripts/preparar_issues.py --lote todos            # mostra o que faria
    python scripts/preparar_issues.py --lote todos --aplicar  # cria rótulos, marcos e issues que faltam
(com --aplicar, precisa de GH_TOKEN e de --repo ou GITHUB_REPOSITORY)

Uma entrega que já tem issue (achada pela marca <!-- backlog-jd:JD-… --> no texto ou pelo título)
não é criada de novo nem alterada. Roda também pelo workflow preparar-issues.yml.
"""
import argparse
import json
import os
from pathlib import Path
import re
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
LABELS = {
    'P0': ('b60205', 'Condição de segurança ou privacidade'),
    'P1': ('d93f0b', 'Entrega prioritária'),
    'P2': ('fbca04', 'Estrutura e evolução planejada'),
    'P3': ('0e8a16', 'Conteúdo ou melhoria definida'),
    'P4': ('bfdadc', 'Ideia futura ou refinamento'),
    'segurança': ('84228b', 'Contas, acesso e cópias de segurança'),
    'publicação': ('1d76db', 'Pages, domínio e publicação'),
    'qualidade': ('a2eeef', 'Testes e acessibilidade'),
    'conteúdo': ('c5def5', 'Textos, acervo e fichas'),
    'divulgação': ('fef2c0', 'Newsletter, redes e apoio'),
    'arquitetura': ('5319e7', 'Obsidian, Markdown e geração de páginas'),
    'mapa e jogo': ('0e8a16', 'Experiência no mapa e Banho de Mangueira'),
}


def github(token, route, *, payload=None):
    request = Request(
        'https://api.github.com' + route,
        data=json.dumps(payload, ensure_ascii=False).encode('utf-8') if payload is not None else None,
        headers={
            'Authorization': 'Bearer ' + token,
            'Accept': 'application/vnd.github+json',
            'Content-Type': 'application/json',
            'X-GitHub-Api-Version': '2022-11-28',
            'User-Agent': 'jardim-digital-backlog',
        },
    )
    try:
        with urlopen(request, timeout=25) as response:
            return json.load(response), response.headers.get('Link', '')
    except HTTPError as error:
        raise SystemExit(f'O GitHub retornou HTTP {error.code} para {route}. Confira o acesso ao repositório e a aba Issues.') from None
    except (URLError, TimeoutError):
        raise SystemExit('A conexão com a API do GitHub falhou. Reexecute a mesma importação para continuar.') from None


def list_all(token, route):
    separator = '&' if '?' in route else '?'
    page = 1
    items = []
    while True:
        entries, links = github(token, f'{route}{separator}per_page=100&page={page}')
        items.extend(entries)
        if 'rel="next"' not in links:
            return items
        page += 1


def catalog():
    data = json.loads((ROOT / 'backlog' / 'entregas.json').read_text(encoding='utf-8'))
    known = set()
    titles = set()
    for item in data['entregas']:
        if item['id'] in known or item['titulo'] in titles:
            raise SystemExit(f'Identificador ou título repetido: {item["id"]}.')
        if item['marco'] not in data['marcos'] or {item['prioridade'], item['area']} - LABELS.keys():
            raise SystemExit(f'Marco ou rótulo desconhecido em {item["id"]}.')
        if not item['aceite'] or set(item['depende_de']) - known:
            raise SystemExit(f'Revise o aceite ou a ordem das dependências em {item["id"]}.')
        known.add(item['id'])
        titles.add(item['titulo'])
    return data


def issue_body(item, by_id, numbers):
    lines = [f'<!-- backlog-jd:{item["id"]} -->', '', '## Objetivo', '', item['resumo'], '', '## Quando concluir', '']
    lines.extend('- [ ] ' + check for check in item['aceite'])
    if item['depende_de']:
        lines.extend(['', '## Depende de', ''])
        for dependency in item['depende_de']:
            reference = f'#{numbers[dependency]}' if dependency in numbers else dependency
            lines.append(f'- {reference} · {by_id[dependency]["titulo"]}')
    return '\n'.join(lines) + '\n'


def apply(repo, token, data, selected):
    if not re.fullmatch(r'[A-Za-z0-9-]+/[A-Za-z0-9_.-]+', repo):
        raise SystemExit('Informe o repositório no formato conta/repositório.')
    if not token:
        raise SystemExit('O modo de aplicação precisa do GH_TOKEN fornecido pelo GitHub Actions.')
    base = '/repos/' + repo
    settings, _ = github(token, base)
    # O repositório ficou público em 22/12/2026: as issues criadas aqui ficam visíveis
    # para qualquer pessoa, então o backlog importado não pode ter nada privado.
    if not settings['private']:
        print('Aviso: o repositório é público; as issues criadas ficam visíveis para todos.')
    if not settings['has_issues']:
        raise SystemExit('Ative Issues em Settings → General → Features e rode novamente.')

    existing = [issue for issue in list_all(token, base + '/issues?state=all') if 'pull_request' not in issue]
    by_title = {issue['title']: issue for issue in existing}
    by_marker = {}
    for issue in existing:
        for marker in re.findall(r'<!-- backlog-jd:(JD-\d+) -->', issue.get('body') or ''):
            by_marker[marker] = issue
    by_id = {item['id']: item for item in data['entregas']}
    numbers = {}
    for identifier, item in by_id.items():
        match = by_marker.get(identifier) or by_title.get(item['titulo'])
        if match:
            numbers[identifier] = match['number']

    labels = {item['name'].casefold() for item in list_all(token, base + '/labels')}
    needed = {item[field] for item in selected for field in ('prioridade', 'area')}
    for name in sorted(needed):
        if name.casefold() not in labels:
            color, description = LABELS[name]
            github(token, base + '/labels', payload={'name': name, 'color': color, 'description': description})
    milestones = {item['title']: item['number'] for item in list_all(token, base + '/milestones?state=all')}
    for name, description in data['marcos'].items():
        if name not in milestones and any(item['marco'] == name for item in selected):
            milestone, _ = github(token, base + '/milestones', payload={'title': name, 'description': description})
            milestones[name] = milestone['number']
    for item in selected:
        identifier = item['id']
        if identifier in numbers:
            print(f'{identifier} corresponde à Issue #{numbers[identifier]}.')
            continue
        issue, _ = github(token, base + '/issues', payload={
            'title': item['titulo'], 'body': issue_body(item, by_id, numbers),
            'labels': [item['prioridade'], item['area']], 'milestone': milestones[item['marco']],
        })
        numbers[identifier] = issue['number']
        print(f'{identifier} criada como #{numbers[identifier]}.')


def main():
    parser = argparse.ArgumentParser(description='Preparar os rótulos, marcos e Issues do Jardim.')
    parser.add_argument('--lote', choices=('previa', 'todos'), default='previa')
    parser.add_argument('--aplicar', action='store_true', help='Gravar no repositório indicado.')
    parser.add_argument('--repo', default=os.environ.get('GITHUB_REPOSITORY', ''))
    args = parser.parse_args()
    data = catalog()
    selected = [item for item in data['entregas'] if args.lote == 'todos' or item['marco'] == 'Prévia pública']
    if args.aplicar:
        apply(args.repo, os.environ.get('GH_TOKEN'), data, selected)
    else:
        for item in selected:
            print(f'{item["id"]} · {item["prioridade"]} · {item["marco"]} · {item["titulo"]}')
        print(f'Simulação concluída. {len(selected)} Issues no lote.')


if __name__ == '__main__':
    main()
