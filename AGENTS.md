# AGENTS.md — Sítio Tapiti

Instruções para agentes de código (Codex, Claude Code e outros) que trabalham neste repositório. Escreva commits, pull requests e comentários em português do Brasil, com linguagem simples.

## O que é
Jardim digital e portfólio de Gabriela Delamare. É um site estático em HTML, CSS e JavaScript, sem framework. O repositório é público: tudo o que entra nele (código, histórico, issues e pull requests) pode ser lido por qualquer pessoa. Nunca inclua senhas, chaves, rascunhos privados, notas do Obsidian sem aval, dados pessoais sem aval nem localização precisa de espécies ameaçadas. A publicação será na Cloudflare Pages, que roda `python3 scripts/montar_publicacao.py` e publica a pasta `publico/`; esse é o único passo de montagem. Não crie nem ative outros fluxos de publicação sem uma issue aprovada. A tela inicial é um mapa em pixel art (SVG) que muda conforme o bioma (Caatinga, Cerrado, Mata Atlântica) e o modo (Diurno/Noturno). O Quintal da Matilde é um jogo em Canvas (Banho de Mangueira). A migração para Astro está planejada.

## Estrutura
Leia o `ARQUITETURA.md` antes de mexer no código. Em resumo:
- `index.html`: conteúdo. Cada lugar é um `<section class="card">`.
- `css/main.css`: importa os arquivos de `css/base`, `css/layout`, `css/componentes`, `css/lugares` e `css/temas` **na ordem da cascata**. Não reordene os `@import` sem testar o visual.
- `js/main.js`: ponto de partida (módulo ES). Carrega as cenas (`js/cenas.js`), inicia o mapa e chama as partes dos lugares, listadas em `js/lugares/partes.js`. As páginas próprias dos lugares usam o `js/lugar.js`.
- `js/dados/`: dados puros (espécies, desenhos em pixel art e posições no mapa, em `posicoes-do-mapa.js`). `js/dados/notas.js` é **gerado** por `scripts/obsidian_para_site.py` a partir das notas do Obsidian com `publico: true`: não edite à mão. `js/dados/leitura-da-matilde.js` também é **gerado**, por `scripts/gerar_biblioteca.py`, a partir da leitura das fichas: não edite à mão. `js/dados/tarefas.js` é **gerado** por `scripts/gerar_tarefas.py`, a partir das issues de Conteúdo, Design e Navegação: rode o script junto com a sincronização do backlog, e não edite à mão. `js/lugares/`, `js/mapa/`, `js/jogo/`, `js/tema/`, `js/layout/`: comportamento.
- `biblioteca-da-matilde/`: páginas próprias da Biblioteca da Matilde, **geradas** por `scripts/gerar_biblioteca.py` a partir do Obsidian (estilo em `css/paginas/livro.css`, fora do `main.css`). Não edite à mão: mude a nota e rode o script. O selo de procedência de uma página vem da propriedade `selo` da nota; não invente nem mude selos: quem decide a autoria é a Gabriela. O mesmo vale para a leitura da Matilde (`leitura`, `progresso`, `lido_em`): só a Gabriela marca. Os módulos de `js/paginas/` servem às páginas próprias (como a teia do livro 0): exportam `iniciar…()` mas se iniciam sozinhos, porque essas páginas não carregam o `js/main.js`. Uma nota privada do Obsidian só vira página quando tiver `publico: true`, com o aval da Gabriela. As versões do Manuscrito ficam no Obsidian, guardadas por `scripts/versoes_do_manuscrito.py`: rode-o com `--aplicar` antes de gerar a biblioteca e nunca edite nem apague uma versão guardada.
- `assets/cenas/*.svg`: desenhos grandes, inseridos inline por `js/cenas.js` no lugar de `<div class="cena" data-cena="…">`.
- `assets/fontes/`: fontes do próprio site (licença SIL OFL), declaradas em `css/base/fontes-locais.css`. Não volte a usar fontes de serviços externos.
- `scripts/verificar_site.py` e `scripts/verificar_acessibilidade.py`: verificações automáticas. Rodam também no GitHub Actions (`verificar-site.yml` e `acessibilidade.yml`).
- `scripts/tirar_prints.py`: prints do site em várias situações. O workflow `prints.yml` roda em cada pull request, tira também os prints do `main` e os compara com `scripts/comparar_prints.py`; o comentário no pull request diz quais prints mudaram. Confira se cada mudança era esperada. `links.yml` confere os links externos toda semana (configuração em `lychee.toml`).
- `.github/pull_request_template.md`: modelo que todo pull request segue.
- `BACKLOG.md`, `backlog/entregas.json` e `scripts/preparar_issues.py`: entregas planejadas e a automação que as transforma em issues.
- `scripts/sincronizar_backlog.py`: sincroniza o status das tarefas entre as notas do Obsidian e as issues. Não edite à mão as linhas `<!-- chave:… -->` das issues nem as propriedades `issue`, `chave` e `sincronizado` das notas.

