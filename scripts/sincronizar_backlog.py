"""Sincroniza o status das tarefas entre o Obsidian e as issues do GitHub.

Uso (na pasta do repositório):
    python scripts/sincronizar_backlog.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
    python scripts/sincronizar_backlog.py --cofre "..." --aplicar          # grava as mudanças
    python scripts/sincronizar_backlog.py --cofre "..." --aplicar --criar  # e cria issues novas

Sem --aplicar, o script só mostra o que faria (simulação). Nada muda.

Como funciona
-------------
Cada nota de tarefa em `Sítio da Gabriela/Projeto/Backlog` pode ter três propriedades:
    issue:        endereço da issue no GitHub
    chave:        nome curto e fixo da tarefa (aparece escondido no texto da issue)
    sincronizado: o status que os dois lados tinham na última sincronização
E, ao criar uma issue nova, usa:
    area_maturidade: a área da tarefa (Infra, Desempenho, Segurança, Navegação,
                     Acessibilidade, Design, Código, Testes ou Conteúdo), que vira o
                     prefixo do título ("[Testes] …") e o rótulo "área: testes"

Uma tarefa pode estar ligada a:
  - uma issue própria ("tarefa solta"): o status da nota acompanha a issue inteira;
  - uma entrega (issue "JD-…" com checklist): o status acompanha o item da checklist
    que tem `<!-- chave:… -->`.

Para saber quem mudou, o script compara cada lado com `sincronizado`:
  - só a nota mudou   → atualiza o GitHub;
  - só o GitHub mudou → atualiza a nota;
  - os dois mudaram   → conflito: não mexe e avisa, para você decidir.

Correspondência de status:
    A fazer    ↔ issue aberta
    Fazendo    ↔ issue aberta com o rótulo "fazendo"
    Feito      ↔ issue fechada (concluída) ou item marcado na checklist
    Engavetado ↔ issue fechada como "não planejada", com o rótulo "engavetado"
Nas entregas, "A fazer" e "Fazendo" valem o mesmo para a checklist (item desmarcado);
a entrega ganha o rótulo "fazendo" se alguma nota ligada a ela estiver "Fazendo".

Acesso ao GitHub: o script usa a variável GH_TOKEN (ou GITHUB_TOKEN). Sem ela, tenta
`gh auth token`, do GitHub CLI. Só usa a biblioteca padrão do Python.
"""
import argparse
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

PASTA_BACKLOG = Path('Sítio da Gabriela') / 'Projeto' / 'Backlog'
# Áreas da avaliação de maturidade (MATURIDADE.md), mais Conteúdo. A propriedade
# `area_maturidade` da nota vira o prefixo do título da issue ("[Testes] …") e o rótulo
# "área: …". Uma área fora desta lista é ignorada, com aviso.
AREAS = ['Infra', 'Desempenho', 'Segurança', 'Navegação', 'Acessibilidade', 'Design', 'Código', 'Testes', 'Conteúdo']
ABERTOS = {'A fazer', 'Fazendo'}


# ---------------------------------------------------------------- GitHub
class GitHub:
    """Conversa com a API REST do GitHub (só o que o script precisa)."""

    def __init__(self, repo, token):
        self.base = f'https://api.github.com/repos/{repo}'
        self.token = token
        self.cache = {}

    def chamar(self, metodo, caminho, dados=None):
        pedido = Request(
            self.base + caminho,
            data=json.dumps(dados).encode() if dados is not None else None,
            method=metodo,
            headers={
                'Authorization': f'Bearer {self.token}',
                'Accept': 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28',
                'User-Agent': 'sitio-da-gabriela-backlog',
                # Sem isto, o Python manda os dados como formulário e o GitHub responde 415.
                'Content-Type': 'application/json',
            },
        )
        try:
            with urlopen(pedido, timeout=30) as resposta:
                return json.load(resposta)
        except HTTPError as erro:
            raise SystemExit(f'O GitHub respondeu {erro.code} para {metodo} {caminho}.') from None

    def issue(self, numero):
        if numero not in self.cache:
            self.cache[numero] = self.chamar('GET', f'/issues/{numero}')
        return self.cache[numero]

    def atualizar(self, numero, **campos):
        self.cache[numero] = self.chamar('PATCH', f'/issues/{numero}', campos)
        return self.cache[numero]

    def criar(self, **campos):
        return self.chamar('POST', '/issues', campos)

    def rotulos(self):
        return {r['name'] for r in self.chamar('GET', '/labels?per_page=100')}


