# Estudo: a interface com cara de internet antiga

> Estudo aberto em 30/12/2026, na branch `visual/estudo-internet-antiga`. Nada aqui muda o site.
> Quando a Gabriela escolher um caminho, cada parte vira uma tarefa com branch e pull request próprios.

**O pedido:** rever a paleta, os botões, as caixas e o menu, que estão muito diferentes do mapa. As
propostas vão na direção da internet antiga e nostálgica, com letras e contrastes conferidos.

## Por que o menu e o mapa não combinam

| | No mapa | Na interface de hoje |
|---|---|---|
| Cores | verde de grama `#88aa68`, areia `#e1bf81`, madeira `#574332`, verde da Estufa `#467b65` | creme claro em quase tudo (`#fff4d9`, `#fff8e7`, `#f7eed9`) |
| Formas | cantos retos, blocos de pixel | cantos redondos e sombra esfumada |
| Contornos | escuros ou marcados pela cor | linha fina e clara |

As contas mostram onde isso atrapalha a leitura:

- **O contraste dos textos já é bom:** 12,9 no texto, 10,7 nos botões e 5,8 no menu. O mínimo é 4,5.
- **As caixas somem no fundo:** o creme da caixa sobre o creme da página dá 1,1, e a borda dá 1,7.
  Para um contorno ser visto com facilidade, a referência é 3.
- **O menu é pequeno e só tem maiúsculas:** as categorias usam Silkscreen em 11,5 px, com as letras afastadas.

## As letras

Medidas tiradas dos arquivos das fontes. A altura do "x" é o quanto as minúsculas ocupam do tamanho
da letra. A largura é a média das letras mais usadas em português.

| Fonte | Altura do x | Largura | Tem minúsculas | Letras que se confundem | Onde serve |
|---|---|---|---|---|---|
| Atkinson Hyperlegible (atual) | 0,50 | 0,50 | sim | nenhuma | texto, menu e botões |
| Gelasio (atual) | 0,49 | 0,50 | sim | nenhuma | títulos, na direção B |
| Silkscreen (atual) | 0,62 | 0,71 | não | O e 0 | só enfeite curto |
| Jersey 15 | 0,41 | 0,42 | sim | I e l | títulos a partir de 24 px, na direção A |
| VT323 | 0,40 | 0,40 | sim | nenhuma | títulos e menu a partir de 22 px, na direção C |
| Pixelify Sans | 0,46 | 0,59 | sim | O e 0 | o E e o A têm desenho incomum: ficou de fora |
| Press Start 2P | 0,75 | 1,00 | sim | nenhuma | larga demais para os nomes dos lugares |

Todas têm os acentos do português. A ideia comum às três direções:

- letra de pixel só nos títulos, nunca em texto corrido;
- Atkinson no texto, com 17 px no computador e 16 px no celular;
- nada abaixo de 15 px, e categorias do menu com minúsculas.

## As três direções

- **A · Janelas do Sítio.** O computador de casa: janelas com relevo e barra de título, menu em
  pastas que abrem com + e −, links azuis e roxos. A página vira o gramado do mapa. Ponto fraco: muitas
  janelas juntas pesam, então o texto precisa de folga.
- **B · Página pessoal de 1999.** Fundo com textura, coluna de papel no meio, menu em tabela com
  títulos coloridos, linhas divisórias em pixel e selinhos no rodapé. Ponto fraco: é a que tem menos
  a ver com o desenho do mapa.
- **C · Caixa de jogo.** Menu de madeira escura com setinha na opção escolhida, caixas de pergaminho
  com moldura dupla e botão verde. É a mais próxima do mapa. Ponto fraco: lembra mais videogame do que internet.

| Direção | Situação |
|---|---|
| A | desenhada, de dia e de noite: [`proposta-a-janelas.html`](proposta-a-janelas.html) |
| B | só as cores e a ideia |
| C | só as cores e a ideia |

## As cores

Todas partem das cores do mapa na Mata Atlântica. Falta estudar o Cerrado e a Caatinga.