## Rodar localmente
Para trabalhar no site não há build, mas os módulos exigem um servidor (não funciona com `file://`):

```
python -m http.server 8000
```

Depois abra http://localhost:8000. Para ver a versão publicada, rode antes `python scripts/montar_publicacao.py` e sirva a pasta `publico/` (`python -m http.server 8000 --directory publico`).

## Regras que não podem quebrar
- **Âncoras:** cada lugar é uma `<section class="card" data-area="…" id="…">`. Os ids são âncoras públicas, ligadas às notas do Obsidian (propriedade `ancora`). Não renomeie nem apague um id. Se precisar mudar, deixe `<span class="ancora-antiga" id="id-antigo"></span>` no novo lugar.
- **Ids únicos na página inteira:** as cenas SVG entram na mesma página que o `index.html`, então um id usado numa cena não pode existir em outro lugar.
- **Lugares dentro de lugares:** ficam em `<div class="subplace" id="…">` dentro da seção principal.
- **Tema:** `data-mode` (day/night), `data-mode-pref` (system/day/night) e `data-biome` ficam no `<html>`. O script inline no `<head>` aplica o tema antes da pintura e não deve sair de lá nem virar módulo.
- **Módulos:** todo arquivo novo em `js/` exporta uma função `iniciar…()`, chamada pelo `js/main.js` (mapa e o que vale para o site todo) ou pela lista de `js/lugares/partes.js` (o que é de um lugar só). Exceções: os dados de `js/dados/` e `js/jogo/paisagens.js`, os arquivos só de funções auxiliares, como `js/especies/desenho-pixel.js`, `js/lugares/datas-do-calendario.js`, `js/jogo/pincel.js` e `js/jogo/som.js`, e as partes do jogo que exportam `criar…()` (`cenario.js`, `quintal.js`, `descobertas.js`).
- **Tamanho:** nenhum arquivo de JavaScript passa de 600 linhas (fora os dados de `js/dados/`). O `scripts/verificar_site.py` falha quando passa: divida em módulos. Nada de variáveis globais (`window.algo`). Partes do site conversam por eventos (`sitio-ambiente`, `sitio-ficha`) ou por `import`.
- **Mapa:** o SVG tem `viewBox="0 0 900 650"` e usa `shape-rendering="crispEdges"`. As placas são links HTML posicionados em porcentagem. Todo ponto clicável novo do mapa segue o padrão de `css/componentes/pontos-clicaveis.css` (brilho no hover, contorno no foco, área de toque de 24 px ou mais).
- **SVGs dentro do mapa:** o CSS do mapa pinta o primeiro `<rect>` de cada SVG com a cor do chão e escurece os SVGs à noite. Um desenho novo dentro de `.map` começa com um `<g>`, e não com um `<rect>`.
- **Jogo:** os bichos só se observam e se afastam quando a água chega perto. Nunca são alvo do jogo.
- **Escritório:** o `#escritorio`, dentro da Casinha, é um lugar de redirecionamento de links. Não guarde nele planejamento interno, custos nem dados pessoais.
- **Privacidade:** não adicione dados pessoais, rascunhos, chaves ou localização precisa de espécies ameaçadas.
- **Sem dependências novas** (bibliotecas, CDNs, fontes externas, rastreadores, etapa de build) sem aprovação.

