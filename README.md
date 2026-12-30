# Modelo do Sítio

Um modelo para você ter o seu jardim digital: um sítio em pixel art, com um mapa que muda conforme o bioma (Caatinga, Cerrado ou Mata Atlântica) e a hora do dia. Cada lugar do mapa guarda um tipo de conteúdo seu.

Ele vem do [Sítio Tapiti](https://sitio-tapiti.pages.dev) e não precisa de instalação: é HTML, CSS e JavaScript puros.

**Já vem pronto:** o mapa, a brincadeira Banho de Mangueira, o caderno de achados, as fichas das espécies com fonte, o modo noturno e a navegação por teclado.
**Você põe:** o seu nome, o personagem que cuida do sítio e os seus textos.

## 1. Copie

- **Sem usar o Git:** baixe o [.zip do modelo](https://github.com/gabrieladnr/jardim-digital/archive/refs/heads/modelo.zip) e descompacte.
- **Com o Git:** `git clone --single-branch --branch modelo https://github.com/gabrieladnr/jardim-digital.git meu-sitio`

## 2. Abra no computador

O site precisa de um servidor local, um programinha que entrega as páginas ao navegador. Abrir o `index.html` com dois cliques não funciona. Escolha um jeito:

- **VS Code:** instale a extensão Live Server, abra a pasta e clique em “Go Live”.
- **Python:** na pasta do site, rode `python -m http.server` e abra `http://localhost:8000`.

A página **Comece aqui**, no menu, tem um formulário: você preenche, vê o resultado na hora e baixa o arquivo `meu-sitio.js` pronto, para pôr na pasta `js/dados`.

## 3. Deixe com a sua cara

| O que mudar                                                                                           | Onde                             |
| ----------------------------------------------------------------------------------------------------- | -------------------------------- |
| Nome do sítio, seu nome, e-mail, personagem, morada, o que aparece no sítio, datas e nomes dos bichos | `js/dados/meu-sitio.js`          |
| Textos dos lugares (procure por “Texto de exemplo”)                                                   | `index.html`                     |
| Livros da Biblioteca                                                                                  | `js/dados/livros.js`             |
| Tarefas da Casinha                                                                                    | `js/dados/tarefas.js`            |
| Seu retrato na parede da Casinha                                                                      | `assets/imagens/retrato.svg`     |
| Ícone da aba                                                                                          | `assets/icones/` e `favicon.ico` |
| Cores                                                                                                 | `css/base/paleta.css`            |
| Título e descrição para buscadores                                                                    | começo do `index.html`           |

Leia também os **Termos de uso** e a **Política de privacidade**, no fim do `index.html`: são exemplos e precisam combinar com o seu site.

**Morada:** cada personagem tem uma casa no mapa. Escolha entre água, terra e toca, conforme o bicho, ou pinte a sua no quadriculado do "Comece aqui".

**Personagens:** gato-do-mato, cachorro-do-mato, tamanduá-bandeira, jacaré-de-papo-amarelo, sapo-cururu, cágado-de-barbicha e jaçanã. Todos vivem nos três biomas do mapa. Para criar o seu, siga as instruções no começo de `js/dados/personagens.js`.

Para conferir se nada quebrou: `python scripts/verificar_site.py`.

## 4. Publique

**GitHub Pages (grátis):** crie um repositório público, envie os arquivos e, em _Settings → Pages_, escolha a branch `main` e a pasta `/ (root)`. O endereço fica `seu-usuario.github.io/nome-do-repositorio`.
A página de erro (`404.html`) espera o site na raiz do endereço. Para ela aparecer inteira no GitHub Pages, chame o repositório de `seu-usuario.github.io` ou use um domínio seu.

**Cloudflare Pages (grátis):** ligue o repositório e use `python3 scripts/montar_publicacao.py` como comando de build e `publico` como pasta de saída. Esse caminho deixa os desenhos mais leves e liga a política de segurança do `_headers`.

Quando o sítio estiver pronto para visitas, troque `mostrarComeceAqui` para `false`.

## Como os arquivos se organizam

- `index.html`: o conteúdo. Cada lugar é um `<section class="card" id="…">`.
- `assets/cenas/`: os desenhos do mapa e dos lugares por dentro (SVG).
- `assets/personagens/`: os bichos que podem cuidar do sítio.
- `meu-quintal/`: a página de hábitos, tarefas e estudo, com os scripts em `js/meu-quintal/`.
- `assets/modelos/`: a planilha modelo do Meu Quintal e o código que a liga ao site.
- `css/`: o visual. O `main.css` importa os outros.
- `js/`: o que se mexe. O `main.js` liga os módulos: `mapa/`, `lugares/`, `especies/`, `jogo/`, `tema/` e `dados/` (só informações, fácil de editar).
- `scripts/`: conferência e publicação.

## Licenças e créditos

- **Código:** [MIT](LICENSE).
- **Fichas, textos e desenhos do modelo:** [CC BY-NC-SA 4.0](LICENCA-DO-CONTEUDO.md), com crédito, sem uso comercial e com a mesma licença.
- **O que você criar é seu.** Mantenha o crédito ao Sítio Tapiti no rodapé.
- A Matilde, personagem do Sítio Tapiti, não faz parte do modelo.
