# Maturidade do Sítio

Avaliação de como o site está em oito áreas, com uma nota de 1 a 5 para cada uma. Cada pendência tem uma issue e uma nota no backlog do Obsidian (tag `sitio/maturidade`). Assim, a avaliação avança junto com o trabalho.

**Última avaliação:** 05/12/2026 · **Nota média:** 3,0 de 5 ("definido") · **Medidas e pendências conferidas em:** 11/12/2026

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
| Acessibilidade | 4 | Teste automático em 21 situações e cuidado com movimento, som e contraste. O título principal (`<h1>`) é invisível e lido só pelos leitores de tela. Falta testar com leitor de tela. |
| Boas práticas de programação | 4 | Módulos, comentários, Prettier, fluxo de branches e pull requests. Alguns arquivos grandes demais. |
| Peso e desempenho | 3 | 870 KB e primeira pintura em 0,55 s. São 9.086 elementos na página e ainda não há compressão. |
| Segurança e privacidade | 3 | Sem rastreadores nem serviços de fora, e há verificação de segredos. A CSP e os cabeçalhos de segurança estão prontos no `_headers` e passam a valer quando o site for para a Cloudflare. |
| Navegabilidade e UX | 3 | Cinco caminhos até cada lugar. O caminho pelo teclado é longo e há lugares "em breve". |
| Padronização e design | 3 | Botões, pontos clicáveis e fontes seguem um padrão. A interface usa uma paleta em variáveis, com versão de dia e de noite; as cores escritas à mão ficaram nas ilustrações. Há um guia de estilo interno. |
| Infraestrutura e publicação | 2 | Repositório público, com proteção contra senhas e alertas do Dependabot. Publicação suspensa. Hospedagem e domínio ainda não foram escolhidos. |
| Qualidade dos testes | 2 | Há verificações de estrutura e de acessibilidade. Nada testa o comportamento do código nem os dados. |

## Medidas

Medidas de 11/12/2026, na versão publicada (pasta `publico/`, montada por `scripts/montar_publicacao.py`), servida localmente e aberta no Chromium (Playwright). A compressão só existe na hospedagem; o peso comprimido é uma estimativa com gzip.

| Medida | Valor | Meta |
| --- | --- | --- |
| Peso da página inicial, sem compressão | 874 KB em 83 arquivos (cerca de 314 KB comprimido) | até 1 MB |
| Primeira pintura, conexão rápida | 0,5 s | até 1,8 s |
| Primeira pintura, 3G lento e processador 4× mais lento | 5,1 s sem compressão, com cache desligado (400 kbit/s e 400 ms de latência). Em 05/12, 1,9 s, medido de outro jeito. Medir de novo no ar, agora com compressão Brotli | até 1,8 s |
| Elementos na página | 8.900 (6.982 retângulos de SVG) | até 2.000 |
| Maior arquivo | `mapa.svg`, 260 KB | — |
| Cores escritas à mão no CSS | 341 diferentes, quase todas das ilustrações (eram 389); paleta com 19 cores, cada uma de dia e de noite | interface toda na paleta |
| `!important` no CSS | 0 (eram 6 em 05/12) | 0 |
| Maior arquivo de JavaScript (sem contar os dados) | `banho-de-mangueira.js`, 617 linhas (eram 1.491 em 05/12) | até 600 linhas |
| `<h1>` na página | 1 (invisível, só para leitores de tela) | 1 |
| Situações no teste de acessibilidade | 25, sem nenhum problema; desde 11/12, o teste falha também com problemas moderados | sem problemas moderados também (atingida) |

## Pendências por área

