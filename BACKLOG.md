# Backlog do Jardim

O backlog vive em dois lugares, que se mantêm sincronizados:

| Onde | O que guarda |
|---|---|
| **Obsidian**, pasta `Sítio da Gabriela/Projeto/Backlog` | Uma nota por tarefa ou ideia, com o contexto, os temas e as ligações com os lugares do Sítio. As ideias ficam só aqui. |
| **GitHub Issues**, neste repositório | As tarefas que vão ser feitas, agrupadas em entregas, com checklist, prioridade e marco. É onde o Codex e o Claude pegam trabalho. |

A planilha "Backlog do Jardim" foi a origem dos itens. O [inventário](backlog/INVENTARIO.md) mostra de qual linha dela veio cada um. Ela não é mais atualizada.

## Como as tarefas viram issues

- **Entregas (JD-01 a JD-19):** cada entrega é uma issue com o objetivo, os critérios para concluir e uma checklist de **Tarefas do backlog**. Cada item da checklist corresponde a uma nota do Obsidian. O catálogo das entregas está em [`backlog/entregas.json`](backlog/entregas.json).
- **Tarefas soltas:** uma tarefa que não cabe em nenhuma entrega vira uma issue própria.
- **Ideias:** não viram issue. Quando uma ideia virar tarefa, mude o `tipo` da nota para `tarefa` e rode a sincronização com `--criar`.
- **Tarefas já feitas** antes das issues ficam só no Obsidian, como histórico.

## Rótulos e marcos

| Rótulo | Uso |
|---|---|
| `P0` a `P4` | Prioridade: P0 segurança e privacidade · P1 operação · P2 estrutura · P3 conteúdo e melhorias · P4 ideias futuras |
| `tema: …` | Os mesmos temas (grupos) das notas do Obsidian: mapa, conteúdo, tecnologia, manutenção do site… |
| `fazendo` | Em andamento agora (status "Fazendo" no Obsidian) |
| `engavetado` | Pausado por decisão. A issue fica fechada como "não planejada" |

| Marco | Data | O que significa |
|---|---|---|
| Prévia pública | 18/12/2026 | Site revisado, protegido e testado. A publicação no Pages está suspensa; o repositório fica privado. |
| Abertura editorial | 21/12/2026 | Conteúdo inicial, contato e primeira carta. |
| Acervo conectado | 20/03/2027 | Notas aprovadas do Obsidian viram páginas com endereço estável. |
| Depois da abertura | 21/06/2027 | Melhorias de mapa e jogo, domínio, hospedagem e loja; tarefas soltas. |

Para ver o trabalho por etapa, abra **Issues → Milestones**. Para ver por tema, clique num rótulo.

## Sincronizar o Obsidian e o GitHub

Cada nota de tarefa ligada a uma issue tem três propriedades: `issue` (o endereço), `chave` (um nome curto e fixo, que também aparece escondido na issue) e `sincronizado` (o status da última sincronização). O script [`scripts/sincronizar_backlog.py`](scripts/sincronizar_backlog.py) compara os dois lados com essa última sincronização:

- se só a nota mudou, ele atualiza o GitHub;
- se só o GitHub mudou, ele atualiza a nota;
- se os dois mudaram de jeitos diferentes, ele avisa e não mexe.

| Na nota | No GitHub |
|---|---|
| A fazer | issue aberta (ou item desmarcado na checklist da entrega) |
| Fazendo | issue aberta com o rótulo `fazendo` |
| Feito | issue fechada (ou item marcado na checklist) |
| Engavetado | issue fechada como "não planejada", com o rótulo `engavetado` |

**Para rodar**, no terminal do VS Code, dentro da pasta do repositório:

1. Uma vez só: instale o [GitHub CLI](https://cli.github.com) e rode `gh auth login`.
2. Veja o que mudaria, sem gravar nada:
   ```
   python scripts/sincronizar_backlog.py --cofre "C:/Users/Home/Desktop/obsidian cofre"
   ```
3. Se estiver certo, grave:
   ```
   python scripts/sincronizar_backlog.py --cofre "C:/Users/Home/Desktop/obsidian cofre" --aplicar
   ```
   Acrescente `--criar` para abrir issues para tarefas novas que ainda não têm uma.

Também dá para pedir ao Claude: "sincroniza o backlog".

## Decisões pendentes

- Nome da newsletter (Cesta da Estação ou Colheita do Sítio).
- Onde e quando publicar: GitHub Pro, repositório público ou outra hospedagem.