| Papel da cor | A dia | A noite | B dia | B noite | C dia | C noite |
|---|---|---|---|---|---|---|
| Fundo da página | `#88aa68` | `#3f4f33` | `#467b65` | `#1f3a30` | `#e9cf95` | `#1b2a26` |
| Moldura e menu | `#ecd6a2` | `#4b3a2a` | `#fff6dc` | `#2a211a` | `#4a3020` | `#2a1b12` |
| Papel (onde se lê) | `#fffaea` | `#241c15` | `#fffdf4` | `#1d1712` | `#fff4d4` | `#20352e` |
| Tinta | `#2e2118` | `#f5e8cb` | `#2b2019` | `#f3e7cd` | `#2f2017` | `#f7ecd0` |
| Texto miúdo | `#5a4430` | `#d9c6a0` | `#57432f` | `#d2bf9b` | `#5f4730` | `#cfdcb8` |
| Contorno | `#4a3323` | `#100b07` | `#825341` | `#a87b5b` | `#2b1a10` | `#0c0705` |
| Relevo claro | `#fff3cf` | `#b89468` | `#fffdf4` | `#5d4735` | `#c99a5b` | `#b98a50` |
| Relevo escuro | `#96703f` | `#1d140d` | `#825341` | `#0f0a07` | `#24452f` | `#5d7a3c` |
| Título da caixa | `#2c5a47` | `#8fbf9f` | `#8f3a29` | `#d98a6f` | `#4a3020` | `#2a1b12` |
| Letra do título | `#fff6dc` | `#182219` | `#fff6dc` | `#20130d` | `#ffeec2` | `#ffe3a3` |
| Botão | `#e1bf81` | `#6b5138` | `#f0dcae` | `#4d3a2a` | `#3f7350` | `#b9d98c` |
| Link | `#1b4f86` | `#9fcdf0` | `#0b45b0` | `#8fc0ff` | `#245c3e` | `#b9e08f` |
| Link visitado | `#6b2f6e` | `#dcb0dd` | `#6a1f7a` | `#dfa9ea` | `#6b3a63` | `#e3b8d8` |
| Foco | `#1b4f86` | `#ffd866` | `#0b45b0` | `#ffd866` | `#9c2f1f` | `#ffd866` |
| Destaque | `#9c3f2c` | `#f0a58c` | `#8f3a29` | `#f0a58c` | `#9c3f2c` | `#f3ad8f` |

## Os contrastes

Fórmula da WCAG 2.2, nível AA. Textos pedem 4,5; contornos e foco pedem 3. Valores arredondados para baixo.
O relevo escuro e o destaque ainda não têm par medido.

| O que é medido | Mínimo | A dia | A noite | B dia | B noite | C dia | C noite |
|---|---|---|---|---|---|---|---|
| Texto na caixa | 4,5 | 14,9 | 13,8 | 15,5 | 14,4 | 14,2 | 11,0 |
| Texto no menu | 4,5 | 10,9 | 8,9 | 14,7 | 12,8 | 10,5 | 13,2 |
| Link | 4,5 | 8,0 | 9,9 | 8,2 | 9,4 | 7,1 | 8,7 |
| Link já visitado | 4,5 | 8,9 | 9,0 | 9,8 | 9,2 | 7,9 | 7,5 |
| Texto miúdo | 4,5 | 8,7 | 10,0 | 9,1 | 9,8 | 7,8 | 9,0 |
| Título da caixa | 4,5 | 7,3 | 7,8 | 6,9 | 6,7 | 10,5 | 13,2 |
| Letra do botão | 4,5 | 8,8 | 6,6 | 11,7 | 9,4 | 5,5 | 10,6 |
| Contorno do foco | 3,0 | 8,0 | 12,1 | 8,2 | 12,8 | 6,7 | 9,4 |
| Borda da caixa sobre o fundo | 3,0 | 4,4 | 3,1 | 4,8 | 3,3 | 10,9 | 4,8 |
| Borda do botão sobre a caixa | 3,0 | 11,2 | 5,9 | 6,3 | 4,7 | 15,2 | 4,2 |

A página da direção A também passou pelo axe (teste automático de acessibilidade) no computador e no
celular, de dia e de noite, sem problemas. O teste automático não substitui olhar e usar.

## O que decidir, uma coisa de cada vez

1. [ ] A direção: A, B, C ou uma mistura
2. [ ] As cores, de dia e de noite, e se mudam com o bioma
3. [ ] As letras dos títulos e do menu
4. [ ] Os botões: forma, relevo e estados
5. [ ] As caixas dos lugares e as fichas
6. [ ] O menu do computador e o do celular
7. [ ] O topo e a barra de baixo no celular

## Como abrir

Abra `proposta-a-janelas.html` pelo Live Server. O "Modo", no alto, troca entre dia e noite. As cores
ficam no começo do arquivo, em `:root`: mude uma, salve e veja o resultado.

Os mapas são prints do site de 30/12/2026. A fonte Jersey 15 usa a licença SIL Open Font License
([`LICENCA-Jersey-15.txt`](LICENCA-Jersey-15.txt)).