## Código educativo
- Todo arquivo começa com um comentário que diz o que ele faz e por quê.
- Funções importantes têm uma linha de comentário (`/** … */`) acima delas. Explique o porquê, não repita o que o código já diz.
- Conceitos novos (um padrão, uma API do navegador) ganham uma explicação curta no `ARQUITETURA.md`.
- Formate com o Prettier (`.prettierrc.json`): `npx prettier@3.10.2 --write "js/**/*.js" "css/**/*.css"`. O workflow `qualidade-do-codigo.yml` confere a formatação e a sintaxe do JavaScript (`node --check`) em cada pull request.

## Acessibilidade (meta WCAG 2.2 AA)
- Tudo o que é clicável funciona por teclado e tem foco visível.
- Contraste de texto de pelo menos 4,5:1 nos modos Diurno e Noturno, nos três biomas.
- Imagens e SVGs com significado têm `<title>` ou `aria-label`. Os decorativos têm `aria-hidden="true"`.
- Animações respeitam `prefers-reduced-motion`: as novas ficam dentro de `@media (prefers-reduced-motion: no-preference)`. O som começa desligado.
- Sem `!important` e sem truques de especificidade no CSS (`testes/test_css.py`). Se duas regras brigam, tire a antiga ou mude a ordem. A cara dos botões fica só no `css/componentes/botoes.css`.
- Cores da interface vêm da paleta (`css/base/paleta.css`, `var(--cor-…)`), com versão de dia e de noite. Cor nova escrita à mão só nas ilustrações, em arquivos marcados com `Cores: ilustração` no cabeçalho. O `scripts/verificar_cores.py` (chamado pelo `verificar_site.py`) falha quando a interface ganha uma cor fora da paleta; as cores antigas ficam em `scripts/cores_conhecidas.json` e só se atualiza essa lista (`--atualizar`) com o aval da Gabriela.
- Recurso de outro endereço (imagem, áudio, vídeo, script) precisa entrar na CSP do `_headers`; o `testes/navegador/test_cabecalhos.py` falha se algo for bloqueado.
- Só vai para a web o que está nas listas de `scripts/montar_publicacao.py` (o guia de estilo e os documentos `.md` ficam de fora). Arquivo novo na raiz que deve ser publicado entra nessas listas.
- **Páginas próprias:** no `index.html` e nos desenhos, ligue sempre pelo id (`href="#estufa"`). Na publicação, `scripts/paginas_dos_lugares.py` dá uma página a cada lugar (`/estufa/`) e troca os links. Lugar novo entra na lista `_LUGARES` de lá. No JavaScript, use `lugarDoLink()` e `enderecoDoLugar()`, de `js/enderecos.js`, e monte caminhos de arquivos com `import.meta.url`, porque as páginas ficam em pastas diferentes. Um módulo não pode contar com o HTML de outro lugar.
- **Versão dev:** tags marcadas com `data-so-dev`, `js/dev/`, `css/dev/` e `dev/` só existem na versão dev (Live Server e prévias da Cloudflare); `scripts/montar_publicacao.py` os tira da versão publicada. As propriedades `revisao` e `revisado_em` das notas são da Gabriela: não marque revisões. `dev/revisao.json` é gerado por `scripts/gerar_revisao.py`: não edite à mão.
- A `404.html` usa caminhos que começam com `/`, porque aparece em qualquer endereço do site.
- Peça nova que se repete (botão, placa, cartão) ganha um exemplo no guia de estilo interno, `bastidores/guia-de-estilo.html`, que fica fora do menu.
- Um único `<h1>`, sem pular níveis de título. Use `lang="pt-BR"`.

