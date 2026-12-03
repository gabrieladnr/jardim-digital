# Backlog do Jardim

O quadro de trabalho fica no repositório privado. Comece pelo marco Prévia pública e abra as demais entregas quando tiver espaço para tocá-las.

A planilha de origem tem 103 itens. O [inventário](backlog/INVENTARIO.md) conserva a linha, a prioridade e o status original de cada um. O catálogo contém 19 entregas prontas para virar Issues.

**Prioridades** · P0 segurança e privacidade, P1 publicação e operação, P2 estrutura, P3 conteúdo e melhorias, P4 ideias futuras. O marco organiza a sequência de entrega.

Para criar as primeiras Issues e os rótulos, siga a seção de importação no [guia de configuração](CONFIGURACAO-GITHUB.md). Use as Issues para o andamento e este arquivo para a visão geral.

## Prévia pública

Site HTML acessível pelo Pages de um repositório privado.

### JD-01 · Proteger as contas e testar uma cópia de segurança

**P0** · segurança

Preparar as contas e separar o trabalho privado dos arquivos selecionados para a web.

- [ ] Confirmar autenticação em dois fatores e recuperação para as contas em uso.
- [ ] Fazer e testar a restauração de uma cópia independente de notas e anexos.
- [ ] Separar as notas aprovadas do cofre privado e revisar os anexos e metadados.

### JD-02 · Revisar os arquivos que vão para o Pages

**P0** · publicação

Manter o repositório privado e conferir exatamente o que o Pages receberá.

**Depende de** · JD-01 Proteger as contas e testar uma cópia de segurança

- [ ] Conferir a visibilidade privada e o acesso dos colaboradores.
- [ ] Revisar a pasta docs, os links e os créditos.
- [ ] Separar do site o Escritório de trabalho, os calendários de bastidores e os anexos do cofre privado.
- [ ] Executar a verificação do pacote do Pages.

### JD-03 · Publicar o HTML de teste no GitHub Pages

**P1** · publicação

Publicar o HTML estático enquanto o fluxo de notas em Markdown é testado.

**Depende de** · JD-02 Revisar os arquivos que vão para o Pages

- [ ] Confirmar que a conta tem suporte a Pages a partir de repositório privado.
- [ ] Selecionar GitHub Actions em Settings → Pages e rodar a publicação em main.
- [ ] Abrir o endereço do site sem login e conferir que a página do repositório exige acesso.
- [ ] Registrar no README o endereço efetivamente publicado.

### JD-04 · Validar a prévia no celular e no computador

**P1** · qualidade

Ensaiar a visita antes de divulgar o endereço.

**Depende de** · JD-03 Publicar o HTML de teste no GitHub Pages

- [ ] Testar os três biomas, os dois modos, as fichas do Poleiro, o Apiário e a agenda pública.
- [ ] Testar a Matilde, o Banho de Mangueira, a navegação por teclado e a redução de movimento.
- [ ] Conferir busca, atalhos, créditos e gravações, incluindo o teste da Estufa.
- [ ] Registrar os resultados e confirmar como voltar a uma versão anterior do site.

## Abertura editorial

Conteúdo inicial, contato e primeira carta no ar.

### JD-05 · Publicar cinco notas da Horta de Bits

**P3** · conteúdo

Usar cinco textos revisados para testar o caminho do Obsidian ao site. A primeira leva pode ser transferida manualmente.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Selecionar e revisar cinco notas com título, fontes quando necessárias e links relacionados.
- [ ] Abrir cada nota pela Horta e conferir seu conteúdo no celular.

### JD-06 · Publicar um projeto da Estufa e uma ferramenta do Ateliê

**P3** · conteúdo

Preencher dois espaços da abertura com trabalhos reais e aproveitar o Pomar para obras já concluídas.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Apresentar um projeto da Estufa com estágio, descrição e próximo passo.
- [ ] Publicar uma ferramenta que possa ser usada no Ateliê.
- [ ] Adicionar ao Pomar uma obra concluída se houver material aprovado.

### JD-07 · Revisar a apresentação e publicar o e-mail de contato

**P3** · conteúdo

Usar um endereço dedicado ao projeto e deixar claro para quem está chegando onde conhecer a Gabriela e seu trabalho.

**Depende de** · JD-01 Proteger as contas e testar uma cópia de segurança · JD-03 Publicar o HTML de teste no GitHub Pages

- [ ] Confirmar o nome e configurar o Gmail do projeto.
- [ ] Testar envio e recebimento antes de colocar o endereço em Fale comigo.
- [ ] Revisar a apresentação da Casinha e seus atalhos.

### JD-08 · Conectar o Substack e preparar a Cesta da Estação

**P4** · divulgação

Usar a página Colheita do Sítio para a inscrição e preparar a Cesta da Estação como primeira carta, conforme a planilha.

**Depende de** · JD-05 Publicar cinco notas da Horta de Bits · JD-07 Revisar a apresentação e publicar o e-mail de contato

- [ ] Vincular a publicação do Substack e testar a inscrição com um endereço de teste.
- [ ] Montar a primeira carta com uma seleção de textos e links para o Sítio.
- [ ] Planejar a divulgação sem colocar dados de assinantes no pacote do site.

### JD-09 · Abrir as primeiras coleções da Biblioteca, do Orquidário e do Café

**P3** · conteúdo

