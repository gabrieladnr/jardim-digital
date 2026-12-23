# Mudanças

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). As versões seguem [versionamento semântico](https://semver.org/lang/pt-BR/).

As mudanças ainda não lançadas ficam também em arquivos da pasta [`mudancas/`](mudancas/README.md), um por pull request, e entram aqui quando uma versão é lançada.

## Não lançado

## 0.2.0 · 2026-12-23

- Galinheiro: as galinhas comuns trocaram de nome. Da esquerda para a direita: Mary e Jane (brancas) e Pipeta (pintada de marrom). O galo também passou a se chamar Galão da Massa no rótulo do desenho.
- Mapa: a 2ª pista de animal e o cupinzeiro do Cerrado saíram da margem do lago, para o réptil e o anfíbio de lá aparecerem mais.
- Canteiro de Ervas: fileiras mais baixas e divisões de terra mais largas entre elas, para aparecerem também em telas menores.
- Maturidade revista em 23/12/2026: Testes e Design sobem para 4 (média 3,4), medidas refeitas e cada área ganha o caminho até a próxima nota, com issues novas (#264 a #268).
- Mapa: os moradores do lago e as plantas desenhadas da Mata Atlântica brilham no mouse sem caixa quadrada, como os outros desenhos.
- Modo Noturno: tudo o que abre ficha (plantas, bichos, lago, coruja e galinhas) escurece no mesmo nível, um pouco mais claro que o fundo.
- Canteiro de Ervas: faixas de terra escura entre as fileiras, como as divisões da Horta.
- Fichários com miniatura iguais em todo o Sítio (#242): o Apiário mostra as abelhas com desenho; o Jardim Seco ganha os cartões do canteiro do bioma; o Banco de Sementes, as sementes do bioma; o Orquidário, as treze orquídeas da prateleira (#208).
- Borboletário na Estufa (#205): uma seção com as borboletas dos três biomas, cada uma com a ficha.
- Moradores do Sítio: a lista do Guia agora tem só os bichos com nome próprio, e as outras espécies ficam no Caderno de achados. Ganharam nome o gato da Casinha (Molenga), o tamanduá-bandeira (Seu Tatá), o muriqui-do-sul (Sossego), o gavião-caboclo (Milton, por Milton Nascimento) e os bichos do lago: a irerê Gal; na Caatinga, Gonzagão, Cascudo e Pimentinha; no Cerrado, Bandida, Amarelo (pelo álbum do Emicida) e Cururuzito; na Mata Atlântica, Prata, Beto e Bigorna.
- Banho de Mangueira: saiu a fileira de botões "Brincadeiras" (o teclado já faz o mesmo, mirando com as setas); "Como brincar" virou "Como jogar" e fica logo acima das Descobertas.
- Galinheiro: o galo agora se chama Galão da Massa.
- Banho de Mangueira: quem chega pela mangueira do mapa ou pelo menu encontra os controles prontos, mas com a torneira fechada; a água só sai quando a pessoa abre.
- Lago do mapa com moradores: a Nhanã, uma jaçanã que fica em cima das folhas; a irerê, marreca nativa, no lugar do pato doméstico; e, em cada bioma, um réptil na margem de dia, um anfíbio à noite e um peixe escondido, que pula quando alguém clica na ondinha da água. Todos abrem ficha e entram no Caderno de achados e na lista de Moradores (#47, #217).
- Banho de Mangueira pelo teclado: as teclas aparecem escritas logo abaixo do jogo; ao chegar no desenho, o leitor de tela lê o que há no quintal e onde; ao mirar com as setas, avisa em que ponto a mira está (#100).
- O jogo Banho de Mangueira só é baixado quando o Quintal da Matilde aparece na tela. Quem não abre o Quintal deixa de baixar cerca de 65 KB de JavaScript (#90).
- Ficha da palma: a fonte da Embrapa tinha mudado de endereço e agora aponta para o livro completo do sistema de produção (#129).
- Sobre o Sítio: o texto de bastidores agora diz que o código fica num repositório público no GitHub. A documentação (README, AGENTS e MATURIDADE) também passou a tratar o repositório como público, com as regras do que pode entrar nele (#2).
- Botão das placas: o emoji 🪧, que aparecia como um quadradinho vazio no Windows e em outros sistemas, virou uma plaquinha de madeira em pixel art, nas cores do botão (que trocam à noite).
- Cabana Mística: o Esotericon saiu de "em breve" e ganhou link para o site (esotericon.com.br), com uma frase sobre o que há lá. Na Casinha, a lista de projetos de que participo também leva ao Esotericon (#22).
- Acessibilidade: o mapa volta a mostrar o contorno de foco quando recebe foco pelo teclado (o contorno fica na moldura em volta dele), e o botão "Toque na mangueira para começar" do Quintal quebra em duas linhas no celular, em vez de passar da tela. Achados pelo novo teste de percurso completo.
- Banho de Mangueira: a contagem de descobertas passa a ser "de 13", o número de itens do painel (antes dizia "de 14", e não dava para completar), e o texto do jogo diz que as descobertas ficam guardadas no navegador, separadas por bioma.
- Biblioteca aberta, com o Caderno de achados (#163, #218): um catálogo com a miniatura de todas as espécies do Sítio (bichos do mapa, aves do Poleiro, abelhas, borboletas, o gato, a tapiti, as aves do Galinheiro, orquídeas, cactos, árvores, Pomar, Horta, Canteiro, sementes, arbustos, flores, paisagem e cogumelos da toca), em abas por bioma e grupos por tipo, cada um com contador. O que você ainda não achou aparece como silhueta; o botão "Ver todas as espécies" mostra tudo. Fica no menu, dentro da Biblioteca. As Genealogias continuam em breve.
- Banho de Mangueira: o jogo usa as mesmas espécies do mapa de cada bioma (#74), e as descobertas ficam guardadas no navegador, separadas por bioma (#76): ao voltar ao Quintal, o painel "Descobertas" mostra o que você já achou naquele bioma. Abrir a ficha de uma espécie no mapa ou nos lugares também conta como achado, para o futuro Caderno de achados.
- Canteiro de Ervas: a página lista as ervas de cada bioma (as seis cultivadas e as duas nativas de cada um), como o Pomar, e os cartões com miniatura ficam embaixo do título "No canteiro deste bioma", mudando com o bioma escolhido.
- Quintal da Matilde: a segunda árvore florífera saiu de cima da toca e foi para o canto de cima, à esquerda, do Quintal.
- Celular: Bioma, Modo, o olho (👁️) e a placa (🪧) saíram do cabeçalho e foram para uma faixa presa no alto do menu, que não rola junto com as categorias. No cabeçalho, a Matilde (sem o nome do Sítio escrito), a busca (só com a lupa) e o botão do menu (só com o ☰) ficam numa linha só. O mapa ganhou mais espaço na tela. No computador nada muda.
- Publicação: o mapa voltou a aparecer no site publicado. Ao tirar os comentários dos SVGs, o script de publicação apagava o começo do `mapa.svg` (a tag `<svg>`), porque o comentário do cabeçalho termina na mesma linha da tag. Dois testes novos conferem isso.
- Praça central (#230): a terra batida virou um jardim solto, com grama da cor do bioma, trilhas de terra em cruz até o meio, flores espalhadas, uma borda de pedrinhas em volta do círculo todo e um bebedouro de pássaros no centro. As flores são enfeite; as floríferas com ficha vêm na #207.
- Plantas dos espaços vazios (#231): onze plantas novas por bioma, espalhadas pela grama onde o mapa estava vazio, com desenho, ficha, nome científico e fonte. A praça central ficou de fora (ela vai ter um jardim próprio, #230). Ficam duas flores embaixo da Lojinha, uma à direita da árvore da direita da Rede, uma planta acima do Jardim Seco e um arbusto no canto de cima, acima da Casinha. Uma flor do #206 que ficava ao lado da Casinha foi para cima do Apiário, e um arbusto e uma flor foram para a esquerda do Galinheiro. Caatinga: mofumbo, mororó, moleque-duro, sete-patacas-roxa, jurema-preta, feijão-bravo, velame, cansanção, malva-branca, jitirana e bamburral. Cerrado: algodãozinho-do-campo, lobeira, bate-caixa, douradinha, mama-cadela, arnica-do-cerrado, erva-de-lagarto, cajuzinho-do-cerrado, carobinha, jalapa-do-campo e margarida-do-cerrado. Mata Atlântica: manacá-de-cheiro, hibisco-da-praia, erva-baleeira, primavera, clúsia, helicônia, gloxínia, cana-do-brejo, gravatá, lírio-papagaio e carapiá.
- Galinheiro: a cerca agora fica em volta da casinha e de todas as aves (as três galinhas-d'angola, a Pipeta, a Mary, a Jane e o Galo), com estacas em cima, embaixo e dos lados.
- Mapa mais equilibrado: o Jardim Seco foi para o meio do seu canto; o Canteiro de Ervas ficou no meio entre a Cabana Mística e o Poleiro; a Cesta da Estação foi para baixo da Casinha, à direita; as duas árvores floríferas foram para o Quintal da Matilde, acima da mangueira e da toca; a caliandra (e as outras plantas da mesma posição) foi para perto da Varanda; a bromélia da Mata Atlântica desceu para não cobrir a placa da Toca; a placa do Café Virtual ficou logo abaixo da mesa, a da Cesta da Estação, embaixo do desenho, e a da Casinha desceu para a varanda da casa.
- Galinheiro (#222): as galinhas comuns Pipeta e Mary (brancas) e Jane (pintada de marrom) ciscam na frente do cercado, e o Galo fica ao lado da casinha. Cada um abre a própria ficha e aparece no Guia, em Personagens.
- Paisagem clicável (#219): no Cerrado, cupinzeiro, capim-dourado e buriti; na Caatinga, xique-xique, mandacaru, macambira e o barro rachado do açude; na Mata Atlântica, bromélia e samambaiaçu com desenho novo. Cada ponto abre uma ficha com fonte.
- Arbustos e flores dos biomas (#206): dois arbustos floridos e quatro flores do chão em cada bioma, espalhados pela grama do mapa, com desenho, ficha, nome científico e fonte. Caatinga: marmeleiro, pinhão-bravo, salsa, mussambê, mariana e chanana. Cerrado: caliandra, saca-rolha, chuveirinho, sombreiro, joão-bobo e quaresmeirinha. Mata Atlântica: esponjinha, jacobínia, begônia-do-brejo, açucena, falsa-íris e ruélia-vermelha.
- Mapa: saíram as florzinhas e as pedrinhas do jardim entre a Rede e a lagoa.
- Canteiro de Ervas: a prateleira virou um canteiro deitado, com moldura de madeira como a da Horta, entre a Cabana Mística e o Poleiro, que foi para a direita, até a beira do anel. São oito fileiras deitadas, em duas colunas: hortelã, camomila, alecrim, capim-santo, babosa e arruda (cultivadas, iguais nos três biomas) e duas nativas do bioma (alecrim-pimenta e jurubeba na Caatinga, carqueja e velame-branco no Cerrado, guaco e espinheira-santa na Mata Atlântica). Cada erva tem ficha com nome científico, fonte e um aviso de que é saber popular; nas cultivadas, a ficha diz de onde a planta veio. A página do Canteiro mostra os cartões das ervas do bioma.
- Quintal da Matilde: saíram o contorno de pedrinhas e o chão mais claro, e a mangueira ficou ao lado da toca.
- Mapa: a estante da Biblioteca e a placa dela saíram do mapa. A Biblioteca continua no menu.
- Mapa: a Cabana Mística foi para o canto de baixo à esquerda, e saíram as três galinhas comuns que ciscavam ali (elas vão para o Galinheiro, com nome).
- Menu lateral: as categorias começam fechadas e abrem ao clicar no nome. A categoria Dinheiro passou a se chamar Apoiar (com o Apoie o Sítio), a Lojinha ganhou categoria própria e nasceu a categoria Jogos, com o Banho de Mangueira.
- Cabeçalho: dois botões novos, só com ícone, ao lado de Bioma e Modo, no computador e no celular. O olho (👁️) tira e põe o "véu" do Sítio (antes ficava no Sobre o Sítio), e a placa (🪧) mostra ou esconde os nomes dos lugares no mapa. O nome de cada botão aparece ao passar o mouse ou focar com o teclado, e a escolha fica guardada no navegador. Com as placas escondidas no celular, o primeiro toque num lugar mostra o nome e o segundo entra.
- Quintal da Matilde: a mangueira mostra a legenda "Banho de Mangueira" ao passar o mouse ou focar com o teclado, como os outros pontos do mapa.
- Toca da Matilde: a etiqueta "Seu livro →" saiu. A toca mostra a legenda "Toca da Matilde" ao passar o mouse ou focar com o teclado.
- Mapa: nova distribuição "Praça central". As ruas em cruz se encontram numa praça redonda com piso de pedras, e um anel de ruas mais estreito, de cantos redondos, passa em volta. As ruas ficaram mais suaves, com grama nas beiradas, pedrinhas e marcas de uso. A Casinha foi para o canto de cima à esquerda, junto da Biblioteca, da Oficina e do Fale comigo; a produção (Pomar, Horta, Cesta, Galinheiro e Apiário) ficou em cima à direita; a Lojinha, a Estufa, a Varanda e o Café ficam em volta da praça; o lago ficou maior. As duas floríferas do bioma ficam dos lados da praça.
- Bastidores: kit de pixel art (fora do menu), com as regras dos desenhos, o tamanho do pixel por tipo, as fichas da Matilde e do gato, a paleta e moldes em grade para baixar.
- Mapa: a placa da Biblioteca foi para baixo da estante, e o gato embaixo da Casinha voltou a aparecer.
- Horta de Bits: o canteiro ganhou terra com textura, borda de madeira e sombra, e cada fileira ficou um pouco mais alta que o canteiro. A enxada saiu e o espantalho foi um pouco para a esquerda.
- Poleiro: a carta virou um envelope em pixel art, com sombra.
- Mapa: todos os pontos clicáveis (plantas, bichos, aves, a pena, a carta, as galinhas e a toca) mostram o nome numa plaquinha ao passar o mouse ou focar com o teclado, no mesmo estilo. A carta do Poleiro deixa de ter a legenda sempre visível.
- Mapa: com mouse, as placas dos lugares ficam escondidas e aparecem ao passar pelo desenho do lugar, que brilha e leva ao lugar no clique. A placa do lugar é maior e tem mais sombra que a legenda das espécies. No celular, as placas continuam à vista.
- Pomar de Pixels: sete árvores frutíferas por bioma no mapa, todas com o mesmo desenho e frutas diferentes, e uma ficha para cada uma. A página do Pomar mostra os cartões das árvores do bioma escolhido.
- Horta de Bits: seis fileiras no mapa, uma por hortaliça do bioma, com miniaturas e ficha (nome científico, origem, curiosidade e fonte). A página da Horta mostra os cartões. O Jardim Seco foi um pouco para a direita para caber a Horta maior.
- Juçara marcada como vulnerável (VU) na Lista Nacional Oficial da flora de 2026.
- Ficha do baru: agora mostra que a espécie é vulnerável (VU) na Lista Nacional Oficial da flora de 2026.
- Poleiro: a ave (ou a coruja, à noite) fica sempre pousada no mapa e abre a ficha, como as plantas; a pena foi para o galho de baixo e leva à página do Poleiro, que agora lista as seis aves dos três biomas.
- Poleiro: na base, uma cartinha leva ao Carta Animada, projeto de cartas animadas da Gabriela.

### Mudado
- Na versão dev, a faixa de revisão mostra o caminho da nota no cofre, com um botão para copiar, no lugar do link `obsidian://`, que não abria em todo navegador.
- Cabeçalhos de segurança e cache conferidos no site publicado: a política de segurança (CSP) vale em todas as páginas sem bloquear nada, e os arquivos chegam comprimidos em Brotli.
- **Pomar de Pixels** deixou de ser o portfólio e virou um fichário de árvores frutíferas de cada bioma, como o Jardim Seco (umbu, pequi, jabuticaba e outras). Ele e a **Horta de Bits** mudaram para a categoria Explorar e estão em andamento: as fichas estão sendo preparadas.
- **Horta de Bits** agora reúne legumes, verduras e hortaliças típicos de cada bioma, nativos e tradicionais.
- Os textos que estavam na Horta (canteiros Corpo e cotidiano, Cultura Pop, Internet ativa, Mãos na terra e o Canteiro Delas) foram para a **Cesta da Estação**, que agora junta as cartas e os textos por tema. As âncoras `#cultura-pop` e `#flores` continuam valendo.
- A ficha do projeto Sítio Tapiti (`#projeto-meu-sitio`) foi para o Sobre o Sítio, e "Do projeto ao resultado" foi para a Estufa de Protótipos. Os links que levavam ao portfólio agora levam à Estufa.
- No cabeçalho, a folha (🌿) antes de "Sítio Tapiti" deu lugar à Matilde pequena, o mesmo desenho do ícone da aba.
- O site está no ar na Cloudflare Pages, no projeto `sitio-tapiti` (`https://sitio-tapiti.pages.dev`). O Worker de teste, que publicava o repositório inteiro, foi substituído.
- A montagem da publicação também reconhece a branch quando o site roda num Worker da Cloudflare (`WORKERS_CI_BRANCH`), além do Pages (`CF_PAGES_BRANCH`). A documentação explica por que o projeto deve ser criado como Pages, com o comando de build e a pasta `publico`.
- O site tem nome oficial: **Sítio Tapiti · Jardim Digital** (issue #8). O nome aparece no título da aba, na descrição para buscadores, na faixa de cima, no título invisível da página, no rodapé, no mapa, na página 404, no Guia de estilo e em todas as páginas da Biblioteca da Matilde. A pasta do Obsidian continua se chamando `Sítio da Gabriela`, por isso os scripts que leem o cofre não mudaram. O projeto na Cloudflare Pages se chamará `sitio-tapiti` (endereço `sitio-tapiti.pages.dev`).

### Adicionado
- **Sobre o Sítio** (`#sobre-o-sitio`), no menu Começar, abaixo do Guia dos lugares: o que é o projeto, como passear, o aviso "O Sítio que você vê está meio sonhado" com o botão Ver o Sítio de verdade (que saiu das Tarefas do Sítio), Como o Sítio foi feito (que saiu do Pomar de Pixels; a âncora `#como-foi-feito` continua valendo) e os direitos autorais (© 2026, todos os direitos reservados até a licença ser definida, com a ressalva do que é de terceiros).
- **Termos de uso** (`#termos`) e **Política de privacidade** (`#privacidade`), em linguagem simples. A política diz que o Sítio não tem cadastro, cookies, anúncios nem medidor de visitas e só guarda escolhas no próprio navegador (bioma, modo, véu e obras marcadas).
- **Rodapé** em todas as telas, inclusive a do mapa e as páginas da Biblioteca da Matilde: © Sítio Tapiti · Jardim Digital, com os links Sobre, Termos de uso, Privacidade e Contato. Ele substitui o rodapé antigo ("↑ Voltar ao mapa"), que só aparecia dentro dos lugares.
- Versão dev com **status de revisão**: no Live Server e nas prévias da Cloudflare (`<branch>.sitio-tapiti.pages.dev`), cada lugar, ficha de espécie, bioma e página da Biblioteca mostra no topo uma faixa ("Não visto", "Em revisão" ou "Revisado em …") com um link que abre a nota no Obsidian. Os dados vêm das propriedades `revisao` e `revisado_em` das notas, por `scripts/gerar_revisao.py`. A versão publicada (branch `main`) não mostra as faixas, e as prévias pedem aos buscadores que não as guardem.
- Cabana Mística (`#cabana-mistica`): uma casinha de fada com toques de cigana e de bruxa, perto da lagoa, dedicada ao tarô e à astrologia. Em volta dela, florzinhas rasteiras e algumas flores maiores, no desenho das outras flores do mapa, crescem soltas na grama até a lagoa, com cores de cada bioma (violeta, branco e rosa na Mata Atlântica; amarelo, branco e lilás no Cerrado; amarelo, magenta e laranja na Caatinga),. O telhado e a porta ganharam um violeta acinzentado, mais discreto no ambiente, o contorno passou de quase preto para um marrom-ameixa suave, e as paredes foram para um lilás acinzentado. O Canteiro de Ervas ganhou madeira mais clara, sombra mais leve e verdes mais perto dos da grama.
- Novo lugar **Canteiro de Ervas** (`#canteiro-de-ervas`, em andamento, menu Explorar): caixa de plantas medicinais à esquerda da Cabana, com hortelã, camomila, alecrim, capim-santo, babosa e arruda; vai reunir fichas das plantas, receitas de chás e links.
- A Cesta da Estação e a Lojinha desceram para perto do caminho, com as placas em cima dele, como na Estufa e no Apiário.
- O Mural saiu do mapa e virou um canto da parede da Casinha, acima do computador: post-its que levam à nova página **Tarefas do Sítio** (`#tarefas-do-sitio`, com as Obras no Sítio; a âncora antiga `#mural` leva para lá) e uma folha de calendário, preenchida por `js/lugares/mural.js`, que leva ao **Calendário do Sítio** (`#calendario`, com a Agenda do Sítio). A cena `assets/cenas/mural.svg` saiu. O Manifesto fica só no Manuscrito da Matilde; a âncora antiga `#manifesto` leva à Biblioteca da Matilde.
- Saiu tudo de "Quem cultiva o Sítio" (`#trabalhadores`): as fotos na parede da Casinha, a porta, o subtítulo, os links e as cores. Os bilhetes das Tarefas na parede da Casinha seguem o estilo daquelas fotos.
- A Estufa foi um pouco para a esquerda, com a placa, a sombra e o regador.
- Casinha: o quadro "Quem sou eu" mostra o retrato da Gabriela em pixel art (`assets/imagens/retrato-gabriela.png`, 58 × 58 pixels, desenhado em `image-rendering: pixelated`). Uma estantezinha de chão, embaixo do relógio cuco, leva à Biblioteca. O tapete azul embaixo do sofá saiu. Meus perfis (`#conexoes`) passou para dentro de Quem sou eu: o varal de postais saiu da parede e a porta "Meus perfis" saiu da Casinha. O relógio foi para a esquerda e virou um relógio cuco, com passarinho, pesos de pinha e um pêndulo que balança (só quando a pessoa não pediu menos movimento).
- O mapa agora é todo colorido por padrão, também na versão publicada. Na página Tarefas do Sítio, o botão **Ver o Sítio de verdade** tira o "véu" e deixa em cinza os desenhos dos lugares em breve; o mesmo botão, agora chamado "Voltar a sonhar", devolve a cor. A escolha fica guardada no navegador.
- Quem sou eu ganhou o texto da Gabriela, vindo do Obsidian: sobre o conflito com o uso de IA nas imagens do Sítio e o crédito ao Paulo (Kiyorox), que desenhou o retrato da Casinha, com links para o portfólio e os valores de avatar. Também entrou a arte em ASCII de um dente-de-leão, de Joan G. Stark, com a fonte. Quem sou eu saiu de "em breve" e está no ar; Meus perfis, dentro dele, continua em breve.
- O Fale comigo foi para a esquerda, onde ficava o Mural, e a Rede de Descanso foi para o lugar antigo do Fale comigo, perto da Cabana Mística.
- A Oficina voltou para a direita da Estufa com um desenho novo: bancada ao ar livre com painel de ferramentas, torno e caixa de ferramentas, telhadinho de zinco, enxada e serrote encostados, caixote e pilha de tábuas. Onde ela ficava, à esquerda da Estufa, agora há só grama e moitas.
- Ábaco de sementes da Matilde: na parede da Toca, uma vareta por livro mostra o quanto ela já leu da biblioteca, com um resumo em texto logo abaixo da cena. No topo de cada livro, uma vareta com uma semente por texto faz o mesmo.
- Três selos de status para todo o site: sem selo quando o lugar está no ar, "em andamento" quando está sendo feito agora e "em breve" quando ainda vai abrir. Eles substituem as marcas antigas ("🚧 em breve", "em preparação", "beta", "rascunho", "pouso provisório").
- No mapa, os lugares que ainda vão abrir têm a placa tracejada e o desenho acinzentado: Horta de Bits, Biblioteca, Lojinha, Cesta da Estação, Café Virtual e Fale comigo.
- Na versão publicada, os lugares que ainda vão abrir mostram só o nome, o selo e uma linha que explica o que vão ter. O rascunho continua no repositório.
- Ícone da aba (favicon): a Matilde pequena do rodapé da Biblioteca, em todas as páginas. Há uma versão em SVG, uma `favicon.ico` e um ícone para a tela inicial do celular.
- Jardim Seco com floríferas e suculentas: duas por bioma, ao lado dos cactos, em pixel art e com ficha.
  - **Caatinga:** macambira-de-flecha e breu (*Euphorbia phosphorea*).
  - **Cerrado:** canela-de-ema e sinningia-do-cerrado.
  - **Mata Atlântica:** rainha-do-abismo e dyckia-dos-costões.

  Nenhuma das seis está na lista oficial de flora ameaçada (Portaria MMA nº 1.783/2026).
- Borboletas na Estufa: duas borboletas do bioma escolhido, em pixel art, batendo as asas devagar. Caatinga: borboleta-do-maracujá e borboleta-amarela. Cerrado: morfo-azul e borboleta-zebrinha. Mata Atlântica: borboleta-da-praia (Vulnerável) e morfo-branca. Cada uma abre a sua ficha, e elas mudam com o bioma.
- Galinheiro (`#galinheiro`): uma casinha com cercado ao lado da Cesta da Estação, sem placa no mapa: quem se clica são as galinhas. As três galinhas-d'angola ficaram menores, moram lá e se chamam Capote, Guiné e Tôfraco. Cada uma abre uma ficha com o seu nome e uma curiosidade diferente, e as três aparecem na lista de moradores.
- Versões do Manuscrito: a página do livro 0 mostra a versão atual e a lista das versões anteriores. Cada versão antiga tem página própria, com uma faixa tracejada no topo, o aviso "Esta é uma versão antiga" e um link para a atual. As versões são guardadas no Obsidian por `scripts/versoes_do_manuscrito.py`.
- Teia do Manuscrito: no fim da página do livro 0, um grafo navegável como o do Obsidian, com as palavras e os lugares que o Manuscrito cita. Dá para arrastar as bolinhas, mover e aproximar a vista e clicar para abrir cada página. Ao passar o mouse ou focar com o teclado, as vizinhas se destacam. Uma caixinha mostra também o segundo passo, e a mesma teia existe em lista.
- Vocabulário digital na Biblioteca da Matilde: 54 termos (de *web* a *sítio*) com página própria, o selo "Feito com IA" e a lista "Citado em", que mostra quem cita cada termo. Os links do Manuscrito para o Vocabulário agora abrem essas páginas.
- Leitura da Matilde: as fichas dos manifestos mostram, de forma discreta, quanto a Matilde já leu de cada texto (uma barrinha e "A Matilde está lendo: 40%" ou "terminou de ler em…"). No topo de cada livro aparece quantos textos ela já leu. A Gabriela marca a leitura no Obsidian, no painel "Estante da Matilde"; textos "na fila" não aparecem.
- Primeiros rascunhos das Notas da Matilde nos dez livros, com o selo "Feito com IA" ao lado de "Nota da Matilde" até a Gabriela reescrever.
- Selo de procedência "Do meu caderno" no Manuscrito da Matilde (livro 0): mostra, logo abaixo do título, que o texto foi escrito pela Gabriela no Obsidian, sem IA. O selo vem da propriedade `selo` da nota. É o primeiro passo da marcação de autoria em todo o site.
- Cogumelos da toca: um tronco caído no chão da toca com três cogumelos comestíveis nativos, um de cada bioma. São o cogumelo-salmão (*Pleurotus djamor*, Caatinga), a orelha-de-pau do Cerrado (*Auricularia nigricans*) e a orelha-de-pau da Mata Atlântica (*Auricularia cornea*). Cada um abre a ficha, que vem do Obsidian, com o aviso de que o site não serve para identificar cogumelos.
- Biblioteca da Matilde, dentro da toca. A estante ganhou uma segunda prateleira, e os livros de 1 a 9 têm número na lombada. O livro que a Matilde segura é o 0. Cada um abre uma página com papel de livro antigo: o Manuscrito da Matilde, "Como a coleção foi feita" e oito temas de manifestos, com 114 fichas e 25 textos integrais. Ao passar o mouse, o livro brilha e mostra o nome.
- O gato da Casinha virou um gato-do-mato-pequeno (*Leopardus tigrinus*), cinza-amarronzado com pintas escuras, orelhas com mancha clara e rabo anelado. Ao clicar nele (ou em "Moradores do Sítio"), abre a ficha, que agora vem de uma nota do Obsidian.
- Link "Saiba mais na Wikipédia" nas fichas de espécies, como fonte complementar à fonte principal: 38 em português e 3 em inglês (avisado no link). Quatro espécies ainda não têm verbete.
- Links para os Moradores do Sítio na Casinha e no Mural. O gato da Casinha entra na lista, em Personagens. Links para dentro de um bloco recolhível (como `#moradores`) agora abrem o bloco.
- Correção: nos Moradores, o bicho ainda escondido não mostra mais o apelido nem a observação do Quintal, que entregavam quem ele era.
- Apelidos dos bichos fixos: Anil, Bolotinha, Guaraná e Juba no Quintal; Bacurau, Rainha, Miúda, Soneca e Murucutudobem no Poleiro. Aparecem no jogo, nos cartões do Poleiro, nas fichas e nos Moradores. Ficam em `apelidos`, em `js/dados/especies.js`.
- Moradores do Sítio, no Guia: plantas e bichos do mapa, aves do Poleiro, abelhas do Apiário e a Matilde, com as fichas abertas mesmo sem achar a pista. Quem também aparece no Quintal ganha uma observação.
- Situação de ameaça nas fichas das espécies que estão na Lista Nacional Oficial (fauna: Portaria MMA nº 1.704/2026; flora: Portaria GM/MMA nº 1.783/2026).
- A toca da Matilde à noite: céu escuro, lua, estrelas e a lamparina iluminando a toca.
- Teste automático de acessibilidade com o axe-core (`scripts/verificar_acessibilidade.py`), também no GitHub Actions.
- Estrutura do repositório: README, AGENTS.md, CHANGELOG, modelos de issue, verificação automática do site e automação para criar as issues do backlog.
- `.editorconfig`, `.gitattributes` e `.prettierrc.json` para manter o estilo do código.

### Mudado
- No mapa, a Oficina foi para a esquerda da Estufa, e a Rede de Descanso, para o lugar onde ficava a Oficina, entre a Estufa e a Casinha. A lagoa ficou maior.
- No mapa, a Lojinha trocou de lugar com as árvores floridas e o Galinheiro: agora ela fica à direita da Cesta da Estação, e as árvores e o Galinheiro, no canto da esquerda.
- As notas da Matilde no Manuscrito e nos livros 2 a 9 da biblioteca foram reescritas pela Gabriela, no caderno da própria Matilde.
- Na versão publicada, as anotações internas escritas no código das páginas e dos desenhos (comentários) não vão mais para a web.
- Nomes padronizados: Toca da Matilde, O Precioso Orquidário, Canteiro Delas, Meus perfis (antes também Rede de Conexões) e Apoie o Sítio (antes também Arte feita por gente, Clube do Sítio e apoio).
- Textos revistos: o Jardim Seco cita as floríferas e suculentas e não fala mais do antigo Ateliê; o Pomar conta que a publicação é na Cloudflare Pages e credita o Codex e o Claude; o Escritório ficou só com links; a palavra "prévia" saiu do Mural, da Lojinha, do rodapé e da Oficina.
- Todos os botões do site têm o mesmo jeito de placa de madeira clara, pequena e discreta. Isso vale também para os seletores de bioma e de modo, o "Voltar ao mapa" e os botões das páginas da Biblioteca. Ao apertar, o botão afunda. Um botão ligado fica afundado e mais escuro. O foco do teclado e o contraste são os mesmos em todo o site, de dia e à noite.
- As placas do mapa voltaram para a letra do texto. O Silkscreen continua nas etiquetas pequenas.
- A Estufa foi um pouco para a esquerda e mostra o Orquidário pelo vidro: duas prateleirinhas de orquídeas floridas e uma orquídea pendurada.
- No Café, a mesa ganhou pés, veios e bordas, e os bancos ganharam ripas, almofadas e pés.
- As borboletas da Estufa ficaram um pouco menores e voam pela Estufa. O voo para quando o ponteiro ou o foco chega nelas, e com "reduzir movimento".
- Saiu a caixa de correio perto da Casinha, porque o Fale comigo já tem uma.
- Mapa com mais detalhes nas construções:
  - **Casinha:** telhas, tábuas, caixilhos e cortinas, porta com maçaneta, tapete e vasos.
  - **Estufa:** janela de ventilação, vaso pendurado, brilhos no vidro, mureta e regador.
  - **Horta:** plaquinhas, pedrinhas, regador e enxada.
  - **Pomar:** escada, balaio e frutas caídas.
  - **Lojinha:** telhas, vitrine com potes, panos, placa e cesto.
- Cores do bioma: o telhado, a terra e as folhas da Horta e as folhas e frutas do Pomar mudam com o bioma. No Pomar, as frutas são umbu na Caatinga, pequi no Cerrado e uvaia na Mata Atlântica.
- À noite, as janelas da Casinha e da Lojinha acendem e a Estufa brilha de leve.
- Pequenos movimentos: a fumaça sobe da chaminé e as folhas da Horta balançam. Os dois param quando o "reduzir movimento" está ligado.
- Mapa principal mais limpo: as orquídeas e as sementes saíram do mapa. As orquídeas ficam no Orquidário, e as duas sementes do bioma ficam na frente do armário do Banco de Sementes, dentro da Estufa, onde abrem a ficha. As duas continuam no jogo e na lista do Guia.
- As pistas dos bichos (fezes) no mapa ficaram menores, com a mesma área de toque.
- O Quintal da Matilde ganhou um contorno de pedrinhas.
- Mapa: as árvores floríferas e frutíferas de cada bioma ficaram quase duas vezes maiores, no porte das árvores da mata do Quintal. O tamanho acompanha a largura do mapa, também no celular.
- Mapa: a Estufa ficou cerca de 25% menor e a Oficina cerca de 35% maior, para as duas construções ficarem proporcionais. O Banco de Sementes continua dentro da Estufa. As duas sementes clicáveis que ficavam soltas na frente da Oficina foram para o lado esquerdo de cima da Estufa.
- O Ateliê de Código e Cactos virou o Jardim Seco (`#jardim-seco`): um canteiro com os cactos de cada bioma. As ferramentas gratuitas mudaram para a Oficina (`#oficina`), um galpão de madeira novo perto da Estufa. Os links antigos continuam funcionando: `#atelie` leva à Oficina, e `#cactos` leva ao Jardim Seco.
- Fontes novas, no conjunto "web antiga": Gelasio nos títulos, Atkinson Hyperlegible no texto e Silkscreen, uma letra de pixel, nas placas do mapa e nas etiquetas. Elas substituem a Fraunces, a Nunito e a DM Mono e continuam guardadas no próprio site.
- A mata do Quintal, as árvores soltas, as moitas e o lago do mapa mudam com o bioma. Na Caatinga, as copas ficam cinza-esverdeadas, o lago vira um açude de água barrenta com lama rachada, e aparecem mandacarus, xique-xiques e macambiras. No Cerrado, as copas ficam cor de oliva, e o lago vira uma vereda com buritis, cupinzeiros e capim. A Mata Atlântica continua com a floresta densa e o lago com plantas aquáticas.
- As duas orquídeas clicáveis do mapa saíram de perto da Estufa e foram para a beira da mata, como orquídeas selvagens. Os cactos soltos ao lado do Ateliê foram para dentro do canteiro.
- Situação de ameaça corrigida segundo a Portaria GM/MMA nº 1.783/2026: Cattleya labiata, C. walkeriana e C. intermedia (Vulnerável), C. tenuis, Discocactus horstii e D. pseudoinsignis (Em Perigo) não mostravam o aviso. A ficha agora liga para a lista oficial no Portal de Dados Abertos do MMA.
- A harpia do poleiro (Mata Atlântica) ficou do tamanho certo: cerca de uma vez e meia as outras aves, e não mais três vezes.
- Legendas: as plantas do mapa não ficam mais dentro de um quadrado escuro no modo Noturno. As placas do mapa ficam sempre numa linha só ("Toca da Matilde" quebrava). A placa do Pomar saiu de cima do comedouro, e a da Toca da Matilde desceu um pouco, para não ficar colada no buraco da toca (área de toque mínima de 24 px). Na toca, a etiqueta dos livros e dos cogumelos aparece junto do objeto apontado, por cima do balão "Psiu! Segredo.", e a do livro nas mãos da Matilde aparece embaixo, para não cobrir o rosto dela.
- Corujas da Caatinga (caburé) e do Cerrado (coruja-buraqueira) redesenhadas em pixel art, mais fiéis às espécies.
- Pontos clicáveis do mapa com um padrão só: brilho no hover, contorno no foco e área de toque de pelo menos 24 px nas placas.
- CSS sem 87 declarações que nunca valiam (o visual não muda).
- O Escritório virou uma página de links dos bastidores (Mural, Obras no Sítio, Rede de Conexões, Guia e backlog público). Saíram o planejamento com horas, custos e cronograma.
- As fontes passaram a vir do próprio site (`assets/fontes/`), sem Google Fonts.
- Mural: cor com mais contraste e links da cena com nomes que batem com o texto visível.
- O código saiu do arquivo único e foi organizado em pastas: `css/` (25 arquivos por assunto, importados em ordem por `css/main.css`), `js/` (módulos ES com ponto de partida em `js/main.js`), `js/dados/especies.js` e `assets/cenas/` (mapa, Estufa, Casinha, Toca e Mural em SVG). O site continua com a mesma aparência e o mesmo comportamento.
- O site agora precisa ser aberto por um servidor local (veja o README).
- Código formatado com o Prettier e comentado para estudo; novo guia `ARQUITETURA.md`.
- `scripts/verificar_site.py` passou a conferir também as cenas SVG e os arquivos pedidos pelo HTML e pelo CSS.

### Corrigido
- A página inicial ganhou um título principal (`<h1>` "Sítio da Gabriela") invisível na tela e lido pelos leitores de tela, e a faixa de cima passou a ser anunciada como cabeçalho. A página inicial não tem mais nenhum alerta de acessibilidade, nem os moderados. O visual não mudou.
- A mangueira do mapa respondia ao clique só em cima da linha fina do desenho, e o contorno de pedrinhas do Quintal, por cima dela, roubava parte dos cliques. Agora toda a área da mangueira funciona.
- As galinhas do mapa ganharam uma área de toque maior, de pelo menos 24 px, como pede a WCAG 2.2.
- No modo Noturno, passar o mouse sobre uma planta ou um bicho do mapa (e sobre os cogumelos da toca) mostrava um quadrado verde atrás do desenho. Agora o realce é o mesmo de dia, só o brilho.
- As sementes do Banco de Sementes voltaram a brilhar quando o mouse ou o foco do teclado chega nelas. Por um seletor solto no CSS, elas saíam voando no caminho de uma borboleta.
- As cenas (toca, Casinha, Mural…) não ficam mais presas numa versão antiga no cache do navegador depois de uma atualização.

### Removido
- Diário do Sítio, Transcrições, Colheita cultural e o botão "Teste de automação" da Estufa saíram do site. Os endereços antigos levam ao Café Virtual, à Cesta da Estação e à Estufa.
- Arquivos da publicação no GitHub Pages preparados antes (fluxo `publicar-pages.yml`, `verificar_pages.py`, cópia antiga em `docs/` e `CONFIGURACAO-GITHUB.md`). A publicação está suspensa e a história continua no Git.

### Bastidores
- Cabeçalhos de segurança e cache para a Cloudflare Pages (`_headers`): política de segurança de conteúdo (CSP) com as impressões digitais dos scripts calculadas na publicação, `nosniff`, `Referrer-Policy`, `Permissions-Policy` e 30 dias de cache para fontes e ícones. Um teste de navegador abre as páginas com a CSP ligada.
- `scripts/montar_publicacao.py` monta a pasta `publico/` só com o que vai para a web e confere que nada do que o site pede ficou de fora. O guia de estilo, os scripts, os testes, o backlog e os documentos `.md` ficam fora da publicação. O `robots.txt` deixou de citar os bastidores, que nem vão para a web.
- Página 404 (`404.html`), com links para o mapa e o guia dos lugares, e `robots.txt`, que libera os buscadores (menos os bastidores) e pede aos robôs de treino de inteligência artificial que não leiam o site. O `verificar_site.py` confere os dois e agora também confere os `@import` do CSS (antes só reconhecia aspas duplas, e o site usa aspas simples).
- Guia de estilo interno em `bastidores/guia-de-estilo.html`, fora do menu: paleta, cores dos cantos, letras, botões, placas, cartão e ficha, de dia e de noite lado a lado. Entrou no teste de acessibilidade.
- Paleta de cores em `css/base/paleta.css`: papel, terra, folha, água e madeira, cada cor com versão de dia e de noite. A interface (cartões, menus, textos, links e botões) passou a usar a paleta, e saíram regras de botão que não valiam mais. O visual não mudou.
- CSS sem `!important` e sem o truque `:not(#_)`: saíram as regras antigas que brigavam com os botões de madeira, as animações das cenas só existem para quem não pediu menos movimento, e a impressão ganhou um arquivo próprio (`css/base/impressao.css`). Novos testes conferem as três coisas.
- README atualizado (Galinheiro, workflows, testes, scripts e números) e conferido automaticamente: o `verificar_site.py` falha se ele deixar de citar um lugar, um script, um workflow ou um documento, ou se os números dele não baterem com o código.
- O jogo Banho de Mangueira (1.491 linhas) foi dividido em seis módulos: o jogo em si, os dados das paisagens, o pincel, o cenário, o quintal e o som. O jogo continua igual.
- O `js/especies/especies.js` (752 linhas) foi dividido em seis módulos: mapa e Guia, ficha, desenho em pixel art, Estufa, Apiário e outras fichas. O comportamento não mudou.
- Lançar uma versão inclui reavaliar a maturidade: o `verificar_site.py` falha se a versão mais nova do CHANGELOG não tiver linha no histórico do `MATURIDADE.md`.
- `scripts/verificar_documentacao.py`: falha se um arquivo de `css/` ou `js/` não estiver no novo "Mapa dos arquivos" do ARQUITETURA, ou se um arquivo não tiver comentário de cabeçalho. Nos pull requests, também avisa quando o site muda e o CHANGELOG não.
- Cada pull request ganha um comentário com o título das issues que ele vai fechar (`Closes #…`), para conferir o número antes de juntar (workflow `issues-citadas.yml`).
- Todas as issues ganharam a área no começo do título (`[Infra]`, `[Testes]`, `[Conteúdo]`…) e um rótulo `área: …`. O `sincronizar_backlog.py` cria as issues novas já com a área, lida da propriedade `area_maturidade` da nota.
- Comparação de prints em cada pull request (`scripts/comparar_prints.py`): os prints do pull request são comparados com os do `main`, e o comentário diz quais mudaram, com antes, depois e as diferenças em magenta.
- Testes de comportamento no navegador (`testes/navegador/test_comportamento.py`): bioma, modo, fichas, menu pelo teclado e uma rodada do Banho de Mangueira, sem erros de JavaScript.
- Testes dos scripts em Python (`testes/test_sincronizar_backlog.py` e `testes/test_versoes_do_manuscrito.py`), com um cofre de mentira e sem internet.
- Testes automáticos dos dados (`testes/dados.test.mjs`, workflow `testes.yml`): fichas de espécies, desenhos de 16 × 16 pixels, Orquidário, borboletas, galinhas e distância entre as plantas do mapa. As posições do mapa foram para `js/dados/posicoes-do-mapa.js`.
- O GitHub Actions confere a formatação (Prettier) e a sintaxe do JavaScript em cada pull request (workflow `qualidade-do-codigo.yml`).
- Avaliação de maturidade do site no `MATURIDADE.md`: nota média 3 de 5, com 24 pendências novas no backlog e nas issues (#88 a #111).
- Backlog organizado em issues: 19 entregas com checklist das tarefas do Obsidian, 9 tarefas soltas, rótulos de prioridade (P0–P4), tema, `fazendo` e `engavetado`, e quatro marcos.
- `scripts/sincronizar_backlog.py` mantém o status das tarefas igual no Obsidian e no GitHub.

## 0.1.0 · 2026-12-03

### Adicionado
- Primeira versão do site no repositório: mapa com cinco cantos e três biomas, modos Diurno e Noturno, cenas internas (Casinha, Estufa, Mural, toca da Matilde), corujas noturnas no Poleiro e o Quintal da Matilde como jogo Banho de Mangueira.