### Infraestrutura e publicação

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| Escolher hospedagem e domínio (hospedagem feita: Cloudflare Pages; o registro do domínio virou a #191) | #17 | P1 |
| Registrar o domínio do Sítio | #191 | P1 |
| ~~Criar a página 404 e o robots.txt~~ (feito) | #94 | P1 |
| ~~Proteger as contas e testar uma cópia de segurança~~ (feito em 18/12/2026) | #1 | P0 |
| ~~Ver cada pull request numa prévia no navegador~~ (feito: prévia de cada branch na Cloudflare Pages) | #111 | P3 |
| ~~Configurar a Cloudflare Pages~~ (feito: projeto `sitio-tapiti`, no ar desde 18/12/2026) | #17 | P1 |

### Peso e desempenho

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Ligar compressão e cache na hospedagem~~ (conferido no ar em 18/12/2026: HTML, CSS, JS e SVG chegam em Brotli; fontes e ícones ficam 30 dias no navegador; HTML, CSS, JS e desenhos são guardados e reconferidos a cada visita) | #102 | P1 |
| Aliviar o mapa juntando os retângulos de cada cor | #88 | P2 |
| ~~Carregar o jogo só quando o Quintal for aberto~~ (feito em 23/12/2026: os 65 KB de `js/jogo/` só são baixados quando o Quintal aparece) | #90 | P2 |
| Meta de desempenho na verificação automática | #103 | P3 |

### Segurança e privacidade

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Configurar a CSP e os cabeçalhos de segurança~~ (conferido no ar em 18/12/2026: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy e Permissions-Policy em todas as páginas, sem bloqueios no console; a gravação do xeno-canto toca) | #93 | P1 |
| Revisar o que fica privado e o que pode ir para a web (Escritório e lista do que é publicado feitos; faltam acessos, créditos e fontes) | #2 | P0 |

### Navegabilidade e UX

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Validar a prévia no celular e no computador, observando pessoas usando o site~~ (feito) | #4 | P1 |
| Caminho mais curto pelo teclado no mapa | #89 | P2 |
| ~~Decidir o que mostrar nos lugares em breve~~ (feito: selo "em breve", placa tracejada, desenho com menos cor e só o resumo na versão publicada) | #96 | P2 |
| ~~Planejar a migração para o Astro, com endereço próprio para cada lugar~~ (plano feito) | #14 | P3 |

### Acessibilidade

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Devolver o título principal (`<h1>`) à página~~ (feito) | #97 | P1 |
| ~~Incluir as regras moderadas no teste de acessibilidade~~ (feito) | #99 | P1 |
| Testar o site com leitor de tela | #106 | P2 |
| ~~Jogar o Banho de Mangueira só pelo teclado~~ (feito em 23/12/2026: teclas escritas no Quintal, descrição da cena e aviso de onde está a mira; falta o teste com leitor de tela, na #106) | #100 | P2 |

### Padronização e design

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Juntar as cores do site numa paleta em variáveis~~ (feito) | #101 | P2 |
| ~~Tirar os remendos de especificidade do CSS~~ (feito) | #110 | P3 |
| ~~Criar um guia de estilo interno~~ (feito) | #95 | P3 |
| Ilustrações definitivas, feitas por um artista | #16 (item da entrega JD-15) | P4 |

### Boas práticas de programação

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Dividir o jogo Banho de Mangueira em módulos~~ (feito) | #37 | P3 |
| ~~Dividir o `especies.js` em módulos~~ (feito) | #98 | P3 |
| Gerar as fichas de espécies a partir do Obsidian | #68 | P3 |
| ~~Conferir as issues citadas nos pull requests~~ (feito) | #92 | P3 |

### Qualidade dos testes

| Pendência | Issue | Prioridade |
| --- | --- | --- |
| ~~Testar os dados de espécies e desenhos~~ (feito) | #107 | P1 |
| ~~Prettier e checagem de sintaxe no GitHub Actions~~ (feito) | #104 | P1 |
| ~~Testes de comportamento com o Playwright~~ (feito) | #109 | P2 |
| ~~Testar os scripts em Python~~ (feito) | #108 | P2 |
| ~~Comparar prints para achar mudanças sem querer~~ (feito) | #91 | P3 |

## Como manter esta avaliação em dia

1. **Ao fechar uma issue desta lista**, o pull request atualiza a linha da pendência (riscando-a ou tirando-a) e, se for o caso, a medida correspondente. Cada uma dessas issues já traz esse passo no checklist.
2. **Pendência nova** encontrada no caminho vira uma nota no backlog do Obsidian com a tag `sitio/maturidade` e a propriedade `area_maturidade`, e entra aqui com o número da issue. A issue nasce com o prefixo da área no título (por exemplo, `[Testes]`) e o rótulo `área: …`, o que permite filtrar as issues de cada área no GitHub. Para criar a issue, rode `scripts/sincronizar_backlog.py --criar`.
3. **A cada versão nova do CHANGELOG**, as notas e as medidas são revistas e uma linha entra no histórico abaixo, com o número da versão na coluna "Versão". O `verificar_site.py` falha enquanto a versão mais nova do CHANGELOG não tiver essa linha. Uma nota só sobe quando todas as pendências P1 e P2 da área estiverem resolvidas.

## Histórico

| Data | Versão | Média | Infra | Peso | Segurança | Navegação | Acessibilidade | Design | Programação | Testes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 05/12/2026 | Não lançado (depois da 0.1.0) | 3,0 | 2 | 3 | 3 | 3 | 4 | 3 | 4 | 2 |