Selecionar conteúdo real para cada espaço que aparecer como aberto no mapa.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Revisar a entrada da Biblioteca e selecionar referências aprovadas para a Matilde.
- [ ] Publicar uma primeira curadoria do Orquidário e uma apresentação do Café Virtual.
- [ ] Indicar no mapa quais espaços ainda estão em preparação.

### JD-10 · Inventariar moradores e revisar as fichas de espécies

**P3** · conteúdo

Reunir os animais, a Matilde e as espécies de cada bioma em notas navegáveis no acervo aprovado.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Relacionar as espécies aos biomas, ao Poleiro, ao Apiário e ao Banho de Mangueira onde aparecem.
- [ ] Conferir curiosidades, fontes, créditos e categorias de conservação quando informadas.
- [ ] Permitir consultar as fichas também sem encontrar a pista no mapa.

## Acervo conectado

Publicação de notas aprovadas com endereços estáveis.

### JD-11 · Testar Quartz com uma amostra do acervo aprovado

**P2** · arquitetura

Avaliar busca, links, backlinks e anexos de uma amostra do cofre publicável. Genealogias entram no piloto somente após aprovação dos dados.

**Depende de** · JD-01 Proteger as contas e testar uma cópia de segurança · JD-03 Publicar o HTML de teste no GitHub Pages

- [ ] Selecionar uma amostra pequena e conferir quais arquivos o Quartz gera.
- [ ] Comparar Quartz para a Biblioteca com Astro para páginas editoriais, mapa e jogo.
- [ ] Registrar a decisão e a etapa seguinte.

### JD-12 · Criar o fluxo Obsidian para o site a partir de uma nota

**P2** · arquitetura

Reusar as propriedades do cofre e transformar uma nota aprovada em uma publicação repetível.

**Depende de** · JD-11 Testar Quartz com uma amostra do acervo aprovado

- [ ] Validar ancora, canto, categoria, abertura e parte_de em uma nota aprovada.
- [ ] Resolver seus links e anexos e conferir o endereço gerado.
- [ ] Testar uma atualização dessa nota sem editar o layout.

### JD-13 · Planejar a migração editorial para Astro e Markdown

**P2** · arquitetura

Migrar as páginas editoriais se a avaliação do acervo confirmar essa direção. Manter o mapa e o jogo como entradas do Sítio.

**Depende de** · JD-11 Testar Quartz com uma amostra do acervo aprovado · JD-12 Criar o fluxo Obsidian para o site a partir de uma nota

- [ ] Definir coleções e endereços estáveis para Horta, Banco de Sementes e Pomar.
- [ ] Testar prévia do conteúdo aprovado e o caminho de volta à versão HTML.

## Depois da abertura

Melhorias de mapa, jogo, distribuição e hospedagem.

### JD-14 · Revisar as corujas, a Toca da Matilde e o tema noturno

**P3** · mapa e jogo

Melhorar as ilustrações da corujinha-do-mato e da coruja-buraqueira e revisar a experiência da Toca à noite.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Conferir as artes nas versões Caatinga e Cerrado.
- [ ] Testar contraste, foco visível e controles de dia e à noite.

### JD-15 · Padronizar os pontos clicáveis e revisar a leitura do mapa

**P2** · mapa e jogo

Rever a composição do mapa e os efeitos de borda, legenda, foco e sobreposição, com atenção ao Cafezinho.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Escolher um padrão de área clicável e testar pontos pequenos e grandes com mouse, teclado e toque.
- [ ] Revisar o destaque dos caminhos e anotar os ajustes que dependem de arte nova.

### JD-16 · Escolher domínio e testar a hospedagem da próxima etapa

**P1** · publicação

Confirmar o domínio e avaliar Cloudflare para a etapa planejada, mantendo a publicação atual até o teste.

**Depende de** · JD-03 Publicar o HTML de teste no GitHub Pages

- [ ] Revisar a escolha de nome, registro e renovação.
- [ ] Testar a mudança de hospedagem ou domínio, caminhos internos e HTTPS.
- [ ] Conferir o endereço canônico e pedir indexação da página principal depois que o endereço final ficar estável.

### JD-17 · Selecionar redes e referências para divulgar no mapa

**P4** · divulgação

Definir o papel de cada link público e escolher os que já têm material útil, como portfólio, curadoria e playlists.

**Depende de** · JD-07 Revisar a apresentação e publicar o e-mail de contato

- [ ] Testar os links escolhidos e explicar onde cada um aparece no mapa.
- [ ] Experimentar o Pinterest no Orquidário e as playlists na Rede de Descanso se houver curadoria pronta.

### JD-18 · Avaliar um piloto infantil do Banho de Mangueira

**P4** · mapa e jogo

Definir público e avaliar um caminho próprio para a brincadeira, com navegação e conteúdo revisados.

**Depende de** · JD-04 Validar a prévia no celular e no computador

- [ ] Definir o público e revisar fichas, links e instruções do piloto.
- [ ] Testar a brincadeira local sem cadastro, chat, ranking público ou coleta de dados das crianças.

### JD-19 · Definir a primeira oferta e o lugar da futura loja

**P4** · divulgação

Avaliar apoio, materiais e consultoria depois da prévia. Escolher hospedagem adequada antes de ativar compras.

**Depende de** · JD-03 Publicar o HTML de teste no GitHub Pages

- [ ] Escolher uma proposta pequena para testar e descrever como seria entregue.
- [ ] Revisar as regras da hospedagem antes de oferecer compra ou pagamento.