## Verificações antes de abrir um pull request
1. `python scripts/verificar_site.py` termina sem problemas (ids repetidos, links internos sem destino, arquivos que faltam, segredos e documentação). Todo arquivo novo de `css/` ou `js/` entra no "Mapa dos arquivos" do `ARQUITETURA.md`, todo arquivo começa com um comentário de cabeçalho, e o `README.md` cita cada lugar, script, workflow e documento (`scripts/verificar_documentacao.py`).
2. A página abre, pelo servidor local, sem erros no console.
3. O site foi conferido nos três biomas, nos dois modos e em telas de 360 px, 768 px e 1280 px.
4. Navegação por teclado no mapa, no menu e no jogo.
5. `python scripts/verificar_acessibilidade.py` sem problemas críticos, sérios ou moderados (precisa de `npm install --no-save axe-core@4` e do Playwright).
6. `node --test "testes/*.test.mjs"` (dados de espécies, desenhos e posições do mapa), `python -m unittest discover -s testes` (scripts em Python) e `python -m unittest discover -s testes/navegador` (comportamento no navegador) passam. Ao mudar um script, ajuste ou acrescente o teste dele.
7. As verificações do GitHub Actions precisam passar no pull request.

## Maturidade
O `MATURIDADE.md` guarda a avaliação de maturidade do site: uma nota de 1 a 5 em oito áreas, as medidas e uma pendência por linha, cada uma ligada a uma issue.
- Ao fechar uma dessas issues, atualize a linha da pendência e, se mudou, a medida correspondente.
- Pendência nova vira nota no backlog do Obsidian, com a tag `sitio/maturidade`, e uma linha no `MATURIDADE.md`.
- As notas das áreas só mudam numa reavaliação (a cada versão do CHANGELOG), com uma linha nova no histórico que traz o número da versão. O `verificar_site.py` falha se a versão mais nova do CHANGELOG não tiver essa linha.

## Issues
- Todo título de issue começa com a área entre colchetes e tem o rótulo correspondente: `[Infra]`, `[Desempenho]`, `[Segurança]`, `[Navegação]`, `[Acessibilidade]`, `[Design]`, `[Código]`, `[Testes]` (as oito áreas do `MATURIDADE.md`) ou `[Conteúdo]` (textos, espécies, novidades do mapa, divulgação). Rótulos: `área: infra`, `área: testes` etc.
- No Obsidian, a área fica na propriedade `area_maturidade` da nota. A propriedade `area` das notas é outra classificação, da Gabriela: não a altere. O `sincronizar_backlog.py --criar` usa `area_maturidade` para o prefixo e o rótulo.
- Ao citar uma issue com `Closes #número`, confira o título dela antes de abrir o pull request. O workflow `issues-citadas.yml` comenta no pull request o título de cada issue citada.

## Branches, commits e pull requests
- Nunca trabalhe direto no `main`. Use uma branch por tarefa, nomeada por tipo: `conteudo/…`, `visual/…`, `acess/…`, `codigo/…`, `docs/…`, `conserto/…`.
- Commits pequenos, no formato `tipo: descrição curta` (por exemplo, `acess: foco visível nas placas do mapa`).
- Todo pull request segue o modelo `.github/pull_request_template.md`: o que mudou, por quê, como foi testado (com as verificações acima) e o que ficou de fora. Ligue a issue com `Closes #número`.
- Mudanças visíveis para quem visita entram num arquivo novo em `mudancas/` (por exemplo, `mudancas/272-nomes-das-galinhas.md`, com linhas começando com `- `), e não direto no `CHANGELOG.md`. Assim, pull requests abertos ao mesmo tempo não entram em conflito. Na hora de lançar uma versão, `scripts/juntar_mudancas.py --versao X.Y.Z` leva tudo para o CHANGELOG. Veja `mudancas/README.md`.
- Não junte pull requests ao `main`. Quem decide é a dona do projeto.

## Code Review Rules
- Aponte qualquer id removido ou renomeado sem âncora antiga.
- Aponte quedas de acessibilidade: foco, contraste, texto alternativo, movimento sem `prefers-reduced-motion`.
- Aponte dependências externas novas, variáveis globais e dados pessoais.
- Aponte arquivos novos sem comentário de cabeçalho e `@import` fora de ordem no `css/main.css`.
- Aponte mudanças que fogem do escopo da issue.
