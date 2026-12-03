# Sítio da Gabriela

Jardim digital e portfólio da Gabriela. A página inicial é um mapa em pixel art que muda conforme o bioma (Caatinga, Cerrado e Mata Atlântica) e o modo (Diurno ou Noturno). Cada lugar do mapa guarda um tipo de conteúdo: textos na Horta de Bits, projetos na Estufa de Protótipos e no Pomar de Pixels, ferramentas no Ateliê de Código e Cactos, recomendações no Banco de Sementes e na Varanda. O Quintal da Matilde é o jogo Banho de Mangueira.

> Repositório privado. A publicação no GitHub Pages está suspensa por enquanto.

## Abrir o site

Abra `index.html` no navegador. Não há instalação nem etapa de compilação. Para testar como num servidor:

```
python -m http.server 8000
```

Depois acesse http://localhost:8000.

## Organização do repositório

| Caminho | O que é |
|---|---|
| `index.html` | O site inteiro: HTML, CSS e JavaScript |
| `AGENTS.md` | Regras para as IAs que trabalham no código (Codex e Claude) |
| `CHANGELOG.md` | O que mudou em cada versão |
| `BACKLOG.md` e `backlog/` | Entregas planejadas e o inventário da planilha de origem |
| `scripts/verificar_site.py` | Confere ids repetidos, links internos e segredos colados por engano |
| `scripts/preparar_issues.py` | Cria as issues do backlog (usado pela automação) |
| `.github/` | Modelos de issue e automações do GitHub Actions |

## Como trabalhar

1. Cada mudança nasce de uma issue.
2. O trabalho acontece numa branch própria, nunca direto no `main`.
3. Antes de abrir o pull request, rode `python scripts/verificar_site.py`. A mesma verificação roda sozinha no GitHub.
4. O pull request diz o que mudou, por quê e como foi testado. Quem junta ao `main` é a Gabriela.

Os detalhes estão no `AGENTS.md`.

## Conteúdo

Os textos são escritos no Obsidian (cofre privado, fora deste repositório) e passados para a seção correspondente do HTML. Cada lugar do site tem um `id` que corresponde à propriedade `ancora` da nota no Obsidian. As fichas de espécies trazem nome científico, bioma e fonte.
