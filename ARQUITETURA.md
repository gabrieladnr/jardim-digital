# Arquitetura do Sítio

Este guia explica como o código do Sítio está organizado e por quê. Ele foi escrito para quem está aprendendo: cada escolha vem com o conceito por trás dela.

## As três camadas

Um site é feito de três linguagens, e cada uma tem um papel:

| Camada | Linguagem | Onde fica | Pergunta que responde |
|---|---|---|---|
| Conteúdo | HTML | `index.html` | O que existe na página? |
| Visual | CSS | `css/` | Como cada coisa aparece? |
| Comportamento | JavaScript | `js/` | O que acontece quando alguém clica, digita ou troca o bioma? |

Os desenhos grandes em pixel art ficam em `assets/cenas/`, como arquivos SVG.

Separar as camadas é uma das práticas mais antigas da web. Para mudar a cor de uma placa, você mexe só no CSS. Para mudar um texto, só no HTML. Uma mudança não mistura as outras, e cada arquivo fica pequeno o bastante para ler.

## Pastas

```
index.html                 conteúdo de todos os lugares (um <section> por lugar)
bastidores/guia-de-estilo.html   guia de estilo interno, fora do menu
404.html                   página para endereços que não existem
favicon.ico                ícone da aba para navegadores antigos (o principal é assets/icones/favicon.svg)
robots.txt                 o que os buscadores podem ler
css/
  main.css                 índice: importa os outros arquivos na ordem certa
  base/                    tags HTML (títulos, links, tabelas) e fontes
  layout/                  estrutura da página: cabeçalho, menu, tela inicial, mapa responsivo
  componentes/             peças que se repetem: placas, cores dos cantos, fichas de espécies
  lugares/                 o visual de cada lugar (Estufa, Toca, Poleiro, Quintal...)
  temas/                   biomas e modo noturno
js/
  main.js                  ponto de partida: carrega as cenas e inicia cada parte
  cenas.js                 coloca os SVGs de assets/cenas/ na página
  navegacao.js             mostra o lugar indicado no endereço (#casinha, #estufa...)
  busca.js                 busca
  enderecos.js             leva os endereços antigos (#estufa) às páginas próprias (/estufa/)
  lugar.js                 ponto de partida das páginas próprias dos lugares
  tema/ambiente.js         seletores de bioma e de modo
  mapa/                    comportamentos do mapa (toca, celular)
  especies/especies.js     marcadores e fichas de espécies
  dados/especies.js        a lista de espécies de cada bioma
  jogo/banho-de-mangueira.js   o jogo do Quintal da Matilde
  lugares/                 comportamento de cada lugar (Toca, Tarefas e Calendário, Poleiro, Agenda...)
  layout/                  cabeçalho, menu e contagem para a abertura
assets/cenas/              mapa.svg, estufa.svg, praca.svg, galinheiro.svg, lagoa.svg, casinha.svg, biblioteca.svg, toca.svg
assets/fontes/             Gelasio, Atkinson Hyperlegible e Silkscreen, com as licenças
assets/imagens/            retrato-gabriela.png: retrato em pixel art de 58 × 58 pixels feito pelo Paulo (Kiyorox), no quadro "Quem sou eu" da Casinha
assets/icones/             ícone da aba: a Matilde pequena (favicon.svg) e o ícone do celular
scripts/                   ferramentas de manutenção (verificação do site, criação de issues)
```

As pastas de CSS e de JS seguem os mesmos nomes (`layout`, `lugares`). O visual da Toca está em `css/lugares/toca-da-matilde.css` e o comportamento, em `js/lugares/toca.js`.

## Mapa dos arquivos

Cada arquivo de `css/` e `js/` aparece aqui com uma linha sobre o que faz. O `scripts/verificar_documentacao.py` (rodado também pelo `verificar_site.py`) falha se um arquivo novo não for citado nesta seção: ao criar um arquivo, acrescente a linha dele.

### `css/`

| Arquivo | O que faz |
| --- | --- |
| `css/main.css` | Índice do CSS: importa os outros arquivos na ordem da cascata. |

### `css/base/`

| Arquivo | O que faz |
| --- | --- |
| `css/base/elementos.css` | Estilos das tags HTML (body, títulos, links, tabelas, botões) e das primeiras regras do mapa e das placas. |
| `css/base/fontes-locais.css` | As letras ficam em assets/fontes/ em vez de virem do Google Fonts. |
| `css/base/paleta.css` | A paleta de cores: papel, terra, folha, água e madeira, cada cor com versão de dia e de noite. |
| `css/base/fontes.css` | Troque as variáveis --font-head, --font-body e --font-placa para mudar as letras do site inteiro. |

### `css/layout/`

| Arquivo | O que faz |
| --- | --- |
| `css/layout/cantos-trilha-menu.css` | Cor de cada canto nas páginas, trilha "Canto › Lugar", grupos do menu e lugares dentro de lugares. |
| `css/layout/estrutura.css` | Cabeçalho fixo, busca, menu lateral, barra inferior do celular, tabelas e grades de conteúdo. |
| `css/layout/inicio-cartoes.css` | Apresentação, botões e cartões de entrada, e o topo compacto quando um lugar está aberto. |
| `css/layout/inicio-e-guia.css` | Ajustes das placas em telas pequenas, painel de entrada e cartões do Guia. |
| `css/layout/mapa-responsivo.css` | O mapa ocupa o maior tamanho que cabe na tela; no celular em pé, ele se arrasta para os lados. |
| `css/layout/navegacao.css` | Altura do cabeçalho, link para pular ao conteúdo e botão de voltar ao mapa. |
| `css/layout/tela-inicial.css` | A primeira tela mostra só o mapa; o restante fica no Guia dos lugares. |

### `css/componentes/`

| Arquivo | O que faz |
| --- | --- |
| `css/componentes/botoes.css` | Botões de madeira: o mesmo visual para todos os botões, seletores e o "Voltar ao mapa". |
| `css/base/impressao.css` | Ao imprimir, esconde topo, menu, rodapé e "Voltar ao mapa". É o último arquivo do `main.css`. |
| `css/componentes/cores-dos-cantos.css` | Cada canto do mapa (Casa, Canteiros, Colheitas, Ao ar livre, Cafezinho) tem uma cor de borda e um fundo claro. |
| `css/componentes/especies-e-fichas.css` | Marcadores de espécies no mapa (desenhados só com CSS), catálogo do bioma e janela da ficha. |
| `css/componentes/paisagem-clicavel.css` | Botões transparentes sobre a paisagem de cada bioma que abre ficha (mínimo de 24 × 24 px). |
| `css/componentes/lago.css` | Moradores do lago: o peixe escondido na ondinha e o pulo dele (só sem "reduzir movimento"). |
| `css/componentes/raposa.css` | Os pulinhos da raposa e o susto do galo (penas arrepiadas e "!"), no mesmo ritmo, só para quem não pediu menos movimento. |
| `css/lugares/biblioteca.css` | Biblioteca por dentro: os livros de Genealogias na estante, a lista em texto e a ficha de cada parte (`#ficha-livro`). |
| `css/lugares/cabana-mistica.css` | Miniaturas em pixel art dos sites indicados na Cabana Mística (Esotericon e Almanaque da Noite). |
| `css/componentes/fichario.css` | Grade de cartões de espécie com miniatura, igual em todos os lugares (Pomar, Horta, Canteiro, Jardim Seco, Banco de Sementes, Orquidário, Borboletário e Apiário). |
| `css/componentes/mapa-moldura.css` | Borda, sombra e legibilidade das placas sobre o desenho. |
| `css/componentes/placas-discretas.css` | Plaquinhas de madeira, menores e integradas ao desenho. |
| `css/componentes/placas.css` | As placas clicáveis usam a cor do canto. |
| `css/componentes/rodape.css` | Rodapé do site: nome com a licença do conteúdo e os links Sobre, Termos de uso, Privacidade e Contato. Aparece também na tela do mapa. |
| `css/componentes/status.css` | Status dos lugares: selos "em breve" e "em andamento", placas tracejadas e desenhos apagados no mapa. |
| `css/componentes/pontos-clicaveis.css` | Padrão único dos pontos clicáveis do mapa: brilho ao passar o mouse, contorno no foco e área de toque. |
| `css/componentes/cartao-do-lugar.css` | Balão do lugar no celular (nome, frase, "Entrar" e fechar) e o atalho "Ver como lista". |
| `css/componentes/enfeites-do-mapa.css` | O que some do mapa com o botão da flor: plantas soltas, pistas, paisagem do bioma e decorações. |
| `css/componentes/opcoes-do-mapa.css` | Botões do olho (véu) e da placa (mostrar/esconder placas) no cabeçalho, só com ícone e legenda no hover e no foco. |

### `css/lugares/`

| Arquivo | O que faz |
| --- | --- |
| `css/lugares/agenda.css` | Grade do calendário público. |
| `css/lugares/apiario.css` | Botões de bioma e fichas das abelhas nativas. |
| `css/lugares/banho-de-mangueira.css` | Painel do jogo, descobertas e avisos. |
| `css/lugares/casinha-e-mural.css` | Cena interna da Casinha, com o mural da parede (post-its e folha de calendário), e os blocos das páginas Tarefas e Calendário do Sítio. |
| `css/lugares/oficina.css` | Oficina: a fila de personagens do modelo do Sítio. |
| `css/lugares/estufa.css` | Cena da Estufa e as portas para o Orquidário e o Banco de Sementes. |
| `css/lugares/praca.css` | Cena da praça: céu e grama com as cores do bioma, os passarinhos como botões e o pulinho deles. |
| `css/lugares/galinheiro.css` | Cena do Galinheiro à noite: as aves e a raposinha como botões, o pulinho do galo e o focinho da raposa. |
| `css/lugares/lagoa.css` | Cena da Lagoa Jaçanã: céu e margens com as cores do bioma, os achados como botões e o balanço na água. |
| `css/lugares/caderno-de-achados.css` | Caderno de achados, na Biblioteca: abas por bioma, contadores, grade de miniaturas e silhuetas. |
| `css/lugares/pomar-e-horta.css` | Árvores do Pomar, fileiras da Horta e fileiras deitadas do Canteiro de Ervas no mapa. |
| `css/lugares/poleiro-corujas.css` | À noite, a coruja do bioma aparece no tronco do Poleiro. |
| `css/lugares/poleiro-no-mapa.css` | A ave pousada, a pena que leva ao Poleiro e a carta do Carta Animada no mapa. |
| `css/lugares/quintal.css` | Botão que começa o jogo e destaque da mangueira no mapa. |
| `css/lugares/toca-da-matilde.css` | Animações da cena da toca. |

### `css/temas/`

| Arquivo | O que faz |
| --- | --- |
| `css/temas/biomas-e-modo-noturno.css` | Variáveis de cor de cada bioma (atributo data-biome no <html>) e as cores do modo noturno (data-mode="night"). |
| `css/temas/detalhes-do-mapa.css` | Detalhes das construções do mapa: cores do bioma, janelas acesas à noite e pequenos movimentos. |
| `css/temas/modo.css` | Seletor de modo e ajustes finais do tema escuro. |
| `css/temas/paisagem-por-bioma.css` | Mata, árvores e lago do mapa mudam com o bioma. |

### `css/paginas/`