def descobrir_token():
    token = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN')
    if token:
        return token
    try:
        return subprocess.run(['gh', 'auth', 'token'], capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        raise SystemExit('Sem acesso ao GitHub: defina GH_TOKEN ou rode "gh auth login".') from None


# ---------------------------------------------------------------- Notas
class Nota:
    """Uma nota do Obsidian: lê e reescreve só as linhas de propriedades."""

    def __init__(self, caminho):
        self.caminho = caminho
        texto = caminho.read_text(encoding='utf-8')
        if not texto.startswith('---\n') or '\n---' not in texto[3:]:
            self.props, self.linhas, self.resto = {}, [], texto
            return
        cabeca, self.resto = texto[4:].split('\n---', 1)
        self.linhas = cabeca.split('\n')
        self.props = {}
        for linha in self.linhas:
            achou = re.match(r'^([\w-]+):\s*(.*)$', linha)
            if achou:
                self.props[achou.group(1)] = achou.group(2).strip().strip('"')

    def get(self, chave, padrao=''):
        return self.props.get(chave, padrao)

    def definir(self, chave, valor):
        """Troca (ou acrescenta depois de status) uma propriedade de texto."""
        nova = f'{chave}: "{valor}"'
        for i, linha in enumerate(self.linhas):
            if linha.startswith(chave + ':'):
                self.linhas[i] = nova
                break
        else:
            posicao = next((i + 1 for i, l in enumerate(self.linhas) if l.startswith('status:')), len(self.linhas))
            self.linhas.insert(posicao, nova)
        self.props[chave] = valor

    def salvar(self):
        self.caminho.write_text('---\n' + '\n'.join(self.linhas) + '\n---' + self.resto, encoding='utf-8')

    @property
    def titulo(self):
        achou = re.search(r'^# (.+)$', self.resto, re.M)
        return achou.group(1).strip() if achou else self.caminho.stem


def chave_de(texto):
    """Transforma um título em chave: sem acentos, minúsculas e hifens."""
    sem_acento = unicodedata.normalize('NFD', texto).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', sem_acento.lower()).strip('-')


# ---------------------------------------------------------------- Status
def status_da_issue(issue):
    """Status de uma tarefa solta, lido da issue inteira."""
    rotulos = {r['name'] for r in issue['labels']}
    if issue['state'] == 'closed':
        return 'Engavetado' if issue.get('state_reason') == 'not_planned' else 'Feito'
    return 'Fazendo' if 'fazendo' in rotulos else 'A fazer'


def item_da_checklist(corpo, chave):
    """Encontra a linha '- [ ] … <!-- chave:x -->' e diz se está marcada."""
    achou = re.search(r'^- \[( |x|X)\] .*<!-- chave:' + re.escape(chave) + r' -->\s*$', corpo or '', re.M)
    return None if not achou else achou.group(1).lower() == 'x'


def status_na_entrega(issue, chave):
    """Status de uma tarefa dentro de uma entrega (checklist)."""
    if issue['state'] == 'closed':
        return 'Engavetado' if issue.get('state_reason') == 'not_planned' else 'Feito'
    marcado = item_da_checklist(issue['body'], chave)
    if marcado is None:
        return None
    return 'Feito' if marcado else 'aberto'


def comparavel(status, na_entrega):
    """Nas entregas, A fazer e Fazendo valem o mesmo ("aberto")."""
    return 'aberto' if na_entrega and status in ABERTOS else status


# ---------------------------------------------------------------- Ações no GitHub
def aplicar_na_issue(gh, numero, status):
    issue = gh.issue(numero)
    rotulos = {r['name'] for r in issue['labels']} - {'fazendo', 'engavetado'}
    if status == 'Fazendo':
        rotulos.add('fazendo')
    if status == 'Engavetado':
        rotulos.add('engavetado')
    campos = {'labels': sorted(rotulos)}
    if status in ABERTOS:
        campos['state'] = 'open'
    else:
        campos.update(state='closed', state_reason='not_planned' if status == 'Engavetado' else 'completed')
    gh.atualizar(numero, **campos)


def marcar_na_checklist(gh, numero, chave, marcado):
    issue = gh.issue(numero)
    padrao = re.compile(r'^- \[( |x|X)\](?= .*<!-- chave:' + re.escape(chave) + r' -->\s*$)', re.M)
    corpo = padrao.sub('- [x]' if marcado else '- [ ]', issue['body'])
    if corpo != issue['body']:
        gh.atualizar(numero, body=corpo)


# ---------------------------------------------------------------- Principal
def sincronizar(cofre, gh, aplicar, criar, saida=print):
    pasta = Path(cofre) / PASTA_BACKLOG
    if not pasta.is_dir():
        raise SystemExit(f'Não encontrei a pasta do backlog em {pasta}.')
    notas = [Nota(p) for p in sorted(pasta.glob('*.md'))]
    tarefas = [n for n in notas if n.get('tipo') == 'tarefa']
    resumo = {'iguais': 0, 'para o GitHub': 0, 'para a nota': 0, 'conflitos': 0, 'novas issues': 0, 'avisos': 0}
    fazendo_por_entrega = {}

    for nota in tarefas:
        url = nota.get('issue')
        if not url:
            if criar and nota.get('status') in ABERTOS:
                if nota.get('area_maturidade') and nota.get('area_maturidade') not in AREAS:
                    resumo['avisos'] += 1
                    saida(f'! {nota.titulo}: área "{nota.get("area_maturidade")}" desconhecida; a issue sai sem prefixo.')
                resumo['novas issues'] += 1
                saida(f'+ nova issue: {nota.titulo}')
                if aplicar:
                    criar_issue(gh, nota)
            continue
        numero = int(url.rstrip('/').split('/')[-1])
        issue = gh.issue(numero)
        na_entrega = 'backlog-jd:' in (issue.get('body') or '')
        chave = nota.get('chave') or chave_de(nota.titulo)
        no_github = status_na_entrega(issue, chave) if na_entrega else status_da_issue(issue)
        if no_github is None:
            resumo['avisos'] += 1
            saida(f'! {nota.titulo}: a entrega #{numero} não tem o item "chave:{chave}".')
            continue
        na_nota = comparavel(nota.get('status'), na_entrega)
        base = comparavel(nota.get('sincronizado') or nota.get('status'), na_entrega)

        if na_nota == no_github:
            resumo['iguais'] += 1
            final = nota.get('status')
        elif na_nota != base and no_github == base:
            resumo['para o GitHub'] += 1
            saida(f'→ GitHub #{numero}: {nota.titulo} ({no_github} → {nota.get("status")})')
            final = nota.get('status')
            if aplicar:
                if na_entrega and final == 'Engavetado':
                    resumo['avisos'] += 1
                    saida('  ! "Engavetado" numa entrega não muda a checklist; mova a tarefa para uma issue própria se precisar.')
                elif na_entrega:
                    marcar_na_checklist(gh, numero, chave, final == 'Feito')
                else:
                    aplicar_na_issue(gh, numero, final)
        elif no_github != base and na_nota == base:
            resumo['para a nota'] += 1
            final = ('A fazer' if nota.get('status') not in ABERTOS else nota.get('status')) if no_github == 'aberto' else no_github
            saida(f'← nota: {nota.titulo} ({nota.get("status")} → {final}) por causa da issue #{numero}')
            if aplicar:
                nota.definir('status', final)
        else:
            resumo['conflitos'] += 1
            saida(f'? conflito em {nota.titulo}: nota "{nota.get("status")}", GitHub "{no_github}". Decida e rode de novo.')
            continue

        if na_entrega and final == 'Fazendo':
            fazendo_por_entrega[numero] = True
        elif na_entrega:
            fazendo_por_entrega.setdefault(numero, False)
        if aplicar:
            nota.definir('sincronizado', final)
            if not nota.get('chave'):
                nota.definir('chave', chave)
            nota.salvar()

    # O rótulo "fazendo" de cada entrega acompanha as notas ligadas a ela.
    for numero, tem in fazendo_por_entrega.items():
        issue = gh.issue(numero)
        rotulos = {r['name'] for r in issue['labels']}
        if issue['state'] == 'open' and tem != ('fazendo' in rotulos):
            saida(f'→ GitHub #{numero}: rótulo "fazendo" {"entra" if tem else "sai"}')
            if aplicar:
                gh.atualizar(numero, labels=sorted((rotulos | {'fazendo'}) if tem else (rotulos - {'fazendo'})))

    saida('\n' + ' · '.join(f'{k}: {v}' for k, v in resumo.items()))
    if not aplicar:
        saida('Simulação: nada foi gravado. Rode de novo com --aplicar para gravar.')
    return resumo


def criar_issue(gh, nota):
    """Cria uma issue para uma tarefa nova do Obsidian e liga a nota a ela."""
    existentes = gh.rotulos()
    texto_grupos = nota.get('grupos')
    grupos = json.loads(texto_grupos) if texto_grupos.startswith('[') else []
    rotulos = [f'tema: {g.lower()}' for g in grupos if f'tema: {g.lower()}' in existentes]
    prioridade = nota.get('prioridade')
    if prioridade in existentes:
        rotulos.append(prioridade)
    if nota.get('status') == 'Fazendo':
        rotulos.append('fazendo')
    titulo = nota.titulo
    area = nota.get('area_maturidade')
    if area in AREAS:
        titulo = f'[{area}] {titulo}'
        rotulos.append(f'área: {area.lower()}')
    chave = nota.get('chave') or chave_de(nota.titulo)
    corpo = (f'<!-- chave:{chave} -->\n\n## Objetivo\n\n{nota.titulo}.\n\n## Quando concluir\n\n'
             '- [ ] Definir o que conta como pronto antes de começar.\n')
    issue = gh.criar(title=titulo, body=corpo, labels=rotulos)
    nota.definir('issue', issue['html_url'])
    nota.definir('chave', chave)
    nota.definir('sincronizado', nota.get('status'))
    nota.salvar()


def main():
    parser = argparse.ArgumentParser(description='Sincroniza o backlog do Obsidian com as issues do GitHub.')
    parser.add_argument('--cofre', required=True, help='Pasta do cofre do Obsidian (a que contém "Sítio da Gabriela").')
    parser.add_argument('--repo', default=os.environ.get('GITHUB_REPOSITORY', 'gabrieladnr/jardim-digital'))
    parser.add_argument('--aplicar', action='store_true', help='Grava as mudanças (sem isto, só simula).')
    parser.add_argument('--criar', action='store_true', help='Cria issues para tarefas novas, sem issue.')
    args = parser.parse_args()
    sincronizar(args.cofre, GitHub(args.repo, descobrir_token()), args.aplicar, args.criar)


if __name__ == '__main__':
    sys.exit(main())
