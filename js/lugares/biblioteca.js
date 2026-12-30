/**
 * Biblioteca por dentro
 * ---------------------
 * Põe na estante da cena da Biblioteca (assets/cenas/biblioteca.svg) os livros de
 * js/dados/livros.js, com a cor da lombada e o número. Cada livro é um botão: abre a ficha
 * (<dialog id="ficha-livro">) com a lista dos textos.
 *
 * Os livros ficam a 26 unidades um do outro (16 de largura e 10 de folga): assim cada um
 * tem área de toque suficiente (WCAG 2.2, tamanho do alvo, pelo espaçamento).
 * Embaixo da cena, a mesma lista fica em texto (#livros-em-lista), para quem lê sem a cena.
 */

import { livros } from '../dados/livros.js';
import { botaoSvg } from '../especies/desenho-pixel.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Um elemento SVG com atributos. */
function el(nome, atributos) {
  const elemento = document.createElementNS(SVG, nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  return elemento;
}

/** O desenho de um livro em pé: lombada colorida, faixas claras e o número. */
function desenhoDoLivro(livro, n) {
  const numero = el('text', {
    x: 8,
    y: 17,
    'text-anchor': 'middle',
    'font-size': 7,
    'font-family': 'sans-serif',
    'font-weight': 700,
    fill: '#fff4d6',
  });
  numero.textContent = n;
  return [
    el('rect', { class: 'livro-fundo', x: -5, y: -2, width: 26, height: 32, fill: 'transparent' }),
    el('rect', { x: 0, y: 0, width: 16, height: 28, fill: livro.cor }),
    el('rect', { x: 0, y: 0, width: 16, height: 1, fill: '#fff4d6', opacity: '.35' }),
    el('rect', { x: 0, y: 4, width: 16, height: 2, fill: '#fff4d6', opacity: '.55' }),
    el('rect', { x: 0, y: 22, width: 16, height: 2, fill: '#fff4d6', opacity: '.55' }),
    el('rect', { x: 14, y: 0, width: 2, height: 28, fill: '#00000033' }),
    numero,
  ];
}

/** Os textos de um livro, como itens de lista (com link, quando houver). */
function itensDoLivro(livro) {
  return livro.textos.map(({ nome, link }) => {
    const item = document.createElement('li');
    if (!link) item.textContent = nome;
    else item.append(Object.assign(document.createElement('a'), { href: link, textContent: nome }));
    return item;
  });
}

/** Preenche e abre a ficha de um livro. */
function abrirLivro(livro, botao) {
  const ficha = document.getElementById('ficha-livro');
  if (!ficha) return;
  document.getElementById('ficha-livro-titulo').textContent = livro.titulo;
  document.getElementById('ficha-livro-sobre').textContent = livro.sobre;
  document.getElementById('ficha-livro-textos').replaceChildren(...itensDoLivro(livro));
  ficha.addEventListener('close', () => botao.focus(), { once: true });
  ficha.showModal();
}

/** A lista em texto, embaixo da cena: um livro por item, com os textos dentro. */
function listaEmTexto() {
  const lugar = document.getElementById('livros-em-lista');
  if (!lugar) return;
  lugar.replaceChildren(
    ...livros.map((livro) => {
      const detalhes = document.createElement('details');
      const resumo = document.createElement('summary');
      resumo.textContent = livro.titulo;
      const lista = document.createElement('ul');
      lista.append(...itensDoLivro(livro));
      detalhes.append(resumo, lista);
      return detalhes;
    })
  );
}

export function iniciarBiblioteca() {
  listaEmTexto();
  const estante = document.getElementById('biblioteca-livros');
  if (!estante) return;
  // Três prateleiras de cinco livros; cada livro fica em pé no fundo do seu nicho.
  const prateleiras = [28, 66, 104];
  estante.replaceChildren(
    ...livros.slice(0, 15).map((livro, i) =>
      botaoSvg({
        classe: 'livro-parte',
        x: 162 + (i % 5) * 26,
        y: prateleiras[Math.floor(i / 5)],
        rotulo: `Livro ${i + 1}: ${livro.titulo}. Abrir a lista de textos.`,
        titulo: livro.titulo,
        conteudo: desenhoDoLivro(livro, i + 1),
        abrir: (botao) => abrirLivro(livro, botao),
      })
    )
  );
}
