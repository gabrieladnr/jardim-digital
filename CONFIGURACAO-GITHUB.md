# Configuração do GitHub para o Jardim

## Repositório privado

Use `gabrieladnr/jardim-digital` com a visibilidade **Private**. O README, as Issues, os marcos, o quadro e o histórico ficam disponíveis para as pessoas com acesso ao projeto. Na publicação, o GitHub Actions envia apenas os arquivos de `docs/` listados em [arquivos-pages.txt](.github/arquivos-pages.txt).

Para Pages em repositório privado de uma conta pessoal, confirme **GitHub Pro**. Se a conta estiver no Free, organize as Issues normalmente e deixe a publicação pendente até escolher um plano compatível. [Disponibilidade por plano](https://docs.github.com/pt/pages/getting-started-with-github-pages/creating-a-github-pages-site)

## Levar a configuração ao repositório

1. Na sua pasta vinculada ao GitHub, revise as alterações e copie `README.md`, `BACKLOG.md`, `CONFIGURACAO-GITHUB.md`, `backlog/`, `scripts/`, `.github/` e a cópia pública de `docs/` da pasta preparada. `.github` contém arquivos ocultos em algumas visualizações.
2. Confirme que `docs/index.html` é a versão aprovada para visitantes. O `index.html` antigo da raiz fica fora do pacote publicado. Revise alterações locais de outras pessoas antes de substituir arquivos.
3. Envie a configuração à branch `main` do repositório privado. Se Pages já estiver configurado para publicar de uma branch, revise essa configuração antes do envio e selecione **GitHub Actions** como fonte.

## Issues e quadro

1. Em **Settings → General → Features**, confira se **Issues** está ativado. Os modelos aparecem quando os arquivos estão na branch padrão.
2. Em **Actions → Preparar Issues do Jardim → Run workflow**, escolha `main`, deixe `lote` em `previa` e rode com **`aplicar` desmarcado** para ver os títulos.
3. Rode novamente com **`aplicar` marcado** para criar as quatro primeiras Issues, os rótulos necessários e o marco **Prévia pública**. O lote `todos` inclui as 19 entregas e os quatro marcos. Uma segunda execução reaproveita Issues já identificadas pelo título ou pelo identificador do backlog, inclusive as fechadas.
4. Se preferir um quadro, crie um **GitHub Project privado** com os status **A fazer**, **Fazendo** e **Feito**. Adicione as Issues do Jardim e filtre por marco, prioridade ou área. A integração Obsidian → site é o item que já estava **Fazendo** na planilha, associado à entrega **JD-12**.

Use as Issues como registro diário. O [inventário](backlog/INVENTARIO.md) preserva o restante da planilha para consulta. A correspondência do catálogo com as linhas de origem está em [entregas.json](backlog/entregas.json). [Modelos de Issues](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository)

## Publicar a prévia

1. Em **Settings → Pages**, selecione **GitHub Actions** em **Build and deployment → Source**.
2. Em **Actions → Verificar e publicar o site**, rode em `main` com **`publicar` desmarcado** para conferir o pacote. A mesma checagem roda ao atualizar `main` ou propor uma alteração para essa branch.
3. Com a verificação aprovada, rode em `main` com **`publicar` marcado**. O repositório continua privado e a ação publica o pacote de `docs/`.
4. Abra o endereço informado pelo Pages em uma janela anônima. Confira o site e verifique que a página do repositório exige acesso. Use a Issue **JD-04** para conferir os biomas, a agenda, o jogo e os áudios.

Adicione imagens e outros arquivos ao Pages somente depois de revisar seu conteúdo e incluí-los na lista de arquivos aprovados. Para voltar a uma versão aprovada, restaure os arquivos do site naquela versão em `main`, confira a diferença e rode novamente a publicação. [Configurar a fonte de publicação](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Da prévia à abertura

Depois da prévia, publique cinco notas da Horta, um projeto da Estufa, uma ferramenta do Ateliê, a apresentação, o contato e o caminho de inscrição no Substack. Use **Colheita do Sítio** como nome da área no site e **Cesta da Estação** como título proposto para a primeira carta. A data de 21 de dezembro de 2026 do plano é uma meta provisória. A abertura depende da revisão do site e do teste da inscrição.

O teste do Quartz usa uma amostra já aprovada do cofre publicável. Registre se o Quartz atende à Biblioteca e se o Astro continua sendo a escolha para as páginas editoriais, o mapa e o portfólio. Comece a migração com uma nota e preserve os endereços divulgados. Domínio próprio, Cloudflare, loja e piloto infantil entram depois da prévia, nas entregas do backlog.
