# Sítio Tapiti · Jardim Digital

Jardim digital e portfólio da Gabriela. Em vez de um feed, o site é um **sítio ilustrado em pixel art**: cada lugar do mapa guarda um tipo de conteúdo, e quem visita passeia de um lugar a outro. A ideia é voltar aos primórdios da internet: links em vez de redes, conexões e biblioteca em vez de linha do tempo.

> **Estado atual:** repositório público, em construção. O site será publicado na **Cloudflare Pages** a partir da pasta montada por `scripts/montar_publicacao.py`. A abertura está prevista para **21 de dezembro de 2026**, no solstício.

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
10. [Licença](#licença)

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

**Ver a versão que vai para a web.** A Cloudflare publica uma cópia mais enxuta do site, montada na pasta `publico/` (fora do Git). Nela, os lugares futuros mostram só título, selo e resumo, cada lugar ganha página própria (`/casinha/`, `/estufa/orquidario/`…), e os comentários do HTML, dos desenhos e do CSS saem. Para ver no computador:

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

No repositório, cada lugar é uma parte do `index.html`, e o endereço depois de `#` escolhe qual delas aparece: `#casinha` abre a Casinha. No site publicado, cada lugar tem página própria: `/casinha/`. Os endereços com `#` continuam funcionando.

| Canto | Lugar (`#endereço`) | O que guarda |
|---|---|---|
| **Casa** | Casinha (`#casinha`) | Quem sou eu (com Meus perfis), o mural (tarefas e calendário), a estante que leva à Biblioteca e o Escritório (links) |
| | Tarefas do Sítio (`#tarefas-do-sitio`; âncora antiga `#mural`) | Post-its do mural da Casinha, acima do computador: obras, mudanças e próximas atividades |
| | Calendário do Sítio (`#calendario`) | Folha de calendário do mural da Casinha, com a Agenda do Sítio |
| | Biblioteca (`#biblioteca`) | Textos longos e livros, com o Caderno de achados (`#caderno-de-achados`): o catálogo de todas as espécies do Sítio, por bioma, com silhueta até a pessoa achar cada uma. As Genealogias continuam em breve. |
| | Fale comigo (`#fale-comigo`) | Contato e o Correio da Matilde (`#correio-da-matilde`), a newsletter: a cada estação, uma carta maior, na voz da Matilde, com tudo o que mudou no Sítio |
| | Guia dos lugares (`#guia`) | Lista de todos os lugares, legenda do mapa e espécies |
| | Sobre o Sítio (`#sobre-o-sitio`) | O que é o projeto, como passear e os direitos autorais (©, até a licença da #171) |
| | Termos de uso (`#termos`) e Política de privacidade (`#privacidade`) | Combinados do site e o que ele guarda (só preferências no navegador); ligados pelo rodapé |
| **Canteiros** | Horta de Bits (`#horta-de-bits`) | Legumes, verduras e hortaliças típicos de cada bioma (nativos e tradicionais): seis fileiras no mapa, cada uma com a sua ficha |
| | Meu Quintal (`#meu-quintal`) | Hábitos, tarefas que se repetem e projetos longos de estudo, em `meu-quintal/` · em andamento |
| | Estufa de Protótipos (`#estufa`) | Projetos em andamento, com O Precioso Orquidário (imagens) e o Banco de Sementes (referências) |
| | Oficina (`#oficina`; âncora antiga `#atelie`) | Ferramentas gratuitas |
| **Colheitas** | Pomar de Pixels (`#pomar-de-pixels`) | Árvores frutíferas de cada bioma: sete árvores no mapa, cada uma com a sua ficha |
| | Jardim Seco (`#jardim-seco`; âncora antiga `#cactos`) | Cactos, floríferas e suculentas nativas de cada bioma |
| | Lojinha (`#lojinha`) | Comprar e apoiar · em breve |
| **Ao ar livre** | Quintal da Matilde (`#quintal-da-matilde`) | O jogo Banho de Mangueira |
| | Toca da Matilde (`#toca-da-matilde`) | A coelha e seu livro secreto |
| | Biblioteca da Matilde (`#biblioteca-da-matilde`, dentro da toca) | Dez livros: o Manuscrito, a coleção e oito temas de manifestos, em páginas próprias |
| | Rede de Descanso (`#rede-de-descanso`) | Pausa e playlists |
| | Apiário (`#apiario`) | Abelhas nativas sem ferrão |
| | Poleiro (`#poleiro`) | Aves de rapina de dia, corujas à noite; as seis aves listadas e, na base, a carta que leva ao Carta Animada |
| | Cabana Mística (`#cabana-mistica`; âncora antiga `#tenda-mistica`) | Casinha de fada com toques de cigana e de bruxa: tarô e astrologia |
| | Praça central (`#praca`) | O Banho dos passarinhos (o chafariz com três passarinhos de cada bioma) e as miniaturas das árvores, dos arbustos e das flores do mapa |
| | Lagoa Jaçanã (`#lagoa-jacana`) | A lagoa da Nhanã: plantas e algas de beira d’água de cada bioma |
| | Canteiro de Ervas (`#canteiro-de-ervas`) | Plantas medicinais: fichas, receitas de chás e links (em andamento) |
| **Cafezinho** | Café Virtual (`#cafe-virtual`) | Podcast · em breve |
| | Cesta da Estação (`#cesta-da-estacao`) | Os resultados de médio e longo prazo do Meu Quintal, a cada estação · em breve |
| | Varanda (`#varanda`) | Sites que recomendo |
| | Galinheiro (`#galinheiro`) | A casa das galinhas-d'angola (Capote, Guiné e Tôfraco), das galinhas caipiras (Mary, Jane e Pipeta) e do galo, o Galão da Massa, com a cena da noite, a rixa antiga com a raposinha-do-campo e as raposas de cada bioma |

O menu lateral organiza os mesmos lugares por **categoria**: Começar (Guia dos lugares, Sobre o Sítio, Termos de uso e Política de privacidade), Sobre mim, Textos, Projetos meus, Recomendações, Newsletter, Explorar, Jogos, Redes, Lojinha, Apoiar e Bastidores. Cada categoria começa fechada e abre ao clicar no nome. Em Projetos meus, além dos lugares, ficam os links para dois projetos com endereço próprio: o Almanaque da Noite · Casa Nyx e o Carta Animada.

### Cenas, jogo e personagem

- **Cenas internas:** a Casinha, a Estufa e a toca da Matilde têm um desenho próprio, com portas que levam aos lugares de dentro.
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
2. O `css/main.css` importa 49 arquivos de estilo, na ordem da cascata.
3. O `js/main.js` busca os desenhos grandes em `assets/cenas/` e os coloca na página.
4. Em seguida, ele inicia cada parte do site em ordem: navegação, jogo, busca, Poleiro, tema, espécies, e assim por diante. Se uma parte falhar, as outras continuam.

**Pastas:**

```
index.html          conteúdo (um <section class="card" id="…"> por lugar)
css/                visual: base, layout, componentes, lugares, temas
js/                 comportamento em módulos; main.js é o ponto de partida
js/dados/           dados puros (espécies, desenhos em pixel art e posições no mapa)
assets/cenas/       mapa, Estufa, Casinha, Biblioteca e Toca em SVG
assets/imagens/     retrato da Gabriela em pixel art, feito pelo Paulo (Kiyorox, behance.net/Kiyorox), no quadro "Quem sou eu" da Casinha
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

| Peça | Papel |
|---|---|
| **Obsidian** (cofre privado, sincronizado com o Google Drive) | Onde os textos são escritos e as ideias guardadas. Cada lugar do site tem uma nota cuja propriedade `ancora` é o `id` da seção no HTML. Nada do cofre vai para o repositório sem aprovação. |
| **Planilha "Nomes do Sítio da Gabriela"** (nome antigo do site; o oficial agora é Sítio Tapiti) | Liga cada lugar ao nome, à âncora do site e à nota do Obsidian. |
| **GitHub Issues** | As tarefas que vão ser feitas: 19 entregas (JD-01 a JD-19), com checklist, e tarefas soltas, organizadas por marco e rótulo. |
| **Quadro "jardim digital"** (GitHub Projects) | Visão em colunas e roteiro das issues. |
| **`scripts/espelhar_site.py`** | Leva o site para o Obsidian: escreve na pasta `Sítio Tapiti` uma nota para cada endereço (lugares e espécies), com o texto que o site mostra. O site é a fonte; nas notas, o que muda é escrito na seção **Correções**, que o script nunca apaga, assim como as propriedades `revisao` e `revisado_em`. Roda em simulação e depois com `--aplicar`. |
| **`scripts/gerar_tarefas.py`** | Gera as Tarefas do Sítio (`js/dados/tarefas.js`) a partir das issues de Conteúdo, Design e Navegação. Roda junto com a sincronização do backlog: primeiro em simulação, depois com `--aplicar`, e a mudança entra num pull request. |
| **`scripts/gerar_biblioteca.py`** e **`scripts/obsidian_para_site.py`** | Levam conteúdo aprovado do Obsidian para o site: as páginas da Biblioteca da Matilde e as fichas de espécies marcadas com `publico: true`. Rodam em simulação e depois com `--aplicar`. |
| **`scripts/sincronizar_backlog.py`** | Mantém o status das tarefas igual nas notas e nas issues. Roda manualmente, quando pedido. |

---

## Modo de operação

### Quem faz o quê

| Quem | Papel |
|---|---|
| **Gabriela** | Decide direções, nomes e o que publicar. Revisa e junta os pull requests ao `main`. |
| **Codex** (no GitHub) | Tarefas de código bem delimitadas, abertas a partir de issues. |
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

| Na nota do Obsidian | No GitHub |
|---|---|
| A fazer | issue aberta (ou item desmarcado na checklist da entrega) |
| Fazendo | issue aberta com o rótulo `fazendo` |
| Feito | issue fechada (ou item marcado) |
| Engavetado | issue fechada como "não planejada", com o rótulo `engavetado` |

Para sincronizar, rode o comando abaixo. Sem `--aplicar`, ele só mostra o que mudaria. Com `--aplicar`, grava as mudanças.

```
python scripts/sincronizar_backlog.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
```

Depois, atualize as Tarefas do Sítio (o mural da Casinha), que mostram as issues de Conteúdo, Design e Navegação, e leve a mudança num pull request:

```
python scripts/gerar_tarefas.py --aplicar
```

Também dá para pedir ao Claude: "sincroniza o backlog". Os detalhes estão no [`BACKLOG.md`](BACKLOG.md).

### Atualizar a Biblioteca da Matilde

As páginas da Biblioteca da Matilde (`biblioteca-da-matilde/`) e o ábaco de leitura da Toca (`js/dados/leitura-da-matilde.js`) são **gerados** a partir do Obsidian. Não edite esses arquivos à mão: mude as notas e rode os scripts. Use uma branch própria, como em qualquer tarefa.

1. **No Obsidian:** escreva ou revise o Manuscrito, os índices e as fichas da pasta `Manifestos`. Para marcar a leitura da Matilde, use o painel `Estante da Matilde.base` (propriedades `leitura`, `progresso` e `lido_em`).
2. **Guarde a versão do Manuscrito**, se o texto dele mudou. Sem `--aplicar`, o script só conta; com `--aplicar`, ele guarda uma cópia nova em `Versões do Manuscrito`. Se avisar que o número da versão não mudou, vale subir o "MANIFESTO EM CULTIVO v0.0.x" no texto antes.
   ```
   python scripts/versoes_do_manuscrito.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --aplicar
   ```
3. **Gere as páginas**, primeiro em simulação, para ver os números, e depois com `--aplicar`:
   ```
   python scripts/gerar_biblioteca.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
   python scripts/gerar_biblioteca.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --aplicar
   ```
4. **Se mudou alguma ficha de espécie** com `publico: true`, rode também `python scripts/obsidian_para_site.py --cofre "…" --aplicar`.
5. **Confira e publique:** rode `python scripts/verificar_site.py`, abra uma página da biblioteca no Live Server e veja o ábaco na Toca. Depois faça o commit e abra o pull request.

Também dá para pedir ao Claude: "atualiza a biblioteca".

### Revisar o conteúdo pelo Obsidian (espelho do site)

A pasta `Sítio Tapiti` do cofre é o espelho do site: uma nota para cada endereço, nos endereços curtos decididos para o site em páginas (#244), como `Sítio Tapiti/pomar-de-pixels`, `Sítio Tapiti/estufa/orquidario` e `Sítio Tapiti/especies/pequizeiro` (#245). A nota `Endereços` lista todas.

1. **Atualizar o espelho:** `python scripts/espelhar_site.py --cofre "C:/Users/Home/Desktop/obsidian cofre"` (simulação) e, depois, com `--aplicar`.
2. **Revisar:** leia a nota e escreva o que quer mudar na seção **Correções**, no fim. Marque `revisao` e `revisado_em`. Não edite o texto espelhado: ele é reescrito a cada atualização.
3. **Aplicar:** as correções viram mudança no `index.html` (ou nos dados das espécies) numa branch, com pull request. Depois do merge, rode o espelho de novo e apague da nota as correções já aplicadas.

As notas antigas de `Sítio da Gabriela/Locais do Sítio` continuam lá, com as propriedades (`ancora`, `canto`, `abertura`) e o planejamento de cada lugar.

### Revisar o conteúdo (versão dev)

Na versão dev (Live Server e prévias da Cloudflare), cada lugar, ficha de espécie, bioma e página da Biblioteca mostra no topo uma faixa com o status de revisão e um link que abre a nota no Obsidian. A versão publicada não mostra nada disso.

1. **Deixe o script de olho nas notas**, num terminal aberto na pasta do repositório:
   ```
   python scripts/gerar_revisao.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --vigiar
   ```
2. **Abra o site no Live Server** e o Obsidian lado a lado. A faixa mostra o caminho da nota no cofre, com um botão **copiar**: no Obsidian, abra a busca de arquivos (**Ctrl+O**) e cole o nome.
3. **Na nota, mude a propriedade `revisao`** para `em revisão` ou `revisado`, e preencha `revisado_em` com a data. Ao salvar, a faixa muda sozinha no site.
4. **Para a prévia da Cloudflare** mostrar o status novo, faça o commit do `dev/revisao.json` na branch.

Detalhes em [`ARQUITETURA.md`](ARQUITETURA.md), "Versão dev e status de revisão".

---

## Versionamento

- **Git** guarda o histórico de cada arquivo. A pasta antiga `versoes-anteriores`, fora do repositório, ficou só como arquivo.
- **`main`** é sempre a versão aprovada.
- **[`CHANGELOG.md`](CHANGELOG.md)** registra o que muda para quem visita. Cada pull request registra a sua mudança num arquivo pequeno da pasta [`mudancas/`](mudancas/README.md), para não haver conflito entre pull requests; a cada versão, `scripts/juntar_mudancas.py` leva esses arquivos para o CHANGELOG, com o número da versão.
- **Versões** seguem o [versionamento semântico](https://semver.org/lang/pt-BR/): `MAIOR.MENOR.CORREÇÃO`. Hoje o site está na série `0.x`, de construção. A abertura deve virar a `1.0.0`, marcada com uma *tag* (um marcador fixo no histórico) e uma *release* no GitHub.
- **Marcos e versões:** a Prévia pública vira a `0.1.0` e a Abertura editorial, a `1.0.0`. Como marcar:
  1. Rode `python scripts/juntar_mudancas.py --versao 0.2.0`: ele junta os arquivos de `mudancas/` e o que estiver em "Não lançado" numa seção `## 0.2.0 · AAAA-MM-DD` do `CHANGELOG.md`, abre um "Não lançado" vazio acima e apaga os arquivos.
  2. Reavalie a maturidade: reveja as notas e as medidas do `MATURIDADE.md` e acrescente uma linha no histórico com o número da versão. Sem ela, o `verificar_site.py` falha.
  3. Junte essa mudança ao `main` por um pull request.
  4. No GitHub, em **Releases → Draft a new release**, crie a tag `v0.1.0` no `main` e cole o trecho do `CHANGELOG.md` como descrição.
- **Repositório público:** desde 22/12/2026 qualquer pessoa pode ler o código e o histórico. Por isso nada entra aqui sem poder ir para a web: senhas e chaves, rascunhos, notas do Obsidian sem aval, dados pessoais sem aval e localização precisa de espécies ameaçadas. A proteção contra senhas e os alertas do Dependabot ficam ligados em **Settings → Advanced Security**. Em repositório público, as GitHub Actions não gastam minutos da conta.
- **Proteção do `main`:** a regra combinada continua: nenhuma IA trabalha direto no `main`, e só a Gabriela junta os pull requests. Com o repositório público, o GitHub também permite travar o `main` de graça, em **Settings → Branches** (issue #35).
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
  - `scripts/verificar_acessibilidade.py` roda o [axe-core](https://github.com/dequelabs/axe-core) em 37 situações (biomas, modos, lugares, páginas da Biblioteca e Meu Quintal) e falha se aparecer um problema crítico, sério ou moderado. Para rodar no computador: `npm install --no-save axe-core@4`, `pip install playwright`, `playwright install chromium` e depois o script.
  - `scripts/tirar_prints.py` fotografa o mapa nos três biomas, de dia e de noite, e no celular, mais a Casinha e as Tarefas do Sítio. `scripts/comparar_prints.py` compara esses prints com os do `main` e diz quais mudaram. O resultado é um comentário no pull request com o resumo e o link para baixar os prints.
  - Os testes da pasta `testes/` conferem os dados de espécies e desenhos (`node --test`), os scripts em Python (`unittest`) e o comportamento do site no navegador (Playwright).
  - Cada pull request também ganha um comentário com o título das issues que ele vai fechar.
- **Workflows do GitHub Actions** (pasta `.github/workflows/`):

  | Workflow | Quando roda | O que faz |
  |---|---|---|
  | `verificar-site.yml` | Pull request e `main` | `verificar_site.py`, a montagem da pasta de publicação e, nos pull requests, o aviso de mudança não registrada em `mudancas/` |
  | `acessibilidade.yml` | Pull request e `main` | Teste de acessibilidade com o axe-core |
  | `qualidade-do-codigo.yml` | Pull request e `main` | Formatação (Prettier) e sintaxe do JavaScript |
  | `testes.yml` | Pull request e `main` | Testes de dados, de scripts e no navegador |
  | `prints.yml` | Pull request | Prints do site, comparados com os do `main` |
  | `issues-citadas.yml` | Pull request | Comenta o título das issues citadas em `Closes #…` |
  | `links.yml` | Toda segunda-feira | Confere os links externos |
  | `preparar-issues.yml` | À mão | Cria as issues das entregas a partir do catálogo |

- **Conferência semanal dos links externos:** toda segunda-feira, o workflow `links.yml` usa o [lychee](https://lychee.cli.rs/) (configurado em `lychee.toml`) para abrir cada link externo do site. Se algum quebrar, ele abre a issue "Links externos quebrados" com a lista.
- **Modelo de pull request:** `.github/pull_request_template.md` traz as partes que todo pull request preenche (o que mudou, por quê, como foi testado, o que falta) e a lista de verificações.
- **VS Code:** `.vscode/settings.json` liga o `git.autofetch`. A barra de baixo mostra quantos commits faltam puxar (↓). Depois de um merge, puxe com `git pull` ou com o botão de sincronizar.
- **Privacidade:** as fontes ficam no próprio site, então nenhuma visita é contada pelo Google. Sem dados pessoais sem aprovação, sem rascunhos privados e sem localização precisa de espécies ameaçadas. As fichas de espécies trazem fonte e status conferido no ICMBio.
- **Código educativo:** cada arquivo começa explicando o que faz, as funções importantes têm uma linha de explicação, e os conceitos estão no `ARQUITETURA.md`.

---

## Roteiro

| Marco | Data | O que entrega |
|---|---|---|
| Prévia pública | 18/12/2026 | Contas protegidas, cópias de segurança, revisão do que é privado e teste completo no computador e no celular |
| Abertura editorial | 21/12/2026 | Primeiros textos, contato, projetos e a primeira carta da newsletter |
| Acervo conectado | 20/03/2027 | Notas aprovadas do Obsidian viram páginas, com teste do Quartz e planejamento do Astro |
| Depois da abertura | 21/06/2027 | Melhorias do mapa e do jogo, domínio, hospedagem, redes e loja |

As issues de cada marco estão em **Issues → Milestones**.

**Decisões pendentes:** onde publicar (GitHub Pro, repositório público ou outra hospedagem). A newsletter se chama Correio da Matilde (decidido em 25/12/2026).

---

## Documentos do repositório

| Arquivo | Para quê |
|---|---|
| [`LICENSE`](LICENSE) | Licença MIT do código |
| [`LICENCA-DO-CONTEUDO.md`](LICENCA-DO-CONTEUDO.md) | Licença CC BY-NC-SA 4.0 dos textos e desenhos, a reserva da Matilde e o que é de outras pessoas |
| [`ARQUITETURA.md`](ARQUITETURA.md) | Guia do código: pastas, conceitos, tarefas comuns e ponte para o Astro |
| [`MATURIDADE.md`](MATURIDADE.md) | Avaliação de maturidade do site: notas por área, medidas e pendências com issue |
| [`AGENTS.md`](AGENTS.md) | Regras para as IAs (Codex e Claude): o que não pode quebrar, verificações e convenções |
| [`BACKLOG.md`](BACKLOG.md) | Como o backlog se divide entre Obsidian e issues, e como sincronizar |
| [`CHANGELOG.md`](CHANGELOG.md) | O que mudou em cada versão |
| `backlog/entregas.json` e `backlog/INVENTARIO.md` | Catálogo das 19 entregas e a origem de cada item na planilha antiga |
| `scripts/verificar_site.py` | Verificação automática do site |
| `scripts/verificar_cores.py` | Confere se a interface usa só as cores da paleta; cor nova escrita à mão só nas ilustrações (chamado pelo `verificar_site.py`) |
| `scripts/medir_cobertura.py` | Mede quanto do JavaScript os testes no navegador usam, arquivo por arquivo, com a cobertura do próprio Chromium; `--meta` falha abaixo de uma porcentagem (no GitHub, meta de 90%) |
| `scripts/verificar_acessibilidade.py` | Teste de acessibilidade com o axe-core, nos três biomas e nos dois modos |
| `scripts/sincronizar_backlog.py` | Sincronização entre o Obsidian e as issues |
| `scripts/preparar_issues.py` | Cria as issues das entregas a partir do catálogo (usado pela automação "Preparar Issues do Jardim") |
| `scripts/verificar_documentacao.py` | Confere se a documentação acompanha o código: mapa dos arquivos, cabeçalhos, este README, maturidade por versão e mudança registrada |
| `scripts/juntar_blocos_svg.py` | Na versão publicada, junta os retângulos de mesma cor dos desenhos das cenas num `<path>` só (#88); usado pelo `montar_publicacao.py` |
| `scripts/juntar_mudancas.py` | Mostra as mudanças ainda não lançadas e, ao lançar uma versão, leva os arquivos de `mudancas/` para o `CHANGELOG.md` |
| `scripts/tirar_prints.py` e `scripts/comparar_prints.py` | Prints do site em várias situações e a comparação com os do `main` |
| `scripts/gerar_biblioteca.py` e `scripts/obsidian_para_site.py` | Levam conteúdo aprovado do Obsidian para o site |
| `scripts/versoes_do_manuscrito.py` | Guarda no Obsidian as versões do Manuscrito da Matilde |
| `scripts/espelhar_site.py` e `scripts/exportar_especies.mjs` | Espelho do site no Obsidian (pasta `Sítio Tapiti`): uma nota por endereço, para revisar o conteúdo |
| `scripts/gerar_revisao.py` e `dev/revisao.json` | Status de revisão das notas (não visto, em revisão, revisado em…), mostrado só na versão dev |
| `scripts/montar_publicacao.py` | Monta a pasta `publico/` só com o que vai para a web (a Cloudflare Pages publica essa pasta) |
| `scripts/paginas_dos_lugares.py` | Na versão publicada, dá página e endereço próprios a cada lugar, como `/estufa/`, e monta o `busca.json`; usado pelo `montar_publicacao.py` |
| `scripts/limpar_futuros.py` | Na versão publicada, deixa os lugares futuros só com título, selo e resumo |
| `_headers` | Cabeçalhos de segurança (CSP) e de cache que a Cloudflare Pages manda com cada página |
| `meu-quintal/` | Meu Quintal, em andamento, em quatro páginas próprias: Hoje (canteiros e Tempo de Cultivo), Colheitas (metas, pomar, cactos e Projeto do ano), Cesta (resultados de cada estação) e Ajustes (cópia e planilha). Scripts em `js/meu-quintal/` |
| `assets/modelos/` | A planilha modelo do Meu Quintal e o código que liga a planilha do Google da pessoa ao site |
| `404.html` e `robots.txt` | Página para endereços que não existem e o que os buscadores podem ler |
| `bastidores/guia-de-estilo.html` | Guia de estilo interno, fora do menu: cada peça do site de dia e de noite |
| `bastidores/kit-de-pixel-art.html` | Kit de pixel art, fora do menu: regras, tamanho do pixel por tipo, personagens, paleta e moldes em grade (`bastidores/kit/`) |
| `testes/` | Testes automáticos: dados (`*.test.mjs`), scripts (`test_*.py`) e navegador (`navegador/`) |

---

## Licença

O Sítio tem duas licenças, decididas pela Gabriela em 30/12/2026 (#171):

- **Código** (HTML, CSS, JavaScript, scripts e testes): [licença MIT](LICENSE). Pode usar, mudar e copiar, até para fazer o seu próprio jardim, mantendo o aviso de autoria.
- **Conteúdo** (textos, fichas, histórias dos outros moradores e desenhos provisórios): [CC BY-NC-SA 4.0](LICENCA-DO-CONTEUDO.md). Pode copiar e adaptar com crédito, sem uso comercial e com a mesma licença.
- **Matilde** (nome, histórias, desenhos, Toca e Biblioteca da Matilde): todos os direitos reservados. Ela não entra em nenhuma das duas licenças.

O que é de outras pessoas, como as fontes, as gravações de aves, as obras citadas na Biblioteca da Matilde e o retrato feito por Paulo (Kiyorox), continua com a licença de quem fez. A lista está em [`LICENCA-DO-CONTEUDO.md`](LICENCA-DO-CONTEUDO.md).
