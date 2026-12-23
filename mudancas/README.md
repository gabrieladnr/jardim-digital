# Mudanças ainda não lançadas

Cada pull request que muda algo **para quem visita o Sítio** cria aqui um arquivo pequeno, em vez de editar o `CHANGELOG.md`. Assim, dois pull requests abertos ao mesmo tempo nunca mexem no mesmo trecho, e o GitHub não marca conflito.

## Como criar

- **Nome do arquivo:** o número da issue (ou do pull request) e duas ou três palavras, com hífens: `272-nomes-das-galinhas.md`. Sem issue, use só as palavras: `divisoes-do-canteiro.md`.
- **Conteúdo:** uma ou mais linhas no formato do CHANGELOG, começando com `- `:

  ```markdown
  - Galinheiro: as galinhas comuns agora são Mary, Jane e Pipeta.
  ```

Mudança só interna (testes, documentação, organização do código) não precisa de arquivo.

## Na hora de lançar uma versão

O script `scripts/juntar_mudancas.py` leva todos os arquivos desta pasta para o `CHANGELOG.md` e apaga os arquivos:

```bash
python scripts/juntar_mudancas.py                    # só mostra o que ainda não foi lançado
python scripts/juntar_mudancas.py --versao 0.2.0     # cria "## 0.2.0 · data de hoje" no CHANGELOG
```

As linhas que ainda estão em "Não lançado", no `CHANGELOG.md`, entram na versão junto com as desta pasta. Depois, siga os outros passos de "Marcos e versões", no `README.md`.
