# Mudanças

O formato segue [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/). As versões seguem [versionamento semântico](https://semver.org/lang/pt-BR/).

## Não lançado

### Bastidores
- Backlog organizado em issues: 19 entregas com checklist das tarefas do Obsidian, 9 tarefas soltas, rótulos de prioridade (P0–P4), tema, `fazendo` e `engavetado`, e quatro marcos.
- `scripts/sincronizar_backlog.py` mantém o status das tarefas igual no Obsidian e no GitHub.

### Mudado
- O código saiu do arquivo único e foi organizado em pastas: `css/` (25 arquivos por assunto, importados em ordem por `css/main.css`), `js/` (módulos ES com ponto de partida em `js/main.js`), `js/dados/especies.js` e `assets/cenas/` (mapa, Estufa, Casinha, Toca e Mural em SVG). O site continua com a mesma aparência e o mesmo comportamento.
- O site agora precisa ser aberto por um servidor local (veja o README).
- Código formatado com o Prettier e comentado para estudo; novo guia `ARQUITETURA.md`.
- `scripts/verificar_site.py` passou a conferir também as cenas SVG e os arquivos pedidos pelo HTML e pelo CSS.

### Adicionado
- Estrutura do repositório: README, AGENTS.md, CHANGELOG, modelos de issue, verificação automática do site e automação para criar as issues do backlog.
- `.editorconfig`, `.gitattributes` e `.prettierrc.json` para manter o estilo do código.

## 0.1.0 · 2026-12-03

### Adicionado
- Primeira versão do site no repositório: mapa com cinco cantos e três biomas, modos Diurno e Noturno, cenas internas (Casinha, Estufa, Mural, toca da Matilde), corujas noturnas no Poleiro e o Quintal da Matilde como jogo Banho de Mangueira.