| Arquivo | O que faz |
| --- | --- |
| `css/paginas/livro.css` | Usado só pelas páginas de biblioteca-da-matilde/ (geradas por scripts/gerar_biblioteca.py). |
| `css/paginas/meu-quintal.css` | As quatro páginas do Meu Quintal (`meu-quintal/`): menu, caixas, canteiros, relógio e cesta. |
| `css/paginas/nao-encontrada.css` | Arruma o cartão da página 404 (404.html). |
| `css/paginas/ave-da-404.css` | A ave do Poleiro que sobrevoa a página 404 (#178): ave de rapina do bioma de dia, coruja à noite, parada com "reduzir movimento". |
| `css/paginas/guia-de-estilo.css` | Arruma a página do guia de estilo interno (bastidores/guia-de-estilo.html). |
| `css/paginas/kit-de-pixel-art.css` | Página do kit de pixel art (bastidores/kit-de-pixel-art.html): exemplos, amostras de cor e moldes. |

### `css/dev/`

| Arquivo | O que faz |
| --- | --- |
| `css/dev/revisao.css` | Faixa de revisão, só na versão dev. Carregado por js/dev/revisao.js; não vai para a versão publicada. |

### `js/`

| Arquivo | O que faz |
| --- | --- |
| `js/busca.js` | A busca lê o texto dos lugares: os desta página, no Live Server, ou o `busca.json`, na versão publicada; não consulta outros sites. |
| `js/cenas.js` | Insere na página os desenhos SVG de `assets/cenas/`. |
| `js/enderecos.js` | Na versão publicada, leva os links antigos (`#estufa`) à página própria do lugar e dá ao JavaScript o endereço certo de cada um. |
| `js/lugar.js` | Ponto de partida das páginas próprias dos lugares (`/estufa/`, `/casinha/`…): só o que o lugar usa, sem o mapa. |
| `js/main.js` | Ponto de partida da página inicial: carrega as cenas, inicia o mapa e chama as partes dos lugares que estão na página. |
| `js/navegacao.js` | Mostra o lugar indicado no endereço (#casinha, #estufa…). |

### `js/tema/`

| Arquivo | O que faz |
| --- | --- |
| `js/tema/ambiente.js` | Liga os seletores de bioma e de modo, salva a escolha neste navegador e avisa o resto do site com o evento "sitio-ambiente". |

### `js/layout/`

| Arquivo | O que faz |
| --- | --- |
| `js/layout/cabecalho.js` | Mede a altura do cabeçalho, mostra o botão de voltar ao mapa, troca o título da aba e cria o atalho "/" para a busca. |
| `js/layout/menu.js` | Abre e fecha o menu lateral, dá a cada link a cor do lugar e marca o lugar que está aberto. |
| `js/layout/contagem-portao.js` | Mostra no Guia quantos dias faltam para 21 de dezembro ou que o portão já abriu. |

### `js/mapa/`

| Arquivo | O que faz |
| --- | --- |
| `js/mapa/lugares-futuros.js` | Marca o desenho dos lugares futuros no mapa, conforme o `data-status` da placa, e liga o botão do olho no cabeçalho ("Ver o Sítio de verdade"), que deixa esses desenhos em cinza. |
| `js/mapa/placas.js` | Botão da placa no cabeçalho: mostra ou esconde as placas dos lugares no mapa, no computador e no celular, e guarda a escolha (`sitio-placas`). |
| `js/mapa/enfeites.js` | Botão da flor no cabeçalho: mostra ou esconde os enfeites do mapa e guarda a escolha (`sitio-enfeites`). |
| `js/mapa/mapa-celular.js` | No celular em pé, o mapa começa com a Casinha na tela e mostra a dica de arrastar e o atalho "Ver como lista". Leva também Bioma, Modo e os botões do cabeçalho para o alto do menu. |
| `js/mapa/cartao-do-lugar.js` | No celular, o toque numa placa ou num desenho abre um balão junto do lugar, com o botão "Entrar". |
| `js/mapa/paisagem-clicavel.js` | Põe um botão sobre cada ponto de paisagem do bioma escolhido e abre a ficha dele. |
| `js/mapa/lago.js` | Põe no lago a Nhanã, a irerê, o cágado de dia, o anfíbio e o jacaré de noite e a ondinha onde o peixe do bioma pula. |
| `js/mapa/raposa.js` | Põe, só à noite, a Cruzeiro-do-Sul, raposa do bioma, num canto em volta da cerca do Galinheiro (um por dia), e liga o susto do Galão da Massa. |
| `js/mapa/teclado-no-mapa.js` | O mapa pelo teclado (#89): uma parada só do Tab, setas para ir ao ponto mais perto em cada direção, Home e End. |
| `js/mapa/legendas.js` | Legenda com o nome de cada ponto clicável do mapa, no hover e no foco; placas dos lugares escondidas até o mouse passar pelo desenho. |
| `js/mapa/cintilar.js` | Cintilar ao abrir o mapa (#162): liga por um instante a classe que faz tudo o que dá para tocar brilhar junto, uma vez; nada acontece com "reduzir movimento". |
| `js/mapa/toca-no-mapa.js` | Chama a Matilde para fora da toca sem sair do mapa. |
| `js/mapa/ave-do-mapa.js` | A ave (ou a coruja) pousada no mapa abre a ficha do bioma e da hora. |

### `js/especies/`

| Arquivo | O que faz |
| --- | --- |
| `js/especies/especies.js` | Põe no mapa as plantas e os bichos do bioma escolhido e revela as pegadas achadas. |
| `js/especies/registro.js` | Abre a ficha de um registro da lista de espécies, a pedido do mapa, do Guia ou do jogo. |
| `js/especies/aves-do-poleiro.js` | Lê a ficha das seis aves nos cartões do Poleiro, para o mapa, o Guia e o Caderno. |
| `js/especies/achados.js` | Registro de achados por bioma, guardado no navegador: o que a pessoa achou no mapa, nos lugares e no jogo (#74, #76). |
| `js/especies/ficha.js` | A janela da ficha (`abrirFicha()`), usada por todas as partes que mostram espécies. Abrir a ficha conta como achado. |
| `js/especies/miniatura.js` | A miniatura em pixel art de cada espécie (`miniatura()`, `miniaturaDaEspecie()`), a mesma no Caderno de achados e na ficha. |
| `js/especies/desenho-pixel.js` | Funções de desenho em pixel art (`desenharPlanta()`, `juntarBlocos()`, `botaoSvg()`). Só funções auxiliares, sem `iniciar…()`. |
| `js/especies/desenho-pomar-horta.js` | Desenha em SVG a árvore do Pomar (`desenharArvore()`), a fileira da Horta (`desenharFileira()`) e a fileira deitada do Canteiro de Ervas (`desenharFileiraDeitada()`). Só funções auxiliares, sem `iniciar…()`. |
| `js/especies/fichario.js` | O cartão de espécie com miniatura (`cartaoDeEspecie`) e o preenchimento das listas (`preencherFichario`), usados por todos os fichários. |
| `js/especies/pomar-e-horta.js` | Fichários por bioma: cartões das espécies nas páginas do Pomar, da Horta, do Canteiro de Ervas, do Jardim Seco e do Banco de Sementes (`data-fichario`). |
| `js/dados/canteiro-de-ervas.js` | Miniaturas das ervas, origem das ervas cultivadas, o aviso de saber popular e o rótulo das fichas delas. |
| `js/especies/estufa-especies.js` | Orquidário, borboletas e Banco de Sementes dentro da cena da Estufa, e os fichários do Orquidário e do Borboletário. |
| `js/especies/apiario.js` | As abelhas nativas do Apiário e os botões de bioma de lá. |
| `js/especies/outras-fichas.js` | Fichas do Obsidian (gato da Casinha, cogumelos) e das galinhas do Galinheiro. |

### `js/dados/`

| Arquivo | O que faz |
| --- | --- |
| `js/dados/areas-dos-lugares.js` | Área do desenho de cada lugar no mapa, para mostrar a placa ao passar o mouse e levar ao lugar no clique. |
| `js/dados/especies.js` | Plantas, bichos e abelhas de cada bioma. |
| `js/dados/notas.js` | Fichas de espécies vindas do Obsidian. Arquivo gerado por `scripts/obsidian_para_site.py`. |
| `js/dados/tarefas.js` | Tarefas do Sítio (o mural da Casinha), vindas das issues do GitHub das áreas Conteúdo, Design e Navegação. Arquivo gerado por `scripts/gerar_tarefas.py`. |
| `js/dados/leitura-da-matilde.js` | Quanto a Matilde já leu de cada livro da biblioteca. Arquivo gerado por `scripts/gerar_biblioteca.py`. |
| `js/dados/caderno-pixel.js` | Desenhos provisórios de 16 × 16 pixels para o Caderno de achados e para o jogo: bichos do mapa, aves do Poleiro, abelhas, cogumelos, gato, tapiti, aves do Galinheiro e três pontos da paisagem. |
| `js/dados/plantas-pixel.js` | Desenhos de 16 × 16 pixels das plantas e das borboletas. |
| `js/dados/pomar-e-horta.js` | Formas das frutas nas árvores do mapa, miniaturas das frutas (16 × 16) para cartões, fichas e Caderno, e miniaturas de 8 × 12 pixels das hortaliças. |
| `js/dados/paisagem-clicavel.js` | Pontos de paisagem de cada bioma que abrem ficha: posição, tamanho e ficha (própria ou de uma espécie que já existe). |
| `js/dados/genealogias.js` | Genealogias Críticas do Conhecimento: as 15 partes (título, cor da lombada) e os 95 capítulos. |
| `js/dados/lago.js` | Moradores do lago: a Nhanã (jaçanã), a irerê, o jacaré e, por bioma, o peixe, o cágado de dia e o anfíbio de noite, com ficha, posição e desenho. |
| `js/dados/praca.js` | Passarinhos da praça: três por bioma, com ficha, lugar na cena e desenho 16 × 16. |
| `js/dados/raposas.js` | A Cruzeiro-do-Sul em cada bioma (cachorro-do-mato, raposinha-do-campo e graxaim-do-campo), com ficha e desenho, e os cantos em volta do Galinheiro onde ela aparece. |
| `js/dados/posicoes-do-mapa.js` | Posição de cada espécie no mapa e os tipos que não aparecem nele. |

### `js/lugares/`

| Arquivo | O que faz |
| --- | --- |
| `js/lugares/agenda.js` | Datas públicas e a navegação por mês do calendário. |
| `js/lugares/agenda-do-mes.js` | A estação de hoje, no Guia, e a grade do mês da Agenda do Sítio, com eventos, estações, feriados e luas. |
| `js/lugares/datas-do-calendario.js` | Feriados nacionais e pontos facultativos (com Carnaval, Paixão e Corpus Christi calculados a partir da Páscoa) e fases da lua, calculadas no próprio site para o calendário do Mural. |
| `js/lugares/biblioteca.js` | Biblioteca por dentro: põe os 15 livros de Genealogias na estante da cena, abre a ficha de cada parte e monta a lista em texto. |
| `js/lugares/biblioteca-da-matilde.js` | Os dez livros da toca são links para as páginas de biblioteca-da-matilde/. |
| `js/lugares/mural-obras.js` | Bloco "Obras no Sítio" (#progresso), na página Tarefas do Sítio: em obra, próximas e prontas há pouco, a partir de `js/dados/tarefas.js`. |
| `js/lugares/caderno-de-achados.js` | Monta o Caderno de achados da Biblioteca: todas as espécies do bioma da aba, por tipo, com contador; silhueta para o que não foi achado e o botão "Ver todas as espécies". |
| `js/lugares/mural.js` | Preenche a folha de calendário do mural da Casinha com o mês atual (horário de Brasília), o dia de hoje e as datas com evento. |
| `js/lugares/poleiro.js` | A página das aves: miniatura e apelido em cada cartão e a gravação da harpia. |
| `js/lugares/moradores.js` | A lista do Guia com os bichos que têm nome próprio e a conta das pegadas achadas. |
| `js/lugares/jogo-do-quintal.js` | Só busca o jogo quando o desenho dele está para aparecer na tela. |
| `js/lugares/partes.js` | A lista das partes de cada lugar: em que elemento agem, que módulo buscar e que função chamar. |
| `js/lugares/praca.js` | Põe na cena do chafariz os passarinhos do bioma, cada um um botão que abre a ficha. |
| `js/lugares/galinheiro.js` | Põe na cena da noite as aves e a raposinha-do-campo, e monta os fichários das aves e das raposas. |
| `js/lugares/lagoa.js` | Põe na cena da lagoa as plantas, a alga e os bichos do bioma, cada um um botão que abre a ficha. |
| `js/lugares/toca.js` | Botão "Chegar mais perto": a Matilde esconde o livro secreto. |
| `js/lugares/abaco-da-matilde.js` | Ábaco de sementes na parede da Toca: move as sementes do que a Matilde já leu e escreve o resumo da leitura. |

### `js/jogo/`

| Arquivo | O que faz |
| --- | --- |
| `js/jogo/banho-de-mangueira.js` | Liga as partes do jogo: estado compartilhado, controles, gotas, dicas e laço de animação. |
| `js/jogo/descobertas.js` | O painel de descobertas do jogo, os avisos de cada achado e a descrição em texto da cena e da mira (`criarDescobertas`). |
| `js/jogo/paisagens.js` | Dados do jogo: cores, fruto e bichos de cada bioma (os nomes das espécies vêm da lista do mapa), pontos do quintal, descobertas e paletas. |
| `js/jogo/pincel.js` | Peças básicas da pixel art no canvas (retângulo, círculo, copas, folhas). Só funções auxiliares. |
| `js/jogo/cenario.js` | Céu, chão, árvores, bichos e torneira do jogo. Os bichos usam os mesmos desenhos das fichas (`js/dados/caderno-pixel.js`), com cada quadradinho do tamanho do "pixel" do jogo. |
| `js/jogo/quintal.js` | Rede, café, plantas e Matilde, com as reações à água. |
| `js/jogo/som.js` | O chiado da água, feito com a Web Audio API. Só liga por escolha da pessoa. |

### `js/paginas/`

| Arquivo | O que faz |
| --- | --- |
| `js/paginas/teia.js` | Teia do Manuscrito: grafo de links navegável na página do livro 0. |
| `js/paginas/guia-de-estilo.js` | Guia de estilo: desenha as amostras da paleta e ajusta a altura das duas janelas. |

### `js/meu-quintal/`

| Arquivo | O que faz |
| --- | --- |
| `js/meu-quintal/inicio.js` | Liga as partes de cada página do Meu Quintal e leva os links antigos para a página certa. Inicia-se sozinho. |
| `js/meu-quintal/moldura.js` | O que se repete nas quatro páginas: modo Diurno e Noturno, aviso de quando não dá para guardar e a linha da planilha. |
| `js/meu-quintal/contas.js` | Datas, estações, fases das plantas, blocos de 2 horas e resumos. Só funções puras, testadas em `testes/meu-quintal.test.mjs`. |
| `js/meu-quintal/dados.js` | O quintal guardado no navegador, a conferência de cópias e o aviso `quintal-mudou`. |
| `js/meu-quintal/plantas.js` | Quais espécies entram em cada parte do quintal e o desenho de cada fase. |
| `js/meu-quintal/pagina.js` | Ajudantes das telas: elementos, botões, barras, escolha da planta e avisos. |
| `js/meu-quintal/canteiros.js` | A lista dos canteiros: marcar como feito, pousio e tirar da lista. |
| `js/meu-quintal/plantar.js` | O formulário de plantar e de mudar um canteiro: nome, tempo, vezes por semana e a planta sorteada. |
| `js/meu-quintal/trazer.js` | O que vem pronto da planilha: nomes viram canteiros, e projetos viram metas. |
| `js/meu-quintal/sessao.js` | O tempo da sessão, em qualquer página: relógio, fim, pausa e o que ela rega. |
| `js/meu-quintal/cronometro.js` | A tela do Tempo de Cultivo, na página Hoje: durações, escolhas e botões. |
| `js/meu-quintal/colheitas.js` | Metas (orquídeas), pomar (blocos de 2 horas) e cactos (sessões curtas). |
| `js/meu-quintal/projeto.js` | Projeto do ano: blocos planejados e feitos em cada estação. |
| `js/meu-quintal/cesta.js` | Cesta da Estação: dias, números, cartinha e a imagem para baixar. |
| `js/meu-quintal/guardado.js` | Cópia de segurança, planilha CSV e apagar tudo. |
| `js/meu-quintal/planilha.js` | Ligar à planilha do Google da pessoa, em Ajustes: o endereço, os avisos e o botão que copia o código. |
| `js/meu-quintal/conversa.js` | A conversa com a planilha, em qualquer página: os pedidos e a hora de sincronizar. |
| `js/meu-quintal/sincronia.js` | As contas da sincronia: quem mudou, o site ou a planilha. Só funções puras, testadas em `testes/sincronia.test.mjs`. |

### `js/dev/`

| Arquivo | O que faz |
| --- | --- |
| `js/dev/revisao.js` | Faixa de revisão no topo de cada conteúdo, só na versão dev (ver "Versão dev e status de revisão"). Se inicia sozinho. |

## Como a página carrega

1. O navegador lê o `index.html` de cima para baixo.
2. No `<head>`, um script pequeno aplica o bioma e o modo salvos. Ele fica dentro do HTML de propósito: precisa rodar antes de a página aparecer, senão as cores piscariam.
3. O `<link>` para `css/main.css` traz o visual. O `main.css` importa os outros arquivos de CSS.
4. No fim do `<body>`, `<script type="module" src="js/main.js">` começa o JavaScript.
5. O `main.js` chama `carregarCenas()`, que busca os SVGs e os coloca nos marcadores `<div class="cena" data-cena="...">`.
6. Com as cenas no lugar, o `main.js` inicia a navegação, a busca e o mapa. Depois, chama as partes de cada lugar, pela lista de `js/lugares/partes.js`: cada módulo só é buscado se o lugar dele está na página.
7. O jogo do Quintal é a exceção: os arquivos de `js/jogo/` só são baixados quando o desenho do jogo está para aparecer na tela. Quem vigia isso é um `IntersectionObserver` (um "sentinela" do navegador que avisa quando um elemento entra na área visível), e quem busca o código é o `import()` com parênteses, o *import dinâmico*: ele traz um módulo na hora em que é chamado, e não no começo, como os `import` do topo do arquivo (#90).

## Conceitos usados

### Cascata do CSS

Quando duas regras de CSS valem para o mesmo elemento com a mesma força, vence a que vem depois. Por isso a ordem dos `@import` no `css/main.css` importa. Ela repete a ordem em que os estilos foram escritos no arquivo único. Ao criar um arquivo novo, coloque o `@import` dele no ponto certo da lista. Na dúvida, coloque no fim.

### Variáveis de CSS

Valores como `--garden-ground` (cor do chão) ou `--font-body` (letra do texto) são variáveis. Elas são definidas uma vez e usadas em muitos lugares. Trocar o bioma muda o atributo `data-biome` do `<html>`, e as variáveis de `css/temas/biomas-e-modo-noturno.css` mudam junto.

### Módulos de JavaScript

Cada arquivo de `js/` é um módulo. Isso quer dizer duas coisas:

- **Tudo o que ele cria fica dentro dele.** Duas partes do site podem ter uma variável `status` sem uma atrapalhar a outra.
- **Ele só entrega o que exporta.** `navegacao.js` exporta `show()`, e `busca.js` a importa com `import { show } from './navegacao.js'`.

Cada módulo exporta uma função `iniciar...()`. O `main.js` chama essas funções em ordem. Se uma delas der erro, as outras continuam funcionando.

### Por que é preciso um servidor local

Por segurança, os navegadores não deixam uma página aberta com dois cliques (endereço `file://`) carregar módulos nem buscar arquivos com `fetch`. Por isso o site precisa ser aberto por um servidor, mesmo no seu computador. O README mostra dois jeitos de fazer isso.

### SVG dentro da página

As cenas poderiam entrar como imagem (`<img src="mapa.svg">`). Mas assim o CSS e o JavaScript não alcançariam o que está dentro delas: o modo noturno não escureceria o desenho, os links da mangueira e da toca não funcionariam e a folha de calendário da Casinha não mostraria o mês. Por isso `js/cenas.js` busca o arquivo e coloca o SVG dentro do HTML, como se ele estivesse escrito lá.

### Cache das cenas

O navegador guarda cópias dos arquivos (o *cache*) para carregar mais rápido. As cenas são buscadas por JavaScript (`fetch`), e o navegador pode reaproveitar uma cópia antiga sem perguntar ao servidor, mesmo depois de a página ser atualizada. Por isso, `js/cenas.js` usa `fetch(…, { cache: 'no-cache' })`: o navegador sempre confere com o servidor se o desenho mudou e só baixa de novo quando mudou.

### Eventos personalizados

Algumas partes do site conversam por avisos, sem depender umas das outras:

| Aviso | Quem envia | Quem escuta | Para quê |
|---|---|---|---|
| `sitio-ambiente` | `tema/ambiente.js` | jogo, espécies, Poleiro | o bioma ou o modo mudou |
| `sitio-ficha` | `jogo/banho-de-mangueira.js` | `especies/registro.js` | o jogo pede para abrir a ficha de uma espécie |

Quem envia não precisa saber quem está ouvindo. Isso permite trocar ou tirar uma parte sem quebrar as outras.

### Guardar escolhas no navegador

O bioma, o modo e as marcações de tarefas ficam no `localStorage`, uma pequena memória do próprio navegador. Esses dados não vão para nenhum servidor e não passam de um aparelho para outro.

**Silhueta no Caderno de achados.** A silhueta é o mesmo SVG da miniatura com um filtro de CSS: `filter: brightness(0)` deixa todos os pixels pretos (de noite, `invert(1)` os deixa brancos) e a opacidade baixa os apaga. Assim não é preciso guardar um segundo desenho para cada espécie.

**Registro de achados (#74, #76).** O `js/especies/achados.js` guarda, na chave `sitio-achados`, o que a pessoa já achou em cada bioma: `{ caatinga: […], cerrado: […], mata: […] }`. Cada item é o nome científico de uma espécie ou `jogo:<id>` para o que, no Banho de Mangueira, não é espécie (o fruto, as flores do canteiro, o arco-íris, a rede, o café). Três partes escrevem nele: a `abrirFicha()` (abrir a ficha de uma espécie conta como achado no bioma escolhido; os cogumelos da toca contam no bioma deles), o jogo (cada descoberta) e o Caderno de achados da Biblioteca (#163), que só lê. O registro avisa com o evento `sitio-achado`. O Caderno de achados (`js/lugares/caderno-de-achados.js`) lê o registro para decidir o que mostra como silhueta e se atualiza com o aviso `sitio-achado`; as fichas abertas por ele passam `semAchado: true`, para o próprio Caderno não contar como achado. O jogo lê o registro ao trocar de bioma, então o painel "Descobertas" mostra o que já foi achado naquele bioma. Os nomes das espécies do jogo saem da mesma lista do mapa (`speciesByBiome`), montados em `js/jogo/paisagens.js`; o `testes/jogo.test.mjs` confere que batem.

### Pontos clicáveis do mapa

Placas, espécies, a ave, a pena e a carta do Poleiro, a toca e a mangueira seguem um padrão só, em `css/componentes/pontos-clicaveis.css`: com o mouse por cima aparece um brilho suave, sem caixa; com o foco do teclado aparece um contorno bem visível. As placas ganham uma área de toque invisível (`::after`) para chegar aos 24 px que a WCAG 2.2 pede. A mangueira e as galinhas, que são desenhos finos ou pequenos, ganham um retângulo transparente dentro do próprio desenho (`assets/cenas/mapa.svg`).

Os pontos que não são placas (plantas, bichos, aves, a pena, a carta, as galinhas, a toca e a mangueira) também ganham uma **legenda**: ao passar o mouse ou focar com o teclado, aparece embaixo deles uma plaquinha com o nome, desenhada por `js/mapa/legendas.js`. É um único elemento, reposicionado a cada ponto. Ela substitui a dica do navegador (`title`), que demora a aparecer e não aparece no foco; o texto passa do `title` para `data-legenda`. A legenda é só visual (`aria-hidden`): o leitor de tela continua usando o `aria-label`. Nos links do SVG, o nome da legenda fica em `data-legenda` (por exemplo, a mangueira e a toca da Matilde), e o link não leva um `<title>` dentro, para a dica do navegador não aparecer junto.

As placas dos lugares seguem a mesma ideia. Em telas com mouse, ficam escondidas (`opacity: 0`, mas continuam no Tab e aparecem no foco) e surgem quando o mouse passa pelo desenho do lugar, que ganha o mesmo brilho dos outros pontos; o clique no desenho leva ao lugar. Para não pôr nada por cima do mapa (o que bloquearia a mangueira, as galinhas e a toca), `js/mapa/legendas.js` não cria áreas clicáveis: ele compara a posição do mouse com a área de cada desenho, calculada a partir de `js/dados/areas-dos-lugares.js`. Em telas de toque, sem mouse, as placas continuam sempre à vista, porque ali não existe "passar o mouse".

**Cartão do lugar no celular (#164).** No celular, tocar numa placa saía direto do mapa, e um toque sem querer, enquanto se arrastava, levava a outra página. Agora o toque abre um balão junto do lugar, com o nome, a frase da placa e o botão "Entrar" (`js/mapa/cartao-do-lugar.js`). Para saber se foi dedo, mouse ou teclado, o módulo guarda o `pointerType` do último `pointerdown` (o evento de ponteiro do navegador, que diz o tipo de ponteiro); um `keydown` marca "teclado". Só o toque, numa tela de celular ou tablet em pé, abre o balão: com mouse ou teclado, a placa continua levando direto ao lugar. O toque no desenho de um lugar passa por `js/mapa/legendas.js`, que clica na placa, e por isso abre o mesmo balão; no celular, o balão substitui o "primeiro toque mostra a placa" das placas escondidas. O balão é um `role="dialog"` sem bloquear a página: o foco vai para o "Entrar", e Esc ou o × fecham e devolvem o foco à placa. O mapa abre com a Casinha na tela, e o atalho "Ver como lista" leva ao Guia, com todos os lugares.

**Mostrar ou esconder as placas.** O botão da placa (uma plaquinha de madeira desenhada em SVG, porque o emoji 🪧 aparece como um quadrado vazio em muitos sistemas), no cabeçalho, inverte esse padrão e guarda a escolha no navegador (`localStorage`, chave `sitio-placas`), como o bioma e o modo. A escolha vira o atributo `data-placas` no `<html>` (`visiveis` ou `escondidas`); sem escolha, vale o padrão de cada tela. Com as placas escondidas no toque, o primeiro toque num desenho mostra a placa com o nome e o segundo toque, no mesmo lugar, entra. O botão fica "apertado" (`aria-pressed="true"`) quando as placas estão escondidas. Ao lado dele, o botão do olho (👁️) tira e põe o véu (ver "Lugares futuros"). Os dois são só ícone, com o nome escrito dentro do botão: o leitor de tela lê sempre, e a legenda aparece ao passar o mouse ou focar com o teclado (`css/componentes/opcoes-do-mapa.css`).

**Mostrar ou esconder os enfeites (#344).** O botão da flor põe a classe `sem-enfeites` no mapa, e o `css/componentes/enfeites-do-mapa.css` diz o que some: flores, arbustos e árvores soltos, pistas ainda não achadas, paisagem do bioma e decorações do chão. Ficam os lugares, com as plantas que são deles, os caminhos e os bichos. O que some usa `display: none`, então sai também do teclado e do leitor de tela. Um enfeite novo no `assets/cenas/mapa.svg` entra num grupo `detalhes-mapa`; um bicho, não.

O teste `testes/navegador/test_pontos_do_mapa.py` confere, no computador e no celular, que cada ponto tem pelo menos 24 x 24 px, entra no Tab, mostra contorno no foco e recebe o toque no meio, sem outro desenho por cima.

**Ajustes que dependem da arte nova** (anotados para quando chegarem as ilustrações do artista):
- **Áreas de toque feitas à mão:** a da mangueira e as das galinhas têm a medida do desenho provisório. Ao trocar o desenho, refaça o retângulo transparente com a medida nova; o teste avisa se ficar pequeno ou coberto.
- **Caminhos:** são as ruas da Praça central (ver "Organização do mapa"), sem destaque. Com a arte nova, dá para decidir se o caminho até um lugar acende quando o mouse ou o foco chega na placa.
- **Placas:** a área invisível delas conta com placas de 17 a 20 px de altura. Se a arte mudar o tamanho das placas, confira de novo.
- **Contorno do Quintal:** é só desenho; se a arte nova trouxer uma cerca ou muro, ele também deve deixar os cliques passarem.

### Menu lateral por categorias

O menu lateral (`<nav class="site-side">` no `index.html`) agrupa os lugares por **categoria**: Começar, Sobre mim, Textos, Projetos meus, Recomendações, Newsletter, Explorar, Jogos, Redes, Lojinha, Apoiar e Bastidores (decisão de 18/12/2026, #215). Cada categoria é um `<details class="side-grupo">`, e o nome dela é o `<summary>`. O `<details>` é um elemento do próprio HTML que abre e fecha sozinho, sem JavaScript, e já funciona com teclado (Enter ou Espaço) e leitor de tela. Todas começam fechadas; a setinha (▸ / ▾) vem do CSS (`css/layout/navegacao.css`). A categoria de cada lugar também fica na propriedade `categoria` da nota dele no Obsidian e na planilha de nomes.

### Fontes do próprio site

As letras do conjunto "web antiga" (Gelasio nos títulos, Atkinson Hyperlegible no texto e Silkscreen, uma letra de pixel, nas etiquetas pequenas; as placas do mapa usam a letra do texto) ficam em `assets/fontes/` e são declaradas com `@font-face` em `css/base/fontes-locais.css`. Antes elas vinham do Google Fonts, o que fazia cada visita passar pelo Google. Com os arquivos no próprio site, nenhuma visita é contada por outra empresa e a página não depende de outro serviço para aparecer. O `unicode-range` de cada `@font-face` faz o navegador baixar só os arquivos com as letras que a página usa. Para trocar as letras, mude as variáveis `--font-head`, `--font-body` e `--font-placa` em `css/base/fontes.css`. A Gelasio tem as mesmas medidas da Georgia, uma letra comum nos sites dos anos 2000. A Atkinson Hyperlegible foi desenhada pelo Braille Institute para ser fácil de ler por pessoas com baixa visão. A Silkscreen é uma letra de pixel feita para ficar nítida em tamanhos pequenos, por isso aparece só em textos curtos. Como ela já vem muito espaçada, as variáveis `--placa-letras` e `--placa-palavras`, em `css/base/fontes-locais.css`, aproximam as letras e as palavras: use as duas em toda regra com a Silkscreen.

### Acessibilidade no código

- Animações conferem `prefers-reduced-motion` e param quando a pessoa pede menos movimento.
- O som do jogo começa desligado.
- Tudo o que o jogo faz com mouse também funciona pelo teclado: as setas movem a mira, e Enter ou Espaço interagem com o ponto mirado.
- O desenho do jogo é um `<canvas>`, que o leitor de tela não consegue ler por dentro. Por isso ele aponta, com `aria-describedby`, para dois textos: `#jogo-cena`, escondido da tela, que o `banho-de-mangueira.js` escreve com cada ponto do quintal (da esquerda para a direita, e se já foi descoberto), e `#jogo-teclado`, visível, com as teclas. Ao mirar com as setas, `#jogo-mira` (um `role="status"`) avisa em que ponto a mira está, só quando ela muda de ponto (#100).
- **Mapa com "tabindex móvel" (#89).** O mapa tem dezenas de pontos clicáveis. Para quem usa Tab não precisar passar por todos, o `js/mapa/teclado-no-mapa.js` deixa só um ponto por vez com `tabindex="0"` (o último escolhido) e os outros com `tabindex="-1"`: o mapa vira uma parada só do Tab. Dentro dele, as setas levam ao ponto mais perto naquela direção, na tela, e Home e End ao primeiro e ao último. É o padrão recomendado para grupos grandes de itens (como as abas e as grades do guia de padrões da W3C, o APG). A instrução fica em `#mapa-teclado`, lida pelo leitor de tela ao chegar no mapa. Antes do mapa há um atalho, "Pular para a lista de lugares", que leva ao Guia dos lugares. As placas ficam no HTML na ordem em que se lê o mapa, que é a ordem do leitor de tela.
- As cenas SVG têm `<title>` ou `aria-label`, que leitores de tela leem. Quando um link fica sobre um desenho com textos (como a folha de calendário da Casinha), o desenho fica fora do link e o nome do link começa pelo texto que aparece na tela, para quem usa comando de voz conseguir dizer o que vê.
- O `scripts/verificar_acessibilidade.py` roda o axe-core, uma ferramenta que confere regras da WCAG, em 12 situações do site. Ele pega boa parte dos problemas, mas não substitui navegar por teclado e ouvir o site num leitor de tela.
- O `scripts/tirar_prints.py` reaproveita o servidor temporário do teste de acessibilidade (`from verificar_acessibilidade import servidor`) e liga "reduzir movimento" no navegador de teste, para as animações não deixarem cada print diferente. Ele é usado para revisar pull requests, não para aprovar ou reprovar: quem compara as imagens é uma pessoa.

## Tarefas comuns

**Mudar a cor de um canto:** `css/componentes/cores-dos-cantos.css`.

**Mudar uma cor da interface** (fundo dos cartões, texto, links, botões): mude a variável em `css/base/paleta.css`, nas duas versões (dia e noite). Ela muda em todo o site de uma vez.

**Acrescentar uma espécie:** copie uma linha em `js/dados/especies.js` e troque os valores. Confira o nome científico e a fonte antes.

**Criar um lugar novo:**
1. No `index.html`, crie um `<section class="card" data-area="..." id="...">`. O `id` vira o endereço (`#meu-lugar`) e a `ancora` da nota no Obsidian.
2. Coloque o visual em `css/lugares/meu-lugar.css` e o `@import` dele no `css/main.css`.
3. Se o lugar tiver comportamento, crie `js/lugares/meu-lugar.js` com uma função `iniciarMeuLugar()`, e acrescente uma linha na lista de `js/lugares/partes.js` (o elemento da página, o módulo e a função).
4. Rode `python scripts/verificar_site.py`.

**Trocar uma cena pela arte do ilustrador:** substitua o arquivo em `assets/cenas/`. Mantenha os ids e as classes que o CSS e o JavaScript usam (procure o nome da cena em `css/lugares/` e `js/lugares/`).

## Ponte para o Astro

O plano é migrar para o [Astro](https://astro.build), que monta as páginas a partir de componentes e de notas em Markdown. A organização atual já aponta para lá:

| Hoje | No Astro |
|---|---|
| cada `<section>` do `index.html` | um componente `.astro` ou uma página própria |
| `css/lugares/*.css` | o `<style>` de cada componente |
| `js/lugares/*.js` (módulos) | o `<script>` de cada componente |
| `js/dados/especies.js` | uma coleção de conteúdo (`src/content/`) |
| `assets/cenas/*.svg` | arquivos importados pelos componentes |
| notas do Obsidian com `ancora` | páginas em Markdown com endereço próprio |

Como os módulos já usam `import`/`export`, a maior parte do JavaScript pode ser levada quase sem mudanças.

### Biblioteca da Matilde: páginas próprias geradas do Obsidian

A Biblioteca da Matilde, dentro da toca, é a primeira parte do site com **páginas próprias**, fora do `index.html`. Elas ficam em `biblioteca-da-matilde/` e são geradas por `scripts/gerar_biblioteca.py`:

```
python scripts/gerar_biblioteca.py --cofre "<pasta do cofre>"            # simulação
python scripts/gerar_biblioteca.py --cofre "<pasta do cofre>" --aplicar  # reescreve a pasta
```

- **Livro 0:** a nota `Manuscrito da Matilde` (pasta `Quintal da Matilde/Biblioteca da Matilde` do Obsidian).
- **Livro 1:** as quatro notas da raiz da pasta `Manifestos` (coleção, guia de leitura, metodologia e disponibilidade).
- **Livros 2 a 9:** um por pasta temática de `Manifestos`, com o índice do tema e as fichas.
- **`obras/`:** uma página para cada ficha com `texto_integral: true`.

O script converte o Markdown com um conversor próprio e pequeno, sem biblioteca externa. Os links entre notas viram links entre páginas. Links para notas de lugares com `ancora` voltam para o `index.html`. Links para notas privadas, como o Vocabulário digital, viram texto. Uma seção `## Nota da Matilde` em qualquer dessas notas vira uma nota na margem da página.

**Selos de procedência.** Uma nota pode dizer quem escreveu o texto com a propriedade `selo` (e `autoria`, para o nome). O script procura o nome do selo na lista `SELOS`, no começo de `gerar_biblioteca.py`, e põe uma etiqueta com um caderninho em pixel art logo abaixo do título. A explicação aparece por escrito ao lado do nome, sem depender de passar o mouse, para funcionar no celular e no leitor de tela. Um selo que não está na lista gera um aviso e fica de fora, para não aparecer um nome com erro de digitação. Por enquanto, só o livro 0 lê o selo. A Nota da Matilde tem o selo dela, na propriedade `selo_nota_matilde`, porque a nota e o texto podem ter autorias diferentes (o Manuscrito é "Do meu caderno", mas a primeira nota da Matilde nele é um rascunho "Feito com IA").

**Leitura da Matilde.** Cada ficha de manifesto tem três propriedades: `leitura` ("na fila", "lendo" ou "lido"), `progresso` (de 0 a 100) e `lido_em` (a data em que terminou). No Obsidian, o painel `Estante da Matilde.base`, na pasta da Biblioteca da Matilde, junta as 114 fichas em tabelas ("Lendo agora", "Na fila", "Lidos" e "Estante inteira") para marcar a leitura sem abrir nota por nota. O script lê essas propriedades e escreve uma linha na ficha, com uma barrinha decorativa (`aria-hidden`, porque o texto ao lado já diz o número). "Na fila" não aparece, para a página não se encher de avisos vazios. Valores fora da lista geram um aviso e contam como "na fila".

**Ábaco de sementes.** O andamento da leitura aparece como um ábaco, um quadro de contas que combina com a toca.
- **No topo de cada livro:** uma vareta com uma semente por texto. As sementes dos textos lidos correm para a direita, na cor da lombada, e as dos que a Matilde está lendo ficam meio pintadas. A frase ao lado diz os números ("A Matilde já leu 3 de 24 textos"), e o desenho é `aria-hidden`.
- **Na parede da Toca:** o mesmo ábaco, com uma vareta por livro (2 a 9) e 10 sementes em cada; cada semente vale 10% dos textos daquele livro. As 80 sementes estão desenhadas em `assets/cenas/toca.svg` (classe `abaco-semente`, com `data-livro`). O `js/lugares/abaco-da-matilde.js` move para a direita as que já foram lidas, mudando o atributo `transform` de cada uma, e escreve abaixo da cena o resumo e a lista por livro.
- **De onde vêm os números:** o `gerar_biblioteca.py` também escreve `js/dados/leitura-da-matilde.js`, com o total, os lidos, os em leitura e a porcentagem de cada livro. A porcentagem soma 100 por texto lido e o `progresso` dos que estão em leitura. Para atualizar o ábaco, basta marcar a leitura no Obsidian e rodar o script.

**Vocabulário digital.** As notas da pasta `Vocabulário digital` com `publico: true` viram páginas em `biblioteca-da-matilde/vocabulario/`, e o índice vira `vocabulario/index.html`. O nome do arquivo vem do título sem acentos (`Sítio` → `sitio.html`). Cada página termina com "Citado em": a lista das notas que apontam para ela, como os *backlinks* do Obsidian. O script calcula essa lista olhando os links do Manuscrito e dos próprios termos.

**Teia do Manuscrito (grafo de forças).** A página do livro 0 termina com um grafo dos links, desenhado por `js/paginas/teia.js`, sem biblioteca externa. O script Python escreve os dados (notas e ligações) num `<script type="application/json">` dentro da página. A teia anda até dois passos a partir do Manuscrito e conta também os links das propriedades, como faz o Obsidian. Só entram notas que podem aparecer no site; outras notas privadas ficam de fora, e a teia não passa por elas. O desenho usa uma *simulação de forças*, em que cada quadro aplica três forças pequenas:
- **repulsão:** as bolinhas se empurram;
- **molas:** cada link puxa as duas pontas para uma distância fixa;
- **gravidade:** tudo é atraído de leve para o centro.

O atrito vai acalmando tudo até parar. Antes de aparecer, a teia já roda alguns quadros calculados de uma vez, para não "explodir" na tela, e a vista se ajusta para caber no quadro. O SVG usa 1 unidade = 1 pixel do quadro (o `viewBox` acompanha a largura, medida com `ResizeObserver`), para os nomes terem o mesmo tamanho no computador e no celular.

Para acessibilidade:
- cada bolinha é um link (ou, se não tiver página, um elemento focável) com um `aria-label` que diz o tipo da nota e a quem ela se liga;
- o foco pelo teclado destaca as vizinhas, como o mouse;
- com "reduzir movimento", a teia aparece já parada;
- logo abaixo, a mesma teia existe em lista.

Esta página não usa o `js/main.js`: o módulo `js/paginas/teia.js` se inicia sozinho ao carregar.

**Versões do Manuscrito (impressão digital).** O `scripts/versoes_do_manuscrito.py` guarda cópias do Manuscrito na pasta `Biblioteca da Matilde/Versões do Manuscrito/` do Obsidian. Para saber se o texto mudou, ele calcula uma *impressão digital* (hash SHA-256): uma sequência curta que é sempre a mesma para o mesmo texto e muda com qualquer alteração, até de uma vírgula. A comparação deixa de fora as propriedades, os comentários e a Nota da Matilde, porque mudar um selo ou a nota da margem não muda o manifesto. Quando a impressão é diferente da última versão guardada, o script cria uma nota nova com:
- o texto;
- o número da versão, lido da linha "MANIFESTO EM CULTIVO v0.0.1";
- a data;
- quantas palavras entraram e saíram (calculado com `difflib`, da biblioteca padrão do Python).

As cópias nunca são alteradas. O `gerar_biblioteca.py` reaproveita essas funções. As versões com impressão diferente da atual viram páginas em `biblioteca-da-matilde/manuscrito/`, e a página do livro 0 mostra a versão atual e a lista das anteriores. Se o Manuscrito mudou e a versão nova não foi guardada, o gerador avisa. Com `--vigiar 10`, o script fica aberto conferindo a cada 10 minutos. Os nomes são provisórios e seguem a aba "Legenda dos selos" do inventário de autoria.

As páginas carregam só `css/paginas/livro.css` (papel creme, faixa com a cor da lombada, modo noturno) e repetem o pequeno script de tema do `<head>`, para respeitar o modo salvo no navegador. Elas são geradas: para mudar um texto, edite o Obsidian e rode o script de novo. O `verificar_site.py` confere os links e as âncoras dessas páginas.

Na toca (`assets/cenas/toca.svg`), cada livro é um `<a>` dentro do SVG. Por isso o SVG não tem mais `role="img"`: uma imagem não pode ter links dentro. A etiqueta com o nome do livro é desenhada por `js/lugares/biblioteca-da-matilde.js`. A lista em `#biblioteca-da-matilde` oferece os mesmos dez links em texto, com área de toque maior, para quem usa leitor de tela ou celular.

### Primeira ponte: fichas que vêm do Obsidian

Antes do Astro, uma ponte pequena já leva notas do Obsidian para o site. O primeiro caso é o gato-do-mato-pequeno da Casinha.

1. A nota fica em `Sítio da Gabriela/Espécies/` no Obsidian, com `publico: true`.
2. `python scripts/obsidian_para_site.py --cofre "<pasta do cofre>"` mostra o que iria para o site. Com `--aplicar`, ele reescreve `js/dados/notas.js`.
3. O site lê `notas.js` (`import { notas } from '../dados/notas.js'`). Qualquer desenho com `data-ficha-nota="<nome científico>"` abre a ficha daquela nota.

O script é estreito de propósito, porque o Obsidian é privado. Ele leva só o título, o `nome_cientifico`, o `grupo`, os `biomas`, os itens de `## Curiosidades` e o primeiro link de `## Fontes e registros`. Notas com `grupo: "fungo"` (os cogumelos da toca) abrem a ficha com o bioma delas no rótulo e um aviso fixo: o site não serve para identificar cogumelos. Seções como `## Memes e confusões` ficam no Obsidian. O `notas.js` é gerado: não edite à mão. Ele fica fora do Prettier (`.prettierignore`).

No Astro, este papel passa para as coleções de conteúdo, que leem o Markdown direto.

## Pendências conhecidas

Esta organização separou o código sem mudar nada do que aparece no site. Algumas arrumações ficaram para depois, cada uma numa tarefa própria:

- **CSS repetido:** em dezembro de 2026 saíram 87 declarações "mortas", isto é, propriedades que o mesmo seletor redefinia mais adiante, e por isso nunca valiam. A conferência mostrou que o estilo calculado de cada elemento ficou igual. Ainda há seletores repartidos entre arquivos (como `.map .pin`); juntá-los exige mudar a ordem da cascata e fica para quando o mapa for redesenhado.
- **Jogo grande:** `js/jogo/banho-de-mangueira.js` tem cerca de 1.500 linhas. Ele pode ser dividido em desenho, controles e descobertas.
- **Nomes misturados:** parte do código usa nomes em inglês (`show`, `speciesByBiome`) e parte em português. O ideal é escolher um padrão e seguir.

## Formatação

O código segue o estilo do [Prettier](https://prettier.io), definido em `.prettierrc.json`. O `.editorconfig` mantém espaços e quebras de linha iguais em qualquer editor. Para formatar tudo:

```
npx prettier --write "js/**/*.js" "css/**/*.css"
```

## Plantas do mapa em pixel art

Cada planta clicável do mapa tem um desenho de 16 × 16 pixels em `js/dados/plantas-pixel.js`, guardado como texto. Cada desenho tem 16 linhas de 16 letras. Cada letra é uma cor (definida em `cores`), e o ponto é transparente. O `js/especies/especies.js` transforma cada sequência de letras iguais numa linha em um retângulo (`<rect>`) de um SVG. Assim, um desenho inteiro cabe em poucas linhas e pode ser corrigido trocando letras, sem programa de desenho. Os retângulos ficam dentro de um `<g>`, porque o CSS do mapa pinta o primeiro `<rect>` solto de cada SVG com a cor do chão. No modo Noturno, os botões do site ganham fundo escuro. Os marcadores do mapa são uma exceção: ficam sem fundo, e o desenho escurece um pouco, como o resto do mapa.

**Paisagem clicável.** Alguns desenhos da paisagem abrem ficha: cupinzeiro, capim-dourado e buriti no Cerrado; xique-xique, mandacaru, macambira e o barro rachado do açude na Caatinga; bromélia e samambaiaçu na Mata Atlântica. Diferente das espécies, cada bioma tem os seus pontos, no lugar onde a paisagem dele foi desenhada, por isso os pontos ficam num arquivo próprio, `js/dados/paisagem-clicavel.js`, com posição e tamanho em unidades do mapa. Quando o ponto é de uma espécie que já tem ficha (o buriti, os cactos), ele abre a mesma ficha, pelo nome científico. A Mata Atlântica não tinha esses desenhos, então os dois pontos dela trazem um desenho de 16 × 16. O barro do açude não é uma espécie: a ficha dele troca "bioma · categoria" por "Caatinga · Paisagem da seca" (`rotulo`).

**Moradores do lago.** O lago tem uma personagem, a Nhanã, uma jaçanã que fica sempre em cima das folhas que boiam, e a irerê, uma marreca nativa, nos três biomas. Cada bioma tem mais três moradores (`js/dados/lago.js`): um cágado que fica na margem de dia, um anfíbio que toma o lugar dele à noite, como as aves do Poleiro, e um peixe escondido. À noite aparece também o Amarelo, um jacaré-de-papo-amarelo que boia na água, o mesmo nos três biomas. O `js/mapa/lago.js` refaz a camada a cada aviso `sitio-ambiente`, porque o modo também decide quem aparece. O peixe mora dentro do botão da ondinha, invisível: o clique marca o botão com `data-pulando`, o CSS faz o peixe aparecer e pular num arco (`@keyframes`, só sem "reduzir movimento"), e a ficha abre quando o pulo termina, depois de um `setTimeout` com o mesmo tempo da animação. Os botões usam a classe `.paisagem-ponto`, então herdam o brilho, o foco, a legenda e a área de toque mínima. Os moradores entram também no Caderno de achados e na lista de Moradores do Guia.

**Lagoa Jaçanã (#307).** O lago do mapa virou um lugar, a Lagoa Jaçanã (`#lagoa-jacana`), com o nome da Nhanã. O desenho inteiro da lagoa abre a página (`areasDosLugares`, pelo grupo `.lago-mapa`), e a página tem um fichário (`data-fichario="lagoa"`) com cinco espécies por bioma: quatro plantas de beira d’água e uma alga. Elas ficam em `speciesByBiome` com o tipo `lagoa`, que está em `tiposForaDoMapa`: têm ficha, aparecem no Caderno de achados, mas não ganham ponto próprio no mapa. Para quem visita, o nome é sempre "lagoa"; os arquivos de código continuam com `lago` no nome (`js/mapa/lago.js`, `js/dados/lago.js`), para não mexer em tudo de uma vez.

**Praça central e o Banho dos passarinhos.** A praça do mapa virou um lugar (`#praca`): o desenho inteiro abre a página (`areasDosLugares`, pelo grupo `#praca-mapa`). A página tem uma cena pequena, o Banho dos passarinhos (`assets/cenas/praca.svg`, 240 × 120), com o chafariz visto de frente. O céu e a grama da cena são retângulos com as classes `.praca-ceu` e `.praca-grama`, e o CSS pinta os dois com `var(--garden-sky)` e `var(--garden-ground)`: assim a cena acompanha o bioma e a noite sem um desenho para cada um. O `js/lugares/praca.js` põe na cena os três passarinhos do bioma (`js/dados/praca.js`) como botões SVG (`botaoSvg()`, o mesmo das borboletas da Estufa). O passarinho que olha para a esquerda é o mesmo desenho espelhado (`scale(-1 1)`), sem precisar de um segundo desenho. Os passarinhos entram também no Caderno de achados (grupo "Passarinhos da praça"). Abaixo da cena, o fichário `data-fichario="florifera arbusto flor"` mostra as miniaturas das árvores nativas floridas, dos arbustos e das flores do mapa do bioma escolhido.

**Galinheiro à noite.** O Galinheiro virou um lugar clicável no mapa (placa e desenho, por `areasDosLugares`). A página tem uma cena pequena (`assets/cenas/galinheiro.svg`, 240 × 120) sempre de noite, porque conta a rixa antiga entre o Galão da Massa e a raposa. O `js/lugares/galinheiro.js` põe nela as seis galinhas e o galo (os dados de `galinhasDoGalinheiro`) e a raposinha-do-campo do Cerrado (`raposas.cerrado`). As galinhas dormem: o desenho é o mesmo das miniaturas, com a cor do olho trocada pela cor de sombra das penas (`dormindo()`), em vez de um desenho novo. Os botões reaproveitam `abrirGalinha()` de `js/especies/outras-fichas.js`, agora exportada, para a ficha ser a mesma do mapa. Abaixo da cena, dois fichários: as aves do Galinheiro e as raposas dos três biomas.

**Lagoa Jaçanã: a cena dos achados.** A página da lagoa tem uma cena vista de lado (`assets/cenas/lagoa.svg`, 240 × 120) com tudo o que mora na lagoa do bioma escolhido, para a pessoa achar e guardar no Caderno de achados: as quatro plantas, a alga e os seis bichos (no mapa, o cágado só aparece de dia, o anfíbio e o jacaré só à noite e o peixe só pulando). Os desenhos das plantas da lagoa têm um fundo de água clara, a letra `w`, feito para a miniatura. O `js/lugares/lagoa.js` tira esse fundo na cena (`semFundo()`) e usa a quantidade dele para saber quem boia: com mais de 100 quadradinhos de água, a planta vai para a água; com menos, para a margem. Assim nenhuma planta precisou de um campo novo nos dados. O peixe do bioma vem com um cardume de três peixes da mesma espécie, só de enfeite (`aria-hidden`): o leitor de tela anuncia só o peixe que abre a ficha. A ondinha do mapa continua igual.

**Cenas que só chegam quando aparecem.** A página inicial tem uma meta de peso (1 MB, conferida pelo `testes/navegador/test_meta_de_desempenho.py`), e já estava perto do limite. Por isso, as cenas pequenas dos lugares (Praça central, Galinheiro e Lagoa) têm `data-cena-quando="aparecer"` no marcador: o `js/cenas.js` só busca o desenho quando ele está para aparecer na tela, com o mesmo `IntersectionObserver` do jogo do Quintal. Quando a cena chega, o `js/cenas.js` avisa com o evento `sitio-cena` (com o nome da cena), e o módulo do lugar põe os botões nela. Cena nova de lugar deve seguir esse caminho.

**Arbustos e flores dos biomas.** Cada bioma tem dois arbustos floridos (tipo `arbusto`) e quatro flores do chão (tipo `flor`), espalhados pela grama do mapa em vez de num canteiro só. As seis posições são as mesmas nos três biomas, como as das outras plantas, e foram escolhidas em pontos livres de grama, longe das placas, das ruas e das outras plantas. Os desenhos saem de poucos moldes (arbusto, pompom, trombeta, flor de três e de cinco pétalas, chuveirinho e bola), com as cores de cada espécie. São provisórios.

**Plantas dos espaços vazios (#231).** Mais onze plantas por bioma ocupam as manchas de grama que sobravam no mapa (nunca a praça central, que terá um jardim próprio). Como a Mata Atlântica tem mais flores do que arbustos nesse grupo, o teste da ordem dos tipos trata `arbusto` e `flor` como o mesmo "lugar" (grama): as posições da grama servem às duas coisas, então eles podem trocar de lugar entre os biomas sem quebrar nada. Os desenhos usam os mesmos moldes do grupo anterior e também são provisórios.

**Praça central: chafariz e canteiros das estações.** O grupo `#praca-mapa` do `mapa.svg` é gerado por um script de desenho (fora do repositório) e guardado como blocos `<rect>` de 2 × 2 unidades, já juntados em fileiras da mesma cor, para o arquivo não crescer. No meio fica um chafariz grande (borda de pedra, água, pedestal e jato), com uma calçada em volta. Ao redor, quatro canteiros das estações formam um anel, sempre floridos. Em sentido horário, a partir de cima à direita: verão (amarelo, laranja e vermelho), outono (ferrugem), inverno (branco, lilás e azul-claro) e primavera (rosa e branco). A grama de fora usa a cor do chão do mapa (`#8fae66`), que o CSS de `css/temas/biomas-e-modo-noturno.css` troca pela do bioma e da noite. Já o verde dos canteiros é fixo, porque é um canteiro regado, verde em qualquer bioma. Desenho escolhido pela Gabriela em 25/12/2026. Antes, a praça era o jardim solto da #230, com um bebedouro de pássaros.

O Orquidário usa os mesmos desenhos. Em `js/dados/especies.js`, a lista `orquidario` diz qual orquídea fica em cada vaso. As orquídeas extras do Orquidário ficam em `especiesDoOrquidario`. As orquídeas e as sementes de `speciesByBiome` não aparecem no mapa principal (só no Orquidário, no Banco de Sementes, no jogo e na lista do Guia); as posições delas continuam guardadas em `posicoesComuns`. A função `montarOrquidario()` (em `js/especies/especies.js`) desenha cada uma num `<g role="button">` dentro da cena da Estufa, fora do link da prateleira, para não ficar um botão dentro de um link. O canteiro do Jardim Seco (antigo Ateliê) não tem desenho fixo de cactos: os quatro cactos de cada bioma são marcadores de espécie, como as outras plantas do mapa, posicionados dentro do canteiro.

## Kit de pixel art

As regras dos desenhos ficam em `bastidores/kit-de-pixel-art.html`: vista de cima a três quartos, sem contorno, luz do alto à esquerda e um tamanho de pixel por tipo de desenho (construções, plantas clicáveis, paisagem, aves, personagens e cenas por dentro). Os moldes em grade ficam em `bastidores/kit/moldes/` e as imagens de exemplo em `bastidores/kit/exemplos/`. Como `bastidores/` não vai para a publicação, o kit é só para quem desenha.

## Pomar, Horta e Canteiro de Ervas: um desenho para muitas espécies

O Pomar de Pixels, a Horta de Bits e o Canteiro de Ervas não guardam um desenho para cada espécie. As frutíferas (tipo `frutifera`) e as hortaliças (tipo `hortalica`) ficam em `speciesByBiome`, com as outras plantas, e o desenho sai de um molde:
- **Árvore do Pomar:** `desenharArvore(cor, forma)`, em `js/especies/desenho-pomar-horta.js`, refaz em pequeno as árvores antigas do Pomar (chão, tronco, copa em três verdes). Muda só a fruta: a cor vem do último campo da ficha, e a forma (`redonda`, `cacho`, `tronco`, `vagem` ou `pendente`) vem de `formasDasFrutas`, em `js/dados/pomar-e-horta.js`. Assim, as palmeiras ganham cachos e a jabuticaba dá fruta no tronco. A árvore fica só no mapa: nos cartões do Pomar, nas fichas e no Caderno de achados aparece a fruta de cada espécie, em 16 × 16 (`frutasPixel`, no mesmo arquivo), porque é ela que diferencia uma frutífera da outra (#306).
- **Fileira da Horta:** `desenharFileira(miniatura, cor)` desenha a plaquinha, a terra e quatro cópias da miniatura de 8 × 12 pixels da hortaliça (`miniaturasDaHorta`, no mesmo formato de letras dos desenhos de 16 × 16).
- **Fileira do Canteiro de Ervas:** `desenharFileiraDeitada(miniatura, cor)` é a fileira da Horta deitada (64 × 14, num botão de 64 × 30), em duas colunas de quatro, com uma faixa de terra escura entre as fileiras, como as divisões da Horta. As ervas (tipo `erva`) são oito por bioma: seis cultivadas, iguais nos três biomas, e duas nativas. As miniaturas ficam em `miniaturasDasErvas`, em `js/dados/canteiro-de-ervas.js`. As cultivadas vieram de outros continentes e não são de bioma nenhum, então a ficha delas troca "bioma · categoria" por "Cultivada · veio de: …" (`rotuloDaErva()`). Toda ficha de erva mostra um aviso: é saber popular, não receita. As fileiras ficam a 30 unidades uma da outra, menos que a distância mínima das outras plantas, e o teste de distância abre essa exceção só entre ervas. Cada fileira é um botão de 30 unidades de altura (o canteiro foi aumentado para isso), então tem pelo menos 24 px de toque, o mínimo da WCAG 2.2, em mapas a partir de 720 px de largura. Só em telas muito pequenas (como celulares de 320 px), quando a fileira fica com menos de 24 px, `ajustarFileirasDeErvas()` transforma as fileiras em só desenho: o toque vai para o canteiro, que leva à página com os cartões, e o Guia continua listando as ervas. Um `ResizeObserver` (um vigia que avisa quando o tamanho de um elemento muda) refaz a conta quando a tela muda de tamanho.

As folhas da copa e a terra das fileiras têm classes (`copa-1`, `copa-2`, `copa-3`, `fileira-terra`), e o `css/temas/detalhes-do-mapa.css` troca as cores delas conforme o bioma. Nas páginas dos três lugares, `js/especies/pomar-e-horta.js` monta um cartão para cada espécie do bioma, com o mesmo desenho, e o cartão abre a mesma ficha do mapa.

**Biblioteca por dentro.** A cena `assets/cenas/biblioteca.svg` tem a mesma parede, o mesmo chão e a mesma moldura da Casinha (classe `casa-cena`), e traz só os móveis: janela, tapete, almofadas, mesinha e a estante vazia. Os 15 livros de Genealogias são colocados na estante pelo `js/lugares/biblioteca.js`, a partir de `js/dados/genealogias.js`, porque assim a lista de partes e capítulos fica num lugar só: a mesma lista desenha os livros, enche a ficha de cada parte (`<dialog id="ficha-livro">`) e monta a lista em texto embaixo da cena. Cada livro é um botão em SVG (`botaoSvg()`), com 16 de largura e 10 de folga para o vizinho, para ter área de toque suficiente.

**Fichário (#242).** Todo lugar que mostra espécies em grade usa o mesmo cartão, de `js/especies/fichario.js`: miniatura em pixel art, nome, nome científico e, às vezes, uma legenda (no Orquidário, o bioma de origem). Uma lista com `data-fichario="cacto suculenta"` mostra os tipos indicados no bioma escolhido; o Orquidário e o Borboletário mostram sempre as espécies dos três biomas; o Apiário usa as miniaturas das abelhas do Caderno de achados.

## Paisagem por bioma

A mata, as árvores soltas e o lago do mapa mudam de duas maneiras, ambas em `css/temas/paisagem-por-bioma.css`:
- **Troca de cores:** um seletor de atributo (por exemplo, `[fill='#5f9a5a']`) troca cada cor do desenho original por outra, só quando o `<html>` tem aquele `data-biome`. O SVG continua um só, e o navegador repinta sem recarregar nada.
- **Grupos extras:** `.paisagem-caatinga` e `.paisagem-cerrado`, no `assets/cenas/mapa.svg`, trazem o que não existe na Mata Atlântica (mandacarus, lama rachada, buritis, cupinzeiros). Eles ficam escondidos (`display: none`) e aparecem só no bioma deles.

## Organização do mapa: Praça central

O mapa segue a distribuição "Praça central" (decidida em 18/12/2026): uma cruz de ruas (a de baixo é a entrada) se encontra numa praça redonda no meio, e um anel de ruas, mais estreito e com cantos redondos, passa em volta. Os lugares ficam em grupos: casa em cima à esquerda (Casinha no canto, Oficina e Fale comigo; a Biblioteca não tem desenho no mapa e se abre pelo menu), produção em cima à direita (Pomar, Horta, Cesta, Galinheiro e Apiário), água embaixo à direita (Quintal, lago maior e Rede) e, dentro do anel, a Lojinha, a Estufa, a Varanda e o Café em volta da praça.

Como o `assets/cenas/mapa.svg` está organizado:
- **Chão e grama** primeiro; depois as **ruas** (`#ruas-mapa`: bordas, miolo e textura), a **praça** (`#praca-mapa`, com piso de pedras) e os **detalhes das ruas** (`#ruas-detalhes`: grama nas beiradas, pedrinhas e marcas de uso), para as ruas não parecerem riscos retos.
- Depois, a **paisagem solta** (moitas, flores, paisagem de cada bioma).
- Por fim, **um grupo por lugar**: `<g data-mapa-lugar="…" transform="translate(x y)">`. O translate leva o desenho inteiro do lugar para a posição dele. Para mudar um lugar de lugar, muda-se esse translate e, junto, as posições que ficam por cima do mapa: a placa (`style` do `.pin` no `index.html`), a área em `js/dados/areas-dos-lugares.js` (quando é `area`), as espécies em `js/dados/posicoes-do-mapa.js` e, no Poleiro, `css/lugares/poleiro-no-mapa.css`.
- Grupos de paisagem que ficaram divididos entre lugares usam **classe** em vez de id (por exemplo, `class="detalhes-mapa"`), e o CSS dos biomas usa a classe.

## Detalhes das construções do mapa

Os detalhes ficam no próprio `assets/cenas/mapa.svg`:
- **Casinha e Horta:** nos grupos `#detalhes-casinha` e `#detalhes-horta`, em coordenadas do mapa.
- **Estufa, Lojinha e Pomar:** dentro do grupo de cada desenho, em coordenadas locais, para acompanhar a escala.

O `css/temas/detalhes-do-mapa.css` cuida de três coisas:
1. **Cores do bioma:** troca o atributo `fill` dentro de `#horta-mapa`, `#horta-ramas` e `#pomar-mapa`, do mesmo jeito que em `paisagem-por-bioma.css`.
2. **Noite:** acende `.janela-noite` e `.estufa-brilho`. O mapa inteiro escurece à noite com `filter: brightness()`, por isso a cor da janela acesa já é um amarelo forte.
3. **Movimento:** anima `.fumaca` e `.folha-balanca` com `@keyframes`, e os dois param com `prefers-reduced-motion`.

## Feriados e fases da lua no calendário (#43)

O calendário do Mural (a lista por período, em `js/lugares/agenda.js`, e a grade do mês da Agenda do Sítio, em `js/lugares/agenda-do-mes.js`) calcula sozinho, sem serviço externo, duas coisas (`js/lugares/datas-do-calendario.js`):
- **Feriados:** as datas fixas seguem o calendário oficial do governo federal (Portaria MGI nº 11.460/2025, para 2026). As datas móveis dependem da **Páscoa**, que tem uma conta conhecida (o algoritmo de Meeus/Jones/Butcher): o Carnaval é 47 e 48 dias antes, a Paixão de Cristo é 2 dias antes e o Corpus Christi, 60 dias depois. As "emendas" que o governo decide a cada ano não entram.
- **Fases da lua:** o método de Jean Meeus ("Astronomical Algorithms", cap. 49) dá o instante de cada lua nova, quarto crescente, cheia e quarto minguante com erro de poucos minutos. O dia mostrado é o de Brasília (UTC−3). O teste `testes/calendario.test.mjs` compara dezembro de 2026 com o calendário do Inmet.

Cada marca vem escrita (por exemplo, "Lua · Lua cheia (22h29, horário de Brasília)"), e não só como ícone ou cor. Na visão anual, as fases da lua ficam de fora, para a lista não ficar longa demais.

## Paleta de cores

As cores da interface ficam em `css/base/paleta.css`, como **variáveis do CSS** (nomes como `--cor-papel`, que guardam uma cor e são usados com `var(--cor-papel)`). São cinco famílias com nomes do sítio:

| Família | Para quê | Exemplos |
| --- | --- | --- |
| Papel | fundos de cartões, menus, campos e da página | `--cor-papel`, `--cor-papel-palha`, `--cor-papel-campo` |
| Terra | a tinta do texto e a moldura do mapa | `--cor-terra-tinta`, `--cor-terra` |
| Folha | links, destaques e textos miúdos | `--cor-folha`, `--cor-folha-musgo` |
| Água | o azul do Quintal e do Banho de Mangueira | `--cor-agua`, `--cor-agua-funda` |
| Madeira | os botões | `--cor-madeira`, `--cor-madeira-veio` |

Cada variável tem um valor de dia (em `:root`) e um de noite (em `:root[data-mode='night']`). Uma regra que usa `var(--cor-papel)` troca de cor sozinha quando o modo muda, sem precisar de uma regra noturna só para ela. Por isso algumas regras noturnas foram tiradas.

Ficam fora da paleta, de propósito: as cores das ilustrações (paisagens, bichos, construções do mapa), que fazem parte do desenho e vão mudar com a arte do ilustrador, e as cores de cada canto (`cores-dos-cantos.css`), que já têm sistema próprio. O `testes/test_css.py` confere que toda cor da paleta tem as duas versões.

**Aviso de cor fora da paleta (#266).** O `scripts/verificar_cores.py`, chamado pelo `verificar_site.py`, separa os arquivos de CSS em dois grupos. Os de ilustração dizem isso no cabeçalho, com a linha `Cores: ilustração`, e podem ter cor própria. Nos outros, as cores escritas à mão que já existiam ficam guardadas em `scripts/cores_conhecidas.json`, como uma **lista de dívida conhecida** (o que ainda falta levar para a paleta). Uma cor nova que não está na lista faz a verificação falhar e diz como resolver: usar uma variável da paleta, criar uma nova ou marcar o arquivo como ilustração. A lista só é atualizada (`python scripts/verificar_cores.py --atualizar`) com o aval da Gabriela.

## O que vai para a web

O repositório guarda o site e também os bastidores: scripts, testes, backlog, documentos `.md` e o guia de estilo (`bastidores/`). Para só o site ir para a web, o `scripts/montar_publicacao.py` copia uma lista fixa para a pasta `publico/`:

- `index.html`, `404.html`, `robots.txt`, `favicon.ico` e `_headers`;
- as pastas `css/`, `js/`, `assets/` e `biblioteca-da-matilde/`.

Na cópia do `index.html`, os lugares futuros perdem o texto de dentro (ver "Status dos lugares", abaixo), e cada lugar sai para uma página própria (ver "Páginas próprias dos lugares"). Depois de copiar, ele confere se cada arquivo que uma página, um CSS ou o `js/cenas.js` pede está dentro de `publico/`. Se faltar algo, ele falha e a publicação não acontece.

Na Cloudflare Pages, o projeto se chama `sitio-tapiti` (endereço `sitio-tapiti.pages.dev`), a branch de produção é `main`, o comando de build é `python3 scripts/montar_publicacao.py` e a pasta de saída é `publico`. O nome do projeto vira o endereço e não pode ser trocado depois. Crie o projeto como **Pages** (Connect to Git), não como Worker: um Worker sem configuração publica a pasta inteira do repositório, com os bastidores. Sem o comando de build e a pasta de saída `publico`, o Pages faz o mesmo. Para publicar um arquivo ou pasta novos na raiz, acrescente o nome nas listas `ARQUIVOS` ou `PASTAS` do script. A pasta `publico/` não entra no Git.

## Páginas próprias dos lugares

No repositório, todos os lugares ficam no `index.html`, e o endereço de cada um é uma âncora (`#estufa`). É prático para editar, mas quem recebe um link abriria o site inteiro, e os buscadores enxergariam uma página só. Por isso, na hora de publicar, o `scripts/paginas_dos_lugares.py` recorta cada lugar e monta uma página para ele (#244). A página inicial fica com o mapa e os resultados da busca.

| No repositório | No site publicado |
|---|---|
| `#casinha`, `#biblioteca`, `#guia`… | `/casinha/`, `/biblioteca/`, `/guia/`… |
| `#sobre`, `#orquidario`, `#caderno-de-achados` (lugares de dentro com página própria) | `/casinha/sobre/`, `/estufa/orquidario/`, `/biblioteca/caderno-de-achados/` |
| `#escritorio`, `#borboletario`, `#apoie`… (trechos de um lugar) | `/casinha/#escritorio`, `/estufa/#borboletario`, `/lojinha/#apoie`… |
| `#meu-quintal` | `/meu-quintal/`, a página feita à mão (`JA_TEM_PAGINA`) |

- **O que cada página tem:** o mesmo cabeçalho, menu, rodapé e janela de ficha do `index.html`, só com aquele lugar no meio, e título e descrição próprios. No lugar do `js/main.js`, ela carrega o `js/lugar.js`, que não traz o mapa. Um lugar "em breve" leva `noindex`, para os buscadores esperarem ele abrir.
- **Cada página baixa só o que usa.** A lista de `js/lugares/partes.js` diz em que elemento cada módulo age. O `import()` busca o módulo só se o elemento está na página.
- **Os endereços antigos continuam valendo.** O script deixa em cada página um bloco de dados (`<script type="application/json" id="paginas-do-sitio">`, que o navegador guarda sem executar) com o endereço novo de cada `id`. Quem abre `/#estufa` é levado a `/estufa/` pelo `js/enderecos.js`.
- **Os links se acertam sozinhos.** Escreva sempre `href="#estufa"` no `index.html` e nos desenhos. O script troca pelo endereço novo e guarda o `id` em `data-ancora`, para o mapa e o menu reconhecerem o lugar. No JavaScript, use `lugarDoLink(link)` para saber de que lugar é um link e `enderecoDoLugar(id)` para criar um.
- **A busca acha tudo.** O texto de todos os lugares vai para o `busca.json`, baixado só na primeira busca. Nas páginas dos lugares, a busca manda a palavra para a inicial (`/?busca=palavra`).
- **As aves do Poleiro viajam.** O texto delas fica nos cartões do Poleiro. A página inicial, o Guia e o Caderno levam uma cópia escondida, num `<template>`, porque também abrem essas fichas.
- **No computador, com o Live Server,** nada muda: os lugares continuam em `#estufa`. Para ver as páginas próprias, monte a pasta `publico/` (veja o README).

**Lugar novo:** acrescente uma linha em `_LUGARES`, no `scripts/paginas_dos_lugares.py` (o `id`, o endereço e uma frase de descrição). O teste avisa se faltar. O teste de acessibilidade e o dos cabeçalhos pegam a página nova sozinhos.

## Versão dev e status de revisão

O site tem duas versões montadas do mesmo código:

- **Publicada:** a da branch `main`, que vai para `sitio-tapiti.pages.dev`.
- **Dev:** a do computador (Live Server) e a das prévias da Cloudflare. Cada branch que não é a `main` ganha um endereço próprio, `<branch>.sitio-tapiti.pages.dev`. Quem tem o link consegue ver, mas a prévia pede aos buscadores que não guardem nada (`robots.txt` fechado e cabeçalho `X-Robots-Tag: noindex`).

Na versão dev, cada conteúdo mostra no topo uma **faixa de revisão**: "Não visto", "Em revisão" ou "Revisado em 18/12/2026", o nome da nota e o caminho dela no cofre, com um botão para copiar. Valem os lugares do `index.html` (inclusive os internos e os que não estão no mapa), as fichas de espécies, os três biomas (no Guia, conforme o bioma escolhido) e as páginas da Biblioteca da Matilde (livros e fichas dos manifestos). O Vocabulário digital fica de fora.

Como funciona:

1. No Obsidian, cada nota tem as propriedades `revisao` (`não visto`, `em revisão` ou `revisado`) e `revisado_em` (a data). Quem marca é a Gabriela.
2. O `scripts/gerar_revisao.py` lê essas propriedades e grava `dev/revisao.json`: só o nome, o caminho da nota, o status e a data. Nenhum texto sai do Obsidian.
3. O `js/dev/revisao.js` lê esse arquivo e coloca as faixas. As páginas carregam o módulo com uma tag marcada com `data-so-dev`.
4. O `scripts/montar_publicacao.py` sabe a branch pela variável `CF_PAGES_BRANCH`, que a Cloudflare Pages define (num Worker, seria `WORKERS_CI_BRANCH`; o script entende as duas). Na `main`, ele tira das páginas as tags com `data-so-dev` e deixa de fora `js/dev/`, `css/dev/` e `dev/`. Nas outras branches, monta a versão dev. No computador, sem a variável, monta a publicada; `--dev` monta a dev.

Para revisar no computador, deixe rodando num terminal:

```
python scripts/gerar_revisao.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --vigiar
```

A cada nota salva no Obsidian, o arquivo é regravado, e o Live Server recarrega a página. Para a prévia da Cloudflare mostrar o status novo, o `dev/revisao.json` precisa ir num commit da branch.

**Por que o caminho, e não um link.** A primeira versão tinha um link `obsidian://`, que abre a nota direto no Obsidian, mas ele não funciona em todo navegador (por exemplo, no do VS Code). O caminho com o botão copiar (API `navigator.clipboard`) funciona em qualquer um: no Obsidian, a busca de arquivos (Ctrl+O) acha a nota pelo nome.

## Status dos lugares

Cada lugar e projeto do Sítio está numa de três situações:

| Situação | No HTML | Como aparece |
| --- | --- | --- |
| No ar | sem `data-status` | Normal, sem selo. |
| Em andamento | `data-status="andamento"` | Conteúdo completo e o selo `<span class="selo" data-selo="andamento">em andamento</span>` no título. |
| Futuro | `data-status="futuro"` | Selo "em breve" no título, placa tracejada e desenho acinzentado no mapa. Na versão publicada, só o título e o resumo. |

O atributo `data-status` vai no lugar (`<section>`, sublugar ou cartão), na placa do mapa (`.pin`) e no link do menu. O visual fica no `css/componentes/status.css`.

**Desenho com menos cor.** No `assets/cenas/mapa.svg`, cada parte do desenho de um lugar (a construção, as árvores do Pomar, a caixa de correio) tem o atributo `data-lugar` com o id dele. O `js/mapa/lugares-futuros.js` procura as placas com `data-status="futuro"` e põe a classe `apagado` nas partes do desenho daquele lugar. O CSS aplica um filtro SVG (`feColorMatrix`, que mexe na saturação das cores), definido no próprio mapa, e um pouco de transparência, mas só quando o `<html>` tem `data-veu="tirado"`. Por padrão o Sítio aparece todo colorido. O botão do olho (👁️, "Ver o Sítio de verdade"), no cabeçalho, liga e desliga esse atributo (`aria-pressed` diz se o véu está tirado) e guarda a escolha no navegador (`localStorage`, chave `sitio-veu`). Só o desenho do lugar muda; o chão em volta continua igual. Desenho novo de um lugar ganha `data-lugar` também.

**Desenhos leves: um `<path>` por cor (#88).** Pixel art em SVG costuma ser um `<rect>` por bloco, e a página chegou a ter 20 mil elementos, o que pesa no celular. Hoje, cada desenho junta os blocos da mesma cor num `<path>` só (um caminho com vários quadradinhos, `M x y h… v… h… z`):
- Nos desenhos feitos no navegador, `desenharPlanta()` já monta um path por cor, e `juntarBlocos()` faz o mesmo com as árvores e fileiras do Pomar, da Horta e do Canteiro (js/especies/desenho-pomar-horta.js).
- Nas cenas (`assets/cenas/*.svg`), o repositório continua com os `<rect>`, fáceis de editar à mão, e só a versão publicada é juntada, pelo `scripts/juntar_blocos_svg.py`, chamado pelo `montar_publicacao.py`.
- Quando blocos se sobrepõem, a ordem de desenho importa: um bloco só entra num path anterior da mesma cor se nada desenhado entre os dois encostar nele. `<rect>` com id, transform ou outros atributos especiais ficam como estão, e o primeiro `<rect>` do mapa também (o CSS pinta esse com a cor do chão).
- O teste `testes/navegador/test_publicacao_leve.py` fotografa o mapa publicado e o do repositório nos três biomas e confere que são iguais.
- **Meta de desempenho (#103).** O `testes/navegador/test_meta_de_desempenho.py` abre a página inicial da versão publicada e soma o tamanho de cada arquivo baixado, com a API `performance.getEntriesByType` do navegador, que lista tudo o que a página carregou. Falha se passar de 1 MB (sem compressão) ou se o mapa passar de 2.000 elementos, e diz quais são os maiores arquivos. Também confere que o jogo não foi baixado antes da hora.

**Rascunho no repositório, resumo na web.** O texto de dentro de um lugar futuro é rascunho: ajuda a planejar, mas não vai ao ar. O `scripts/limpar_futuros.py`, chamado pelo `montar_publicacao.py`, mantém só a trilha, as âncoras antigas, o título com o selo, o que tem `data-resumo` e os sublugares futuros (limpos do mesmo jeito). Cada id que estava no texto retirado vira uma âncora vazia, para nenhum link quebrar. Todo lugar futuro precisa de um título com selo e de uma linha com `data-resumo`; a montagem falha se faltar.

**Quando um lugar abrir:** tire o `data-status` do lugar, da placa e do link do menu, e tire o selo do título. O desenho volta a ter cor sozinho. Atualize também a propriedade `abertura` da nota no Obsidian: `sim`, `em andamento`, `em breve` ou, para o que saiu do site, `fora do site`.

## Cabeçalhos de segurança e cache

O arquivo `_headers`, na raiz, diz à Cloudflare Pages que cabeçalhos mandar junto com cada página. Ele vai para a web pela pasta de publicação.

- **CSP (política de segurança de conteúdo):** uma lista que diz ao navegador de onde o site pode carregar cada coisa.
  - Scripts: só os arquivos do próprio site e os scripts escritos dentro do HTML cuja impressão digital (hash `sha256`) estiver na lista. O `scripts/montar_publicacao.py` calcula essas impressões a cada publicação e troca `{SCRIPTS_DA_PAGINA}` por elas. Assim, mudar o script de tema não quebra o site.
  - Estilos: do site e escritos no HTML (`'unsafe-inline'`), porque algumas tags usam `style="…"`.
  - Imagens, fontes e dados: só do próprio site.
  - Áudio: do site e do xeno-canto, de onde vem a gravação da harpia no Poleiro.
  - O site não pode ser aberto dentro de outro site (`frame-ancestors 'none'`).
- **Outros cabeçalhos:** `X-Content-Type-Options: nosniff` (o navegador não "adivinha" o tipo dos arquivos), `Referrer-Policy` (outros sites só sabem que a visita veio do Sítio, não de qual página) e `Permissions-Policy` (o site não pede câmera, microfone nem localização).
- **Cache:** fontes, ícones e o `favicon.ico` ficam guardados no navegador por 30 dias. O resto a Cloudflare revalida a cada visita, e ela comprime os arquivos de texto sozinha.
- **Recurso de fora do site:** um vídeo, uma imagem ou um áudio de outro endereço só carrega se o endereço for acrescentado à CSP no `_headers`. O teste `testes/navegador/test_cabecalhos.py` abre as páginas com a CSP ligada e falha se o navegador bloquear alguma coisa.

## Página 404 e robots.txt

- **`404.html`:** quando alguém abre um endereço que não existe, a hospedagem mostra esta página, com links para o mapa e para o guia dos lugares. Ela pode aparecer em qualquer endereço (`/textos/velho`, `/a/b/c`), então os caminhos dela começam na raiz do site (`/css/main.css`, `/#guia`). Um caminho relativo, como `css/main.css`, seria procurado na pasta errada. A página tem `noindex`, para os buscadores não guardarem o erro.
- **`robots.txt`:** diz aos robôs da internet o que podem ler. Os buscadores leem tudo o que é publicado. Os robôs que coletam sites para treinar inteligência artificial (GPTBot, ClaudeBot, Google-Extended e outros listados no arquivo) não leem nada. O `robots.txt` é um pedido, não uma tranca: os robôs sérios respeitam, mas nada impede um robô de ignorar. Para incluir um robô novo, acrescente uma linha `User-agent:` no primeiro grupo. O endereço do mapa do site (`Sitemap:`) entra quando o domínio estiver definido (#17).
- **Conferência:** o `verificar_site.py` falha se faltar algum dos dois, se um link da 404 levar a um arquivo ou âncora que não existe, ou se ela usar um caminho relativo.

## Guia de estilo interno

`bastidores/guia-de-estilo.html` mostra as peças do Sítio de dia e de noite, lado a lado: paleta, cores dos cantos, letras, botões, placas do mapa, cartão de lugar e ficha de espécie. Serve para a Gabriela, para o Codex e para o artista das ilustrações conferirem o padrão.

- **Fora da web:** nenhum link do site leva até ela, e ela nem é publicada (o `scripts/montar_publicacao.py` deixa `bastidores/` de fora). Abre só no computador, pelo Live Server. Ela também tem `noindex`, por garantia.
- **Peças de verdade:** a página carrega o mesmo `css/main.css` do site. Uma mudança no CSS aparece no guia na hora.
- **Dois modos lado a lado:** a página principal tem duas janelas (`<iframe>`, uma página dentro da outra). Cada uma abre o próprio guia com `?modo=day` ou `?modo=night`. O script de tema do `<head>` lê esse `?modo=`, mostra só as peças e esconde o cabeçalho.
- **Paleta sempre em dia:** as amostras não são escritas à mão. O `js/paginas/guia-de-estilo.js` lê as variáveis `--cor-…` direto das folhas de estilo, então uma cor nova na paleta aparece sozinha no guia.
- **Peça nova:** ao criar uma peça que se repete no site, acrescente um exemplo dela no guia.

## Botões de madeira e a força das regras

`css/componentes/botoes.css` dá o mesmo visual a todos os botões, aos seletores (`select`), aos links `.btn` e ao `.back-link`. As cores vêm da família madeira da paleta (`--cor-madeira…`), que já troca no modo Noturno. O arquivo vem quase no fim do `main.css`, e o `livro.css` também o importa.

Quando duas regras do CSS pegam o mesmo elemento, vale a mais **específica** (um id pesa mais que uma classe, que pesa mais que uma tag) e, se empatarem, a que vem depois. Antes, várias regras antigas pintavam botões com seletores fortes, e o `botoes.css` usava um truque (`:not(#_)`, que dá a força de um id sem pegar nenhum elemento a mais) para ganhar delas. Essas regras antigas foram tiradas, e o truque saiu junto. Agora, para mudar a cara de um botão, basta mudar o `botoes.css`.

Ficam de fora os marcadores transparentes do mapa (`.especie-marca`) e os botões dos cogumelos da toca, que parecem links de propósito. À noite, os links `.btn` (como as portas da Estufa) usam o verde dos painéis.

## Preferências da pessoa: menos movimento e impressão

O site não usa `!important` (o teste `testes/test_css.py` confere). Os dois lugares que usavam agora resolvem de outro jeito:

- **Menos movimento:** nas cenas da Casinha, da Estufa e da toca, as animações ficam dentro de `@media (prefers-reduced-motion: no-preference)`. Ou seja, elas só existem para quem *não* pediu menos movimento ao sistema; quem pediu vê a cena parada desde o começo, sem nenhuma regra precisar desligar as animações à força.
- **Impressão:** as regras de impressão ficam em `css/base/impressao.css`, o último arquivo do `main.css`, e repetem os seletores fortes das regras de tela (o menu aberto, o "Voltar ao mapa" dentro de um cartão). Vindo por último, ganham delas.

Os testes de navegador "reduzir movimento para as cenas" e "impressão esconde a navegação" conferem as duas coisas.

## Testes automáticos

Os testes ficam na pasta `testes/` e rodam no workflow `testes.yml`. O teste de percurso (`testes/navegador/test_percurso.py`) abre todos os lugares em 18 combinações de tela, bioma e modo e, desde a #265, também num celular de 390 × 844 com toque (`is_mobile` e `has_touch` do Playwright, que fazem o navegador se comportar como um celular). Nesse caso, o teste usa o dedo (`tap`) para abrir o menu, uma categoria e um lugar, os atalhos da barra de baixo e o desenho da Casinha no mapa.

**Cobertura dos testes (#264).** `scripts/medir_cobertura.py` roda os testes do navegador pedindo ao Chromium a cobertura precisa (*precise coverage*), pelo protocolo de depuração (CDP). Para cada arquivo de `js/`, o Chromium diz quais trechos rodaram pelo menos uma vez. O script junta os testes e conta os caracteres que rodaram. Os arquivos de `js/dados/` aparecem na tabela, mas ficam fora do total, porque são só listas e "rodam" inteiros assim que o site abre. A medição só liga quando a variável `COBERTURA` aponta para um arquivo, então os testes normais não mudam. Em 25/12/2026, o total era de 94,5%. A meta, combinada com a Gabriela, é 90%: o job `navegador` do `testes.yml` roda `python scripts/medir_cobertura.py --meta 90`, que roda os mesmos testes e ainda falha se a cobertura cair abaixo disso.

- **Jogo (`testes/jogo.test.mjs`):** confere que cada espécie do Banho de Mangueira existe no mapa do mesmo bioma, com o mesmo nome.
- **Dados (`testes/dados.test.mjs`):** usa o executor de testes que já vem com o Node (`node:test` e `node:assert`), sem instalar nada. Cada `test('…', () => { … })` é uma conferência com nome em português. Dentro dela, `assert` para tudo se algo estiver errado e mostra a mensagem. O teste importa os mesmos módulos de `js/dados/` que o site usa, então confere exatamente o que vai para a tela.
  - Rode com `node --test "testes/*.test.mjs"`.
  - **Por que as posições saíram do `especies.js`:** a posição de cada planta no mapa vale pela ordem da espécie no bioma. Por isso `posicoesNoMapa` e `tiposForaDoMapa` ficam em `js/dados/posicoes-do-mapa.js`, onde o teste também consegue lê-las. O teste confere que os três biomas mantêm os tipos na mesma ordem e que nenhuma planta clicável fica a menos de 30 unidades de outra (unidades do mapa de 900 × 650).
- **Scripts em Python (`testes/test_*.py`):** usam o `unittest`, da biblioteca padrão. Cada teste monta um cofre de mentira numa pasta temporária (`tempfile`), então o cofre de verdade nunca é tocado.
  - Para o `sincronizar_backlog.py`, o GitHub é trocado por um **dublê** (`GitHubFalso`): uma classe com os mesmos métodos, que guarda as issues na memória e anota cada mudança pedida. É o que permite testar, sem internet, o que acontece quando só a nota mudou, só a issue mudou ou os dois mudaram.
  - Rode com `python -m unittest discover -s testes -v`.
- **Comportamento no navegador (`testes/navegador/`):** o Playwright abre o site no Chromium sem janela e faz o que uma pessoa faria: escolhe opções, aperta Enter e Esc, clica. Depois confere o resultado (o `data-biome` do `<html>`, o `aria-expanded` do menu, o texto do placar).
  - Cada teste começa num contexto novo do navegador, como uma janela anônima, sem nada guardado no `localStorage`.
  - O teste também falha se aparecer qualquer erro de JavaScript.
  - Fica numa pasta à parte porque precisa do navegador instalado. Rode com `python -m unittest discover -s testes/navegador -v`.
- **Percurso completo (`testes/navegador/test_percurso.py`):** visita todos os lugares e lugares de dentro em 18 combinações (360, 768 e 1280 px × três biomas × Diurno e Noturno). Em cada uma, confere que o lugar aparece, que a página não fica mais larga que a tela, que não há erro no console nem de JavaScript, e que o foco aparece nos primeiros itens do Tab (no próprio elemento ou na moldura em volta dele). Os lugares saem do `index.html` (cards e subplaces), então um lugar novo entra no teste sozinho. Leva cerca de um minuto e meio.
- **Rodadas mais rápidas nos pull requests:** os workflows que rodam em pull request têm um bloco `concurrency` (concorrência): quando chega um commit novo no mesmo pull request, a rodada antiga é cancelada, porque o resultado dela já não vale. No `main`, nada é cancelado. Os workflows que usam o navegador guardam o Chromium do Playwright com `actions/cache` (um armário do GitHub que guarda arquivos entre rodadas), pela versão do Playwright: quando ele já está guardado, só são instaladas as bibliotecas do sistema, e o download de uns 150 MB não se repete. Isso não evita que os checks rodem de novo depois de resolver um conflito, porque aí o código que vai para o `main` mudou e precisa ser testado.
- **Comparação de prints (`scripts/comparar_prints.py`):** no workflow `prints.yml`, o `main` é baixado numa pasta à parte (`base/`) e os prints dele são tirados na mesma máquina que os do pull request. Isso evita diferenças de fonte e de sistema entre as duas rodadas.
  - O script compara as duas pastas pixel a pixel com o Pillow. Diferenças pequenas de cor (até 16 em 255) e mudanças em menos de 0,1% da imagem não contam.
  - Para cada print que mudou, ele monta um quadro com antes, depois e as diferenças em magenta.
  - O script nunca falha: mudar o visual costuma ser o objetivo do pull request. Ele só avisa, para alguém conferir. Não há imagens de referência guardadas no repositório, porque o `main` é sempre a referência.

## Documentação em dia

O `scripts/verificar_documentacao.py` confere três coisas:
1. Cada arquivo de `css/` e `js/` está citado no "Mapa dos arquivos", acima.
2. Cada arquivo de `css/`, `js/`, `scripts/` e `testes/` começa com um comentário de cabeçalho.
3. A versão mais nova do `CHANGELOG.md` (uma linha `## 0.2.0 · 2026-12-21`) tem uma linha no histórico do `MATURIDADE.md`. Assim, lançar uma versão inclui reavaliar a maturidade. Versões anteriores à primeira avaliação (05/12/2026) não contam.
4. O `README.md` está em dia: cita cada lugar do site (`#id` das seções com `data-area`), cada script, cada workflow e cada documento `.md` da raiz. Os números que ele dá (arquivos importados pelo `main.css`, situações do teste de acessibilidade) batem com o código.
5. Com `--base origin/main`, compara a branch com o `main` e avisa se o site mudou (`index.html`, `css/`, `js/` ou `assets/`) e a branch não criou um arquivo em `mudancas/`.

**Mudanças em arquivos separados.** Antes, todo pull request acrescentava uma linha no topo do `CHANGELOG.md`, e dois pull requests abertos ao mesmo tempo entravam em conflito no mesmo trecho. Agora cada um cria o seu arquivo em `mudancas/`, e `scripts/juntar_mudancas.py` junta tudo no CHANGELOG quando uma versão é lançada.

As quatro primeiras fazem a verificação falhar. A quinta é só um aviso, porque mudança interna (testes, documentação) não precisa ser registrada. O `verificar_site.py` roda as quatro primeiras, e o workflow `verificar-site.yml` roda as cinco nos pull requests. Para comparar com o `main`, esse workflow baixa o histórico inteiro (`fetch-depth: 0`).

## O jogo em módulos e o objeto `estado`

O Banho de Mangueira era um arquivo só, com 1.491 linhas. Hoje são sete módulos em `js/jogo/` (veja o "Mapa dos arquivos"). Em 24/12/2026 (#267), o painel de descobertas, os avisos e a descrição em texto saíram para `descobertas.js`, porque o arquivo principal tinha voltado a passar de 600 linhas.

**Limite de tamanho.** Nenhum arquivo de JavaScript passa de 600 linhas, fora os dados de `js/dados/`. O `scripts/verificar_site.py` confere isso sozinho e falha quando um arquivo passa: é o sinal para dividir em módulos.

As partes do desenho precisam ler e mudar os mesmos valores que os controles: o tamanho do canvas, a mira, se a torneira está aberta, quem já floriu. Por isso esses valores ficam num objeto só, `estado`, criado em `banho-de-mangueira.js` e entregue a `criarCenario()`, a `criarQuintal()` e a `criarDescobertas()`.

Um objeto passado para outra função continua sendo o mesmo objeto. Quando um módulo faz `estado.bloom = 1`, o outro vê o valor novo no quadro seguinte. Com variáveis soltas (`let bloom`), cada módulo teria a sua cópia.

As funções `criar…()` são **fábricas**: recebem o que precisam (o contexto do canvas, o `estado`, o pincel) e devolvem as funções de desenho já ligadas a eles.

## Meu Quintal (em andamento)

O Meu Quintal (#325) é o lugar dos hábitos, dos projetos e do descanso. Ele tem endereço próprio, `/meu-quintal/`, e fica no mapa entre a Casinha e a Cesta da Estação, com uma seção (`#meu-quintal`) que explica e abre a página. Enquanto estiver em andamento, ele pede aos buscadores para não aparecer (`noindex`).

São quatro páginas feitas à mão (#352):

| Endereço | O que tem |
|---|---|
| `/meu-quintal/` | **Hoje:** os canteiros e o Tempo de Cultivo |
| `/meu-quintal/colheitas/` | **Colheitas:** metas, pomar, cactos e Projeto do ano |
| `/meu-quintal/cesta/` | **Cesta:** os resultados de cada estação |
| `/meu-quintal/ajustes/` | **Ajustes:** cópia de segurança, planilha do Google e apagar tudo |

- **A moldura se repete.** O menu e os avisos são iguais nos quatro arquivos, entre os comentários `MOLDURA` e `FIM DA MOLDURA`. Quem muda um precisa mudar os outros: o `testes/test_paginas_do_quintal.py` avisa se algum ficar diferente. No celular, o menu fica embaixo da tela.
- **O tempo e a planilha seguem a pessoa.** `sessao.js` e `conversa.js` funcionam em todas as páginas: a sessão termina na hora certa, e a mudança que não deu tempo de mandar vai pela página seguinte. Trocar de página antes de um minuto não sincroniza de novo.
- **Uma tela antiga não apaga o que é novo.** Com quatro páginas e o botão Voltar, uma tela pode ficar com dados velhos na memória. Por isso `mudar()` lê de novo o que está guardado antes de gravar.

- **Um dado, várias telas.** Tudo mora num objeto só, em `js/meu-quintal/dados.js`. Quem quer mudar algo chama `mudar(função)`: os dados são gravados, e o aviso `quintal-mudou` faz cada parte se redesenhar. O foco do teclado volta para o mesmo botão.
- **O tempo decide a planta** (#357). Quem planta diz quanto tempo leva cada vez, e isso vira o `porte` do canteiro: `pequena` (ervas e cactos), `media` (flores e horta) ou `grande` (árvores e arbustos). O porte escolhe a lista de plantas (`GRUPOS`, em `plantas.js`) e quantos dias feitos ela leva até dar fruto: 15, 30 ou 60 (`PORTES`, em `contas.js`). Canteiro sem porte, de antes disso, vale como `media`.
- **Feito e rega são a mesma coisa.** Na tela e na planilha, a pessoa marca o dia como feito. No código e nos dados guardados, a lista se chama `regas`, e o nome ficou para as cópias antigas continuarem valendo.
- **Contas separadas das telas.** `contas.js` só recebe dados e devolve resultados. Por isso as regras (pousio, mês cumprido, bloco de 2 horas) têm testes que rodam sem navegador.
- **O cronômetro não conta segundos.** Ele guarda a hora do começo e calcula quanto passou. Dá para fechar a aba ou ir brincar no Quintal da Matilde, e a conta continua certa.
- **Privacidade.** O quintal fica no `localStorage` (chave `sitio-meu-quintal`) e só sai do aparelho se a pessoa ligar a própria planilha. A cópia de segurança é um arquivo JSON, conferido inteiro antes de entrar no lugar do que já existe.
- **A planilha da pessoa.** Não há servidor do Sítio no meio. A pessoa cola o `assets/modelos/meu-quintal-planilha.gs` no Apps Script (o lugar onde uma planilha do Google guarda programas) e implanta como App da Web, que é um endereço que responde a pedidos. O navegador fala direto com esse endereço, e por isso a CSP libera `script.google.com` e `script.googleusercontent.com`, para onde o Google desvia a resposta. O endereço funciona como senha: fica só no `localStorage` (chave `sitio-meu-quintal-planilha`) e não entra na cópia de segurança.
- **Sincronia de três pontas.** O site guarda como as marcas estavam na última vez em que os dois lados ficaram iguais (a "base"). O lado que está diferente da base é o que mudou, e é ele que vale. Sem a base, não daria para saber se uma marca que falta foi apagada de um lado ou ainda não chegou do outro. Dias que ainda não chegaram e meses que a planilha não tem ficam de fora.
- **A planilha monta o quintal** (#364). Os nomes da aba Comece aqui viram canteiros, e os projetos com horas planejadas viram metas. As plantas são sorteadas (`sorteada`), até a pessoa escolher. O número da linha identifica cada item: se o nome muda e a linha é a mesma, foi uma troca de nome, e o outro lado acompanha. Colunas soltas, de uma planilha própria, só entram se a pessoa quiser.
- **A versão do código da planilha.** O código fica colado na planilha de cada pessoa e não se atualiza sozinho. Por isso ele manda a `VERSAO` em cada resposta, e o site avisa quando é anterior à que espera (`VERSAO_DO_CODIGO`, em `conversa.js`). Mudou o que o código responde? Aumente os dois números e mantenha o site funcionando com o anterior.
- **A planilha modelo** (`assets/modelos/meu-quintal.xlsx`) é um arquivo pronto, que se edita no Google Planilhas, no Excel ou no LibreOffice. Os nomes ficam só na aba Comece aqui, e as outras abas puxam de lá por fórmula. O código procura "Data" na primeira coluna do cabeçalho de cada mês, "Observação" no fim dos nomes, e as abas "Comece aqui", "Projetos" e "Sessões" (que se chamava "Estudo", nome que o código ainda aceita). O `testes/test_planilha_modelo.py` avisa se algum desses sumir.
- **O que ainda falta:** as visitas dos bichos e o aplicativo de celular (#334).

## O modelo do Sítio

O modelo que a Oficina oferece fica na branch `modelo`, que tem um histórico próprio: ela começa do zero e nunca é juntada ao `main`. Assim, quem baixa não leva a Matilde, os textos pessoais nem os commits antigos. O botão da Oficina baixa o `.zip` que o GitHub monta dessa branch, sempre na versão mais nova.

O que é de cada pessoa fica em `js/dados/meu-sitio.js` (nome, e-mail, personagem e datas), e o `js/meu-sitio.js` leva essas escolhas para a página. Quando algo do mapa, do jogo ou das fichas melhorar no `main`, a mudança precisa ser levada à branch `modelo` num pull request próprio. Se um dia o modelo ganhar um repositório só dele (#140), os links da Oficina mudam junto.

## Licenças

O código está sob a licença MIT (`LICENSE`) e o conteúdo sob CC BY-NC-SA 4.0 (`LICENCA-DO-CONTEUDO.md`), decisão de 30/12/2026 (#171). Na prática, para quem mexe no código: arquivo novo de código entra na licença MIT sem precisar de aviso próprio; texto, ficha ou desenho novo entra na CC BY-NC-SA. A exceção é a Matilde: o nome, as histórias, os desenhos (também dentro de SVG e JavaScript), a Toca e a Biblioteca dela têm todos os direitos reservados e não vão para o modelo do Sítio (#140). Coisa de outra pessoa (fonte, gravação, imagem, obra citada) leva o crédito e a licença dela junto, e entra na lista do `LICENCA-DO-CONTEUDO.md`. O rodapé e o Sobre o Sítio mostram as licenças; as páginas da Biblioteca da Matilde ainda trazem o © antigo, que muda quando o `scripts/gerar_biblioteca.py` for rodado de novo com o Obsidian.
