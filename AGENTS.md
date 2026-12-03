# AGENTS.md — Sítio da Gabriela

Instruções para agentes de código (Codex, Claude Code e outros) que trabalham neste repositório. Escreva commits, pull requests e comentários em português do Brasil, com linguagem simples.

## O que é
Jardim digital e portfólio de Gabriela Delamare. É um site estático em HTML, CSS e JavaScript, sem framework. O repositório é privado e a publicação no GitHub Pages está suspensa: não crie nem ative fluxos de publicação sem uma issue aprovada. A tela inicial é um mapa em pixel art (SVG) que muda conforme o bioma (Caatinga, Cerrado, Mata Atlântica) e o modo (Diurno/Noturno). O Quintal da Matilde é um jogo em Canvas (Banho de Mangueira).

## Estrutura
- `index.html`: hoje o site inteiro (HTML, CSS e JS) está neste arquivo.
- `scripts/verificar_site.py`: verificação de ids, links internos e segredos. Roda também no GitHub Actions (`.github/workflows/verificar-site.yml`).
- `BACKLOG.md`, `backlog/entregas.json` e `scripts/preparar_issues.py`: entregas planejadas e a automação que as transforma em issues.
- `.github/ISSUE_TEMPLATE/`: modelos de tarefa e problema.
- `CHANGELOG.md`: mudanças por versão.
- A divisão em `css/`, `js/` e `assets/` está planejada, mas só deve ser feita numa tarefa própria, aprovada pela dona do projeto.

## Rodar localmente
Não há build. Sirva a pasta e abra no navegador:

```
python -m http.server 8000
```

Depois abra http://localhost:8000.

## Regras que não podem quebrar
- **Âncoras:** cada lugar é uma `<section class="card" data-area="…" id="…">`. Os ids são âncoras públicas, ligadas às notas do Obsidian (propriedade `ancora`). Não renomeie nem apague um id. Se precisar mudar, deixe `<span class="ancora-antiga" id="id-antigo"></span>` no novo lugar.
- **Lugares dentro de lugares:** ficam em `<div class="subplace" id="…">` dentro da seção principal.
- **Tema:** `data-mode` (day/night), `data-mode-pref` (system/day/night) e `data-biome` ficam no `<html>`. O script no `<head>` aplica o tema antes da pintura e não deve ser movido para o fim da página.
- **Mapa:** o SVG tem `viewBox="0 0 900 650"` e usa `shape-rendering="crispEdges"`. As placas são links HTML posicionados em porcentagem.
- **Jogo:** os bichos só se observam e se afastam quando a água chega perto. Nunca são alvo do jogo.
- **Escritório:** o `#escritorio`, dentro da Casinha, é um lugar de redirecionamento de links. Não guarde nele planejamento interno, custos nem dados pessoais.
- **Privacidade:** não adicione dados pessoais, rascunhos, chaves ou localização precisa de espécies ameaçadas.
- **Sem dependências novas** (bibliotecas, CDNs, fontes externas, rastreadores) sem aprovação.

## Acessibilidade (meta WCAG 2.2 AA)
- Tudo o que é clicável funciona por teclado e tem foco visível.
- Contraste de texto de pelo menos 4,5:1 nos modos Diurno e Noturno, nos três biomas.
- Imagens e SVGs com significado têm `<title>` ou `aria-label`. Os decorativos têm `aria-hidden="true"`.
- Animações respeitam `prefers-reduced-motion`. O som começa desligado.
- Um único `<h1>`, sem pular níveis de título. Use `lang="pt-BR"`.

## Verificações antes de abrir um pull request
1. `python scripts/verificar_site.py` termina sem problemas (ids repetidos, links internos sem destino, segredos).
2. A página abre sem erros no console.
3. O site foi conferido nos três biomas, nos dois modos e em telas de 360 px, 768 px e 1280 px.
4. Navegação por teclado no mapa, no menu e no jogo.
5. A verificação do GitHub Actions precisa passar no pull request.

## Branches, commits e pull requests
- Nunca trabalhe direto no `main`. Use uma branch por tarefa, nomeada por tipo: `conteudo/…`, `visual/…`, `acess/…`, `codigo/…`, `docs/…`, `conserto/…`.
- Commits pequenos, no formato `tipo: descrição curta` (por exemplo, `acess: foco visível nas placas do mapa`).
- Todo pull request diz o que mudou, por quê, como foi testado (com as verificações acima) e o que ficou de fora. Ligue a issue com `Closes #número`.
- Mudanças visíveis para quem visita entram no `CHANGELOG.md`, na seção "Não lançado".
- Não junte pull requests ao `main`. Quem decide é a dona do projeto.

## Code Review Rules
- Aponte qualquer id removido ou renomeado sem âncora antiga.
- Aponte quedas de acessibilidade: foco, contraste, texto alternativo, movimento sem `prefers-reduced-motion`.
- Aponte dependências externas novas e dados pessoais.
- Aponte mudanças que fogem do escopo da issue.
