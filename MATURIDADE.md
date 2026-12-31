# Maturidade do Sítio

Avaliação de como o site está em oito áreas, com uma nota de 1 a 5 para cada uma. Cada pendência tem uma issue e uma nota no backlog do Obsidian (tag `sitio/maturidade`). Assim, a avaliação avança junto com o trabalho.

**Última avaliação:** 30/12/2026 (só Testes; as outras áreas, em 23/12) · **Nota média:** 3,5 de 5 ("definido") · **Medidas e pendências conferidas em:** 23/12/2026

## Escala

| Nota | Nível | O que quer dizer |
| --- | --- | --- |
| 1 | Inicial | Feito caso a caso, sem regra |
| 2 | Em formação | Algumas regras, aplicadas às vezes |
| 3 | Definido | Regras escritas e seguidas na maior parte do site |
| 4 | Gerenciado | Regras seguidas e conferidas por verificações automáticas |
| 5 | Otimizado | Medido sempre, com metas e melhoria contínua |

## Notas por área

| Área | Nota | Resumo |
| --- | --- | --- |
| Acessibilidade | 4 | Teste automático em 25 situações, sem problemas, inclusive os moderados. Cuidado com movimento, som e contraste; o jogo funciona pelo teclado. Falta testar com leitor de tela. |
| Boas práticas de programação | 4 | Módulos comentados, Prettier, branches e pull requests com 6 verificações obrigatórias, e o tamanho dos arquivos de JavaScript conferido automaticamente (até 600 linhas). |
| Peso e desempenho | 3 | Compressão Brotli e cache no ar, o jogo só é baixado quando o Quintal aparece, e os desenhos juntam os blocos de cada cor num só elemento: a página voltou para menos de 900 KB e caiu de 20 mil para cerca de 5.900 elementos (o mapa, abaixo de 2.000). O peso e o número de elementos são conferidos em cada pull request (#103). |
| Segurança e privacidade | 3 | Sem rastreadores nem serviços de fora. CSP e cabeçalhos de segurança valendo no ar, proteção contra senhas e Dependabot no repositório público. Falta fechar a revisão do que é privado (#2). |
| Navegabilidade e UX | 3 | Cinco caminhos até cada lugar, selo "em breve" e plano de páginas próprias. No teclado, o mapa é uma parada só do Tab, com setas e um atalho para a lista de lugares. |
| Padronização e design | 4 | Pontos clicáveis, cartões de espécie e botões seguem um padrão só, conferido por testes no navegador e comparação de prints. Paleta em variáveis, de dia e de noite, e guia de estilo interno. |
| Infraestrutura e publicação | 2 | No ar na Cloudflare Pages, com prévia de cada branch, `main` protegido por 6 verificações obrigatórias, proteção contra senhas e Dependabot. Falta registrar o domínio (#191), escolha ainda em aberto. |
| Qualidade dos testes | 5 | Verificações de estrutura, dados, scripts, acessibilidade e formatação, 104 testes no navegador (alguns num celular com toque) e comparação de prints, todos obrigatórios para juntar ao `main`. Os testes usam 94,3% do JavaScript, com meta de 90% conferida em cada pull request. |

## Medidas

Medidas de 23/12/2026, na versão publicada (pasta `publico/`, montada por `scripts/montar_publicacao.py`), servida localmente e aberta no Chromium (Playwright). No ar, a Cloudflare comprime em Brotli; o peso comprimido aqui é uma estimativa com gzip.

| Medida | Valor | Meta |
| --- | --- | --- |
| Peso da página inicial, sem compressão | 707 KB, medido em 30/12/2026, com cada lugar em página própria (#244); antes, eram 978 KB. As páginas dos lugares pesam de 486 a 632 KB. Conferido em cada pull request pelo `testes/navegador/test_meta_de_desempenho.py` (#103) | até 1 MB |
| Primeira pintura, conexão rápida | 0,4 s | até 1,8 s |
| Primeira pintura, 3G lento e processador 4× mais lento | Medir de novo no ar, com compressão Brotli (em 11/12, 5,1 s sem compressão) | até 1,8 s |
| Elementos na página | 2.251, sendo 1.960 no mapa (medido em 30/12/2026, depois da #244; em 24/12 eram 5.897) | até 2.000 no mapa (atingida) |
| Maior arquivo | `mapa.svg`, 371 KB no repositório e 136 KB na versão publicada (blocos juntados) | — |
| Cores escritas à mão no CSS | 398 diferentes, quase todas das ilustrações; paleta com 20 variáveis, cada uma de dia e de noite. Na interface, 300 cores antigas em 22 arquivos ficam como dívida conhecida, e o `verificar_cores.py` barra cor nova fora da paleta (24/12/2026, #266) | interface toda na paleta |
| `!important` no CSS | 0 | 0 |
| Maior arquivo de JavaScript (sem contar os dados) | `banho-de-mangueira.js`, 563 linhas (24/12/2026, depois da #267), conferido pelo `verificar_site.py` | até 600 linhas (atingida) |
| `<h1>` na página | 1 (invisível, só para leitores de tela) | 1 |
| Situações no teste de acessibilidade | 95, sem nenhum problema, inclusive moderados | sem problemas moderados (atingida) |
| Testes de comportamento no navegador | 104, obrigatórios para juntar ao `main` (30/12/2026) | — |
| Cobertura do JavaScript nos testes, sem `js/dados/` | 94,3% (30/12/2026), conferida em cada pull request pelo `scripts/medir_cobertura.py` (#264) | pelo menos 90% (atingida) |

## Pendências por área

Cada área tem sempre o caminho até a próxima nota: as pendências P1 e P2 travam a nota atual de subir; as P3 e P4 são o que falta para a nota seguinte.

### Infraestrutura e publicação

**Próxima nota (3):** registrar o domínio (a escolha ainda está em aberto).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| Escolher hospedagem e domínio (hospedagem feita: Cloudflare Pages; o registro do domínio virou a #191) | #17 | P1 |
| Registrar o domínio do Sítio | #191 | P1 |
| ~~Criar a página 404 e o robots.txt~~ (feito) | #94 | P1 |
| ~~Proteger as contas e testar uma cópia de segurança~~ (feito em 18/12/2026) | #1 | P0 |
| ~~Ver cada pull request numa prévia no navegador~~ (feito: prévia de cada branch na Cloudflare Pages) | #111 | P3 |
| ~~Configurar a Cloudflare Pages~~ (feito: projeto `sitio-tapiti`, no ar desde 18/12/2026) | #17 | P1 |

### Peso e desempenho

**Próxima nota (4):** medir de novo no ar, com a compressão Brotli, a primeira pintura no 3G lento. A meta de peso e de elementos já está na verificação automática (#103).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Ligar compressão e cache na hospedagem~~ (conferido no ar em 18/12/2026: HTML, CSS, JS e SVG chegam em Brotli; fontes e ícones ficam 30 dias no navegador; HTML, CSS, JS e desenhos são guardados e reconferidos a cada visita) | #102 | P1 |
| ~~Aliviar o mapa juntando os retângulos de cada cor~~ (feito em 24/12/2026: o mapa tem 1.969 elementos) | #88 | P2 |
| ~~Carregar o jogo só quando o Quintal for aberto~~ (feito em 23/12/2026: os 65 KB de `js/jogo/` só são baixados quando o Quintal aparece) | #90 | P2 |
| ~~Meta de desempenho na verificação automática~~ (feito em 24/12/2026: o teste falha se a página inicial passar de 1 MB ou o mapa de 2.000 elementos) | #103 | P3 |

### Segurança e privacidade

**Próxima nota (4):** fechar a revisão do que é privado (#2).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Configurar a CSP e os cabeçalhos de segurança~~ (conferido no ar em 18/12/2026: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy em todas as páginas, sem bloqueios no console; a gravação do xeno-canto toca) | #93 | P1 |
| Revisar o que fica privado e o que pode ir para a web (Escritório e lista do que é publicado feitos; faltam acessos, créditos e fontes) | #2 | P0 |

### Navegabilidade e UX

**Próxima nota (4):** separar o site em páginas com endereço curto (#244), feito em 30/12/2026. O caminho pelo teclado no mapa (#89) foi resolvido em 24/12/2026.

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Validar a prévia no celular e no computador, observando pessoas usando o site~~ (feito) | #4 | P1 |
| ~~Caminho mais curto pelo teclado no mapa~~ (feito em 24/12/2026: o mapa é uma parada só do Tab, com setas, atalho para a lista de lugares e placas na ordem de leitura) | #89 | P2 |
| ~~Decidir o que mostrar nos lugares em breve~~ (feito: selo "em breve", placa tracejada, desenho com menos cor e só o resumo na versão publicada) | #96 | P2 |
| ~~Planejar a migração para o Astro, com endereço próprio para cada lugar~~ (plano feito) | #14 | P3 |
| ~~Separar o site em páginas com endereço curto~~ (feito em 30/12/2026: cada lugar tem página própria, montada na publicação) | #244 | P3 |

### Acessibilidade

**Próxima nota (5):** testar com leitor de tela (#106) e repetir a rodada a cada versão (#268).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Devolver o título principal (`<h1>`) à página~~ (feito) | #97 | P1 |
| ~~Incluir as regras moderadas no teste de acessibilidade~~ (feito) | #99 | P1 |
| Testar o site com leitor de tela | #106 | P2 |
| ~~Jogar o Banho de Mangueira só pelo teclado~~ (feito em 23/12/2026: teclas escritas no Quintal, descrição da cena e aviso de onde está a mira; falta o teste com leitor de tela, na #106) | #100 | P2 |
| Rodada com leitor de tela a cada versão | #268 | P3 |

### Padronização e design

**Próxima nota (5):** trocar os desenhos provisórios pelas ilustrações definitivas e levar para a paleta as cores antigas da interface. O aviso de cor nova fora da paleta já existe (#266).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Juntar as cores do site numa paleta em variáveis~~ (feito) | #101 | P2 |
| ~~Tirar os remendos de especificidade do CSS~~ (feito) | #110 | P3 |
| ~~Criar um guia de estilo interno~~ (feito) | #95 | P3 |
| ~~Padronizar as miniaturas de espécies~~ (feito em 23/12/2026: o mesmo cartão em todos os lugares) | #242 | P3 |
| ~~Avisar quando entrar cor fora da paleta~~ (feito em 24/12/2026: `scripts/verificar_cores.py`, chamado pelo `verificar_site.py`) | #266 | P3 |
| Ilustrações definitivas, feitas por um artista | #16 (item da entrega JD-15) | P4 |

### Boas práticas de programação

**Próxima nota (5):** as pendências desta área estão todas feitas (a #267 em 24/12/2026). A nota é revista na próxima avaliação, junto com o que ainda faltar para o 5.

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Dividir o jogo Banho de Mangueira em módulos~~ (feito) | #37 | P3 |
| ~~Dividir o `especies.js` em módulos~~ (feito) | #98 | P3 |
| ~~Gerar as fichas de espécies a partir do Obsidian~~ (feito) | #68 | P3 |
| ~~Dividir de novo o Banho de Mangueira e conferir o tamanho dos arquivos~~ (feito em 24/12/2026) | #267 | P3 |
| ~~Conferir as issues citadas nos pull requests~~ (feito) | #92 | P3 |

### Qualidade dos testes

**Nota máxima.** Para manter: a cobertura não pode cair abaixo de 90% (#264), e o percurso no celular, com toque, continua rodando (#265).

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Testar os dados de espécies e desenhos~~ (feito) | #107 | P1 |
| ~~Prettier e checagem de sintaxe no GitHub Actions~~ (feito) | #104 | P1 |
| ~~Testes de comportamento com o Playwright~~ (feito) | #109 | P2 |
| ~~Testar os scripts em Python~~ (feito) | #108 | P2 |
| ~~Comparar prints para achar mudanças sem querer~~ (feito) | #91 | P3 |
| ~~Medir a cobertura dos testes, com uma meta~~ (medida em 25/12/2026; a meta de 90% passou a ser conferida no GitHub em 30/12/2026) | #264 | P3 |
| ~~Rodar o teste de percurso também no tamanho de celular~~ (feito em 25/12/2026) | #265 | P3 |

## Como manter esta avaliação em dia

1. **Ao fechar uma issue desta lista**, o pull request atualiza a linha da pendência (riscando-a ou tirando-a) e, se for o caso, a medida correspondente. Cada uma dessas issues já traz esse passo no checklist.
2. **Toda área tem um caminho até a próxima nota.** Quando a última pendência de uma área é resolvida, a nota é revista e entram as pendências da nota seguinte, cada uma com a sua issue.
3. **Pendência nova** encontrada no caminho vira uma nota no backlog do Obsidian com a tag `sitio/maturidade` e a propriedade `area_maturidade`, e entra aqui com o número da issue. A issue nasce com o prefixo da área no título (por exemplo, `[Testes]`) e o rótulo `área: …`, o que permite filtrar as issues de cada área no GitHub. Para criar a issue, rode `scripts/sincronizar_backlog.py --criar`.
4. **A cada versão nova do CHANGELOG**, as notas e as medidas são revistas e uma linha entra no histórico abaixo, com o número da versão na coluna "Versão". O `verificar_site.py` falha enquanto a versão mais nova do CHANGELOG não tiver essa linha. Uma nota só sobe quando todas as pendências P1 e P2 da área estiverem resolvidas.

## Histórico

| Data | Versão | Média | Infra | Peso | Segurança | Navegação | Acessibilidade | Design | Programação | Testes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 05/12/2026 | Não lançado (depois da 0.1.0) | 3,0 | 2 | 3 | 3 | 3 | 4 | 3 | 4 | 2 |
| 23/12/2026 | Não lançado (revisão pedida pela Gabriela) | 3,4 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 4 |
| 30/12/2026 | Não lançado (cobertura dos testes com meta, #264) | 3,5 | 2 | 3 | 3 | 3 | 4 | 4 | 4 | 5 |
