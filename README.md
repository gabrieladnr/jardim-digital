# Sítio da Gabriela

Jardim digital e portfólio da Gabriela. Em vez de um feed, o site é um **sítio ilustrado em pixel art**: cada lugar do mapa guarda um tipo de conteúdo, e quem visita passeia de um lugar a outro. A ideia é voltar aos primórdios da internet: links em vez de redes, conexões e biblioteca em vez de linha do tempo.

> **Estado atual:** repositório privado, em construção. O site será publicado na **Cloudflare Pages** a partir da pasta montada por `scripts/montar_publicacao.py`. A abertura está prevista para **21 de dezembro de 2026**, no solstício.

## Sumário

1. [Abrir o site no computador](#abrir-o-site-no-computador)
2. [Um passeio pela aplicação](#um-passeio-pela-aplicação)
3. [Arquitetura em resumo](#arquitetura-em-resumo)
4. [O ecossistema: site, Obsidian e GitHub](#o-ecossistema-site-obsidian-e-github)
5. [Modo de operação](#modo-de-operação)
6. [Versionamento](#versionamento)
7. [Qualidade e acessibilidade](#qualidade-e-acessibilidade)
8. [Roteiro](#roteiro)
9. [Documentos do repositório](#documentos-do-repositório)

---

## Abrir o site no computador

O site usa módulos de JavaScript, por isso precisa ser aberto por um **servidor local**, um programa que entrega os arquivos ao navegador como se viessem da internet. Com dois cliques no `index.html`, o mapa e o jogo não carregam.

- **VS Code (recomendado):** abra a pasta do repositório, clique com o botão direito no `index.html` e escolha **Open with Live Server**. Ao abrir a pasta, o VS Code sugere as extensões do projeto (`.vscode/extensions.json`).
- **Terminal**, na pasta do repositório:

  ```
  python -m http.server 8000
  ```

  Depois acesse http://localhost:8000.

Não há pacotes para instalar nem etapa de compilação para trabalhar no site.

**Ver a versão que vai para a web.** A Cloudflare publica uma cópia mais enxuta do site, montada na pasta `publico/` (fora do Git). Nela, os lugares futuros mostram só título, selo e resumo, e os comentários do HTML saem. Para ver no computador:

```
python scripts/montar_publicacao.py
python -m http.server 8000 --directory publico
```

Depois acesse http://localhost:8000. O `_headers`, com os cabeçalhos de segurança, só vale na Cloudflare.

---

## Um passeio pela aplicação

### O mapa

A tela inicial é só o mapa. Ele tem três versões, uma por bioma (**Caatinga**, **Cerrado** e **Mata Atlântica**), e três modos de luz (**Sistema**, **Diurno** e **Noturno**). A escolha fica guardada no navegador de quem visita. As placas de madeira levam aos lugares. Espalhadas pelo desenho, há plantas e bichos do bioma, e cada um abre uma ficha com nome científico, curiosidade e fonte.

### Os cinco cantos e seus lugares

Cada lugar é uma página dentro do mesmo arquivo. O endereço depois de `#` escolhe qual delas aparece. Por exemplo, `#estufa` abre a Estufa.

| Canto           | Lugar (`#endereço`)                                                | O que guarda                                                                                   |
| --------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| **Casa**        | Casinha (`#casinha`)                                               | Quem sou eu, meus perfis, quem cultiva o Sítio e o Escritório (links)                          |
|                 | Mural (`#mural`)                                                   | Atividades e calendário                                                                        |
|                 | Biblioteca (`#biblioteca`)                                         | Textos longos e livros · em breve                                                              |
|                 | Fale comigo (`#fale-comigo`)                                       | Contato · em breve                                                                             |
|                 | Guia dos lugares (`#guia`)                                         | Lista de todos os lugares, legenda do mapa e espécies                                          |
| **Canteiros**   | Horta de Bits (`#horta-de-bits`)                                   | Notas em crescimento, com o Canteiro de Cultura Pop e o Canteiro Delas                         |
|                 | Estufa de Protótipos (`#estufa`)                                   | Projetos em andamento, com O Precioso Orquidário (imagens) e o Banco de Sementes (referências) |
|                 | Oficina (`#oficina`; âncora antiga `#atelie`)                      | Ferramentas gratuitas                                                                          |
| **Colheitas**   | Pomar de Pixels (`#pomar-de-pixels`)                               | Portfólio                                                                                      |
|                 | Jardim Seco (`#jardim-seco`; âncora antiga `#cactos`)              | Cactos, floríferas e suculentas nativas de cada bioma                                          |
|                 | Lojinha (`#lojinha`)                                               | Comprar e apoiar · em breve                                                                    |
| **Ao ar livre** | Quintal da Matilde (`#quintal-da-matilde`)                         | O jogo Banho de Mangueira                                                                      |
|                 | Toca da Matilde (`#toca-da-matilde`)                               | A coelha e seu livro secreto                                                                   |
|                 | Biblioteca da Matilde (`#biblioteca-da-matilde`, dentro da toca)   | Dez livros: o Manuscrito, a coleção e oito temas de manifestos, em páginas próprias            |
|                 | Rede de Descanso (`#rede-de-descanso`)                             | Pausa e playlists                                                                              |
|                 | Apiário (`#apiario`)                                               | Abelhas nativas sem ferrão                                                                     |
|                 | Poleiro (`#poleiro`)                                               | Aves de rapina de dia, corujas à noite                                                         |
|                 | Cabana Mística (`#cabana-mistica`; âncora antiga `#tenda-mistica`) | Casinha de fada com toques de cigana e de bruxa: tarô e astrologia                             |
|                 | Canteiro de Ervas (`#canteiro-de-ervas`)                           | Plantas medicinais: fichas, receitas de chás e links (em andamento)                            |
| **Cafezinho**   | Café Virtual (`#cafe-virtual`)                                     | Podcast · em breve                                                                             |
|                 | Cesta da Estação (`#cesta-da-estacao`)                             | Newsletter, uma carta por estação (nome em definição)                                          |
|                 | Varanda (`#varanda`)                                               | Sites que recomendo                                                                            |
|                 | Galinheiro (`#galinheiro`)                                         | A casa das galinhas-d'angola Capote, Guiné e Tôfraco                                           |

O menu lateral organiza os mesmos lugares por **categoria**: Sobre mim, Textos, Projetos meus, Recomendações, Newsletter, Explorar, Redes, Dinheiro e Bastidores.

### Cenas, jogo e personagem

- **Cenas internas:** a Casinha, a Estufa, o Mural e a toca da Matilde têm um desenho próprio, com portas que levam aos lugares de dentro.
- **Banho de Mangueira:** no Quintal, tocar na mangueira abre a torneira. A água rega a semente, que brota, faz florir as árvores e chama a Matilde. São 14 descobertas por bioma. Os bichos só se observam: se a água chega perto, eles se afastam. O jogo funciona com mouse, toque e teclado, e o som começa desligado.
- **Matilde:** uma tapiti, a coelha-do-mato, é a personagem do Sítio.
- **Biblioteca da Matilde:** na toca, a estante tem nove livros numerados, e a Matilde segura o livro 0. Cada livro abre uma página em `biblioteca-da-matilde/`, gerada do Obsidian por `scripts/gerar_biblioteca.py`.

---

## Arquitetura em resumo

O site é **estático**: HTML, CSS e JavaScript, sem framework e sem servidor de aplicação. Cada linguagem cuida de uma camada.

```mermaid
flowchart LR
  HTML["index.html<br/>conteúdo dos lugares"] --> CSS["css/main.css<br/>visual em cascata"]
  HTML --> JS["js/main.js<br/>comportamento"]
  JS --> CENAS["js/cenas.js<br/>insere assets/cenas/*.svg"]
  JS --> MODULOS["módulos: navegação, busca,<br/>tema, espécies, jogo, lugares"]
  MODULOS --> DADOS["js/dados/especies.js"]
```

**Como a página carrega:**

1. Um script pequeno no `<head>` aplica o bioma e o modo salvos antes de a página aparecer, para as cores não piscarem.
2. O `css/main.css` importa 33 arquivos de estilo, na ordem da cascata.
3. O `js/main.js` busca os desenhos grandes em `assets/cenas/` e os coloca na página.
4. Em seguida, ele inicia cada parte do site em ordem: navegação, jogo, busca, Poleiro, tema, espécies, e assim por diante. Se uma parte falhar, as outras continuam.

**Pastas:**

```
index.html          conteúdo (um <section class="card" id="…"> por lugar)
css/                visual: base, layout, componentes, lugares, temas
js/                 comportamento em módulos; main.js é o ponto de partida
js/dados/           dados puros (espécies, desenhos em pixel art e posições no mapa)
assets/cenas/       mapa, Estufa, Casinha, Toca e Mural em SVG
assets/fontes/      Gelasio, Atkinson Hyperlegible e Silkscreen (licença SIL OFL)
scripts/            ferramentas de manutenção em Python
testes/             testes automáticos (dados, scripts e comportamento no navegador)
backlog/            catálogo das entregas e inventário de origem
.github/            modelos de issue e automações
```

**Como as partes conversam:** os módulos trocam avisos por eventos. Por exemplo, `sitio-ambiente` avisa quando o bioma ou o modo muda, e `sitio-ficha` é enviado quando o jogo pede para abrir uma ficha. Assim, uma parte não depende de saber como a outra funciona.

**Para onde vai:** a migração para o **Astro**, que gera páginas a partir de notas em Markdown, está planejada. Cada lugar deve virar um componente, e as notas do Obsidian, páginas com endereço próprio.

A explicação completa, com os conceitos e o passo a passo de tarefas comuns, está no [`ARQUITETURA.md`](ARQUITETURA.md).

---

## O ecossistema: site, Obsidian e GitHub

```mermaid
flowchart LR
  OBS["Obsidian (privado)<br/>notas, ideias, backlog"] -- "ancora = id do lugar" --> SITE["Site<br/>index.html"]
  OBS <-- "sincronizar_backlog.py" --> ISS["GitHub Issues<br/>entregas e tarefas"]
  ISS --> PR["Branch + pull request"]
  PR --> SITE
```

| Peça                                                                    | Papel                                                                                                                                                                                       |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Obsidian** (cofre privado, sincronizado com o Google Drive)           | Onde os textos são escritos e as ideias guardadas. Cada lugar do site tem uma nota cuja propriedade `ancora` é o `id` da seção no HTML. Nada do cofre vai para o repositório sem aprovação. |
| **Planilha "Nomes do Sítio da Gabriela"**                               | Liga cada lugar ao nome, à âncora do site e à nota do Obsidian.                                                                                                                             |
| **GitHub Issues**                                                       | As tarefas que vão ser feitas: 19 entregas (JD-01 a JD-19), com checklist, e tarefas soltas, organizadas por marco e rótulo.                                                                |
| **Quadro "jardim digital"** (GitHub Projects)                           | Visão em colunas e roteiro das issues.                                                                                                                                                      |
| **`scripts/gerar_biblioteca.py`** e **`scripts/obsidian_para_site.py`** | Levam conteúdo aprovado do Obsidian para o site: as páginas da Biblioteca da Matilde e as fichas de espécies marcadas com `publico: true`. Rodam em simulação e depois com `--aplicar`.     |
| **`scripts/sincronizar_backlog.py`**                                    | Mantém o status das tarefas igual nas notas e nas issues. Roda manualmente, quando pedido.                                                                                                  |

---

## Modo de operação

### Quem faz o quê

| Quem                                 | Papel                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| **Gabriela**                         | Decide direções, nomes e o que publicar. Revisa e junta os pull requests ao `main`.                                      |
| **Codex** (no GitHub)                | Tarefas de código bem delimitadas, abertas a partir de issues.                                                           |
| **Claude** (no projeto do claude.ai) | Planejamento, textos, Obsidian, pixel art, revisão de acessibilidade, documentação e revisão dos pull requests do Codex. |

As duas IAs leem as mesmas regras no [`AGENTS.md`](AGENTS.md). Cada tarefa tem a sua branch, e as duas nunca mexem na mesma branch ao mesmo tempo.

### O caminho de uma tarefa

1. **Ideia:** vira uma nota na pasta `Projeto/Backlog` do Obsidian, com `tipo: ideia`.
2. **Tarefa:** quando decidimos fazer, a nota passa para `tipo: tarefa`. Ela ganha uma issue própria ou entra na checklist de uma entrega. A sincronização com `--criar` faz isso.
3. **Branch:** o trabalho acontece numa cópia paralela do código, com nome pelo tipo de mudança: `conteudo/…`, `visual/…`, `acess/…`, `codigo/…`, `docs/…` ou `conserto/…`. Nunca direto no `main`.
4. **Commits:** são pequenos e escritos como `tipo: descrição curta`. Por exemplo: `acess: foco visível nas placas do mapa`.
5. **Verificação:** rode `python scripts/verificar_site.py` e veja o site nos três biomas, nos dois modos e no celular.
6. **Pull request:** o pedido para juntar a branch ao `main` diz o que mudou, por quê, como foi testado e o que ficou de fora. Ele traz `Closes #número` para fechar a issue sozinho. O GitHub Actions roda a verificação de novo.
7. **Merge:** a Gabriela revisa e junta ao `main`.
8. **Sincronização:** rodar `sincronizar_backlog.py` leva o "Feito" de volta para a nota do Obsidian.

### Backlog e sincronização

| Na nota do Obsidian | No GitHub                                                     |
| ------------------- | ------------------------------------------------------------- |
| A fazer             | issue aberta (ou item desmarcado na checklist da entrega)     |
| Fazendo             | issue aberta com o rótulo `fazendo`                           |
| Feito               | issue fechada (ou item marcado)                               |
| Engavetado          | issue fechada como "não planejada", com o rótulo `engavetado` |

Para sincronizar, rode o comando abaixo. Sem `--aplicar`, ele só mostra o que mudaria. Com `--aplicar`, grava as mudanças.

```
python scripts/sincronizar_backlog.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
```

Também dá para pedir ao Claude: "sincroniza o backlog". Os detalhes estão no [`BACKLOG.md`](BACKLOG.md).

---

## Versionamento

- **Git** guarda o histórico de cada arquivo. A pasta antiga `versoes-anteriores`, fora do repositório, ficou só como arquivo.
- **`main`** é sempre a versão aprovada.
- **[`CHANGELOG.md`](CHANGELOG.md)** registra o que muda para quem visita. As mudanças entram em "Não lançado" e, a cada versão, ganham um número.
- **Versões** seguem o [versionamento semântico](https://semver.org/lang/pt-BR/): `MAIOR.MENOR.CORREÇÃO`. Hoje o site está na série `0.x`, de construção. A abertura deve virar a `1.0.0`, marcada com uma _tag_ (um marcador fixo no histórico) e uma _release_ no GitHub.
- **Marcos e versões:** a Prévia pública vira a `0.1.0` e a Abertura editorial, a `1.0.0`. Como marcar:
  1. No `CHANGELOG.md`, troque "Não lançado" por `0.1.0 · AAAA-MM-DD` (o título fica `## 0.1.0 · 2026-12-03`, por exemplo) e abra um "Não lançado" vazio acima.
  2. Reavalie a maturidade: reveja as notas e as medidas do `MATURIDADE.md` e acrescente uma linha no histórico com o número da versão. Sem ela, o `verificar_site.py` falha.
  3. Junte essa mudança ao `main` por um pull request.
  4. No GitHub, em **Releases → Draft a new release**, crie a tag `v0.1.0` no `main` e cole o trecho do `CHANGELOG.md` como descrição.
- **Proteção do `main`:** num repositório privado do plano gratuito, o GitHub não deixa travar o `main`. A regra combinada vale no lugar dela: nenhuma IA trabalha direto no `main`, e só a Gabriela junta os pull requests. Quando o repositório ficar público, a proteção passa a ser gratuita (issue #35).
- **Estilo do código:** `.editorconfig`, `.gitattributes` (quebras de linha LF) e `.prettierrc.json` mantêm o mesmo padrão em qualquer editor.

---

## Qualidade e acessibilidade

- **Meta WCAG 2.2, nível AA:**
  - tudo funciona por teclado, com foco visível;
  - o contraste é legível nos modos Diurno e Noturno;
  - os desenhos com significado têm texto alternativo;
  - as animações param com "reduzir movimento";
  - o som começa desligado.
- **Verificações automáticas**, que rodam sozinhas no GitHub Actions a cada pull request:
  - `scripts/verificar_site.py` confere ids repetidos, links internos sem destino, arquivos que faltam, senhas ou tokens colados por engano e a documentação (`scripts/verificar_documentacao.py`: o mapa dos arquivos no ARQUITETURA, os cabeçalhos, este README e a reavaliação da maturidade a cada versão);
  - `scripts/verificar_acessibilidade.py` roda o [axe-core](https://github.com/dequelabs/axe-core) em 25 situações (biomas, modos, lugares e páginas da Biblioteca) e falha se aparecer um problema crítico, sério ou moderado. Para rodar no computador: `npm install --no-save axe-core@4`, `pip install playwright`, `playwright install chromium` e depois o script.
  - `scripts/tirar_prints.py` fotografa o mapa nos três biomas, de dia e de noite, e no celular, mais a Casinha e o Mural. `scripts/comparar_prints.py` compara esses prints com os do `main` e diz quais mudaram. O resultado é um comentário no pull request com o resumo e o link para baixar os prints.
  - Os testes da pasta `testes/` conferem os dados de espécies e desenhos (`node --test`), os scripts em Python (`unittest`) e o comportamento do site no navegador (Playwright).
  - Cada pull request também ganha um comentário com o título das issues que ele vai fechar.
- **Workflows do GitHub Actions** (pasta `.github/workflows/`):

  | Workflow                  | Quando roda           | O que faz                                                                                                   |
  | ------------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------- |
  | `verificar-site.yml`      | Pull request e `main` | `verificar_site.py`, a montagem da pasta de publicação e, nos pull requests, o aviso de CHANGELOG esquecido |
  | `acessibilidade.yml`      | Pull request e `main` | Teste de acessibilidade com o axe-core                                                                      |
  | `qualidade-do-codigo.yml` | Pull request e `main` | Formatação (Prettier) e sintaxe do JavaScript                                                               |
  | `testes.yml`              | Pull request e `main` | Testes de dados, de scripts e no navegador                                                                  |
  | `prints.yml`              | Pull request          | Prints do site, comparados com os do `main`                                                                 |
  | `issues-citadas.yml`      | Pull request          | Comenta o título das issues citadas em `Closes #…`                                                          |
  | `links.yml`               | Toda segunda-feira    | Confere os links externos                                                                                   |
  | `preparar-issues.yml`     | À mão                 | Cria as issues das entregas a partir do catálogo                                                            |

- **Conferência semanal dos links externos:** toda segunda-feira, o workflow `links.yml` usa o [lychee](https://lychee.cli.rs/) (configurado em `lychee.toml`) para abrir cada link externo do site. Se algum quebrar, ele abre a issue "Links externos quebrados" com a lista.
- **Modelo de pull request:** `.github/pull_request_template.md` traz as partes que todo pull request preenche (o que mudou, por quê, como foi testado, o que falta) e a lista de verificações.
- **VS Code:** `.vscode/settings.json` liga o `git.autofetch`. A barra de baixo mostra quantos commits faltam puxar (↓). Depois de um merge, puxe com `git pull` ou com o botão de sincronizar.
- **Privacidade:** as fontes ficam no próprio site, então nenhuma visita é contada pelo Google. Sem dados pessoais sem aprovação, sem rascunhos privados e sem localização precisa de espécies ameaçadas. As fichas de espécies trazem fonte e status conferido no ICMBio.
- **Código educativo:** cada arquivo começa explicando o que faz, as funções importantes têm uma linha de explicação, e os conceitos estão no `ARQUITETURA.md`.

---

## Roteiro

| Marco              | Data       | O que entrega                                                                                                |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------ |
| Prévia pública     | 18/12/2026 | Contas protegidas, cópias de segurança, revisão do que é privado e teste completo no computador e no celular |
| Abertura editorial | 21/12/2026 | Primeiros textos, contato, projetos e a primeira carta da newsletter                                         |
| Acervo conectado   | 20/03/2027 | Notas aprovadas do Obsidian viram páginas, com teste do Quartz e planejamento do Astro                       |
| Depois da abertura | 21/06/2027 | Melhorias do mapa e do jogo, domínio, hospedagem, redes e loja                                               |

As issues de cada marco estão em **Issues → Milestones**.

**Decisões pendentes:** o nome da newsletter (Cesta da Estação ou Colheita do Sítio) e onde publicar (GitHub Pro, repositório público ou outra hospedagem).

---

## Documentos do repositório

| Arquivo                                                         | Para quê                                                                                                                    |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [`ARQUITETURA.md`](ARQUITETURA.md)                              | Guia do código: pastas, conceitos, tarefas comuns e ponte para o Astro                                                      |
| [`MATURIDADE.md`](MATURIDADE.md)                                | Avaliação de maturidade do site: notas por área, medidas e pendências com issue                                             |
| [`AGENTS.md`](AGENTS.md)                                        | Regras para as IAs (Codex e Claude): o que não pode quebrar, verificações e convenções                                      |
| [`BACKLOG.md`](BACKLOG.md)                                      | Como o backlog se divide entre Obsidian e issues, e como sincronizar                                                        |
| [`CHANGELOG.md`](CHANGELOG.md)                                  | O que mudou em cada versão                                                                                                  |
| `backlog/entregas.json` e `backlog/INVENTARIO.md`               | Catálogo das 19 entregas e a origem de cada item na planilha antiga                                                         |
| `scripts/verificar_site.py`                                     | Verificação automática do site                                                                                              |
| `scripts/verificar_acessibilidade.py`                           | Teste de acessibilidade com o axe-core, nos três biomas e nos dois modos                                                    |
| `scripts/sincronizar_backlog.py`                                | Sincronização entre o Obsidian e as issues                                                                                  |
| `scripts/preparar_issues.py`                                    | Cria as issues das entregas a partir do catálogo (usado pela automação "Preparar Issues do Jardim")                         |
| `scripts/verificar_documentacao.py`                             | Confere se a documentação acompanha o código: mapa dos arquivos, cabeçalhos, este README, maturidade por versão e CHANGELOG |
| `scripts/tirar_prints.py` e `scripts/comparar_prints.py`        | Prints do site em várias situações e a comparação com os do `main`                                                          |
| `scripts/gerar_biblioteca.py` e `scripts/obsidian_para_site.py` | Levam conteúdo aprovado do Obsidian para o site                                                                             |
| `scripts/versoes_do_manuscrito.py`                              | Guarda no Obsidian as versões do Manuscrito da Matilde                                                                      |
| `scripts/montar_publicacao.py`                                  | Monta a pasta `publico/` só com o que vai para a web (a Cloudflare Pages publica essa pasta)                                |
| `scripts/limpar_futuros.py`                                     | Na versão publicada, deixa os lugares futuros só com título, selo e resumo                                                  |
| `_headers`                                                      | Cabeçalhos de segurança (CSP) e de cache que a Cloudflare Pages manda com cada página                                       |
| `404.html` e `robots.txt`                                       | Página para endereços que não existem e o que os buscadores podem ler                                                       |
| `bastidores/guia-de-estilo.html`                                | Guia de estilo interno, fora do menu: cada peça do site de dia e de noite                                                   |
| `testes/`                                                       | Testes automáticos: dados (`*.test.mjs`), scripts (`test_*.py`) e navegador (`navegador/`)                                  |
