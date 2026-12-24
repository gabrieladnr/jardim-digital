/**
 * Biblioteca por dentro
 * ---------------------
 * Põe na estante da cena da Biblioteca (assets/cenas/biblioteca.svg) os 15 livros de
 * Genealogias Críticas do Conhecimento, um por parte, com a cor da lombada e o número da
 * parte (dados em js/dados/genealogias.js). Cada livro é um botão: abre a ficha da parte
 * (<dialog id="ficha-livro">) com os capítulos dela, que ainda estão em preparação.
 *
 * Os livros ficam a 26 unidades um do outro (16 de largura e 10 de folga): assim cada um
 * tem área de toque suficiente (WCAG 2.2, tamanho do alvo, pelo espaçamento).
 * Embaixo da cena, a mesma lista fica em texto (#genealogias-partes), para quem lê sem a cena.
 */

import { TITULO_DA_OBRA, partesDeGenealogias, primeiroCapitulo } from '../dados/genealogias.js';
import { botaoSvg } from '../especies/desenho-pixel.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Um elemento SVG com atributos. */
function el(nome, atributos) {
  const elemento = document.createElementNS(SVG, nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  return elemento;
}

/** O desenho de um livro em pé: lombada colorida, faixas claras e o número da parte. */
function desenhoDoLivro(parte) {
  const numero = el('text', {
    x: 8,
    y: 17,
    'text-anchor': 'middle',
    'font-size': 7,
    'font-family': 'sans-serif',
    'font-weight': 700,
    fill: '#fff4d6',
  });
  numero.textContent = parte.numero;
  return [
    el('rect', { class: 'livro-fundo', x: -5, y: -2, width: 26, height: 32, fill: 'transparent' }),
    el('rect', { x: 0, y: 0, width: 16, height: 28, fill: parte.cor }),
    el('rect', { x: 0, y: 0, width: 16, height: 1, fill: '#fff4d6', opacity: '.35' }),
    el('rect', { x: 0, y: 4, width: 16, height: 2, fill: '#fff4d6', opacity: '.55' }),
    el('rect', { x: 0, y: 22, width: 16, height: 2, fill: '#fff4d6', opacity: '.55' }),
    el('rect', { x: 14, y: 0, width: 2, height: 28, fill: '#00000033' }),
    numero,
  ];
}

/** Preenche e abre a ficha de uma parte, com a lista dos capítulos. */
function abrirParte(parte, botao) {
  const ficha = document.getElementById('ficha-livro');
  if (!ficha) return;
  document.getElementById('ficha-livro-obra').textContent =
    `${TITULO_DA_OBRA} · Parte ${parte.numero}`;
  document.getElementById('ficha-livro-titulo').textContent = parte.titulo;
  const lista = document.getElementById('ficha-livro-capitulos');
  lista.start = primeiroCapitulo(parte.numero);
  lista.replaceChildren(
    ...parte.capitulos.map((capitulo) =>
      Object.assign(document.createElement('li'), { textContent: capitulo })
    )
  );
  ficha.addEventListener('close', () => botao.focus(), { once: true });
  ficha.showModal();
}

/** A lista em texto, embaixo da cena: uma parte por item, com os capítulos dentro. */
function listaEmTexto() {
  const lugar = document.getElementById('genealogias-partes');
  if (!lugar) return;
  lugar.replaceChildren(
    ...partesDeGenealogias.map((parte) => {
      const detalhes = document.createElement('details');
      const resumo = document.createElement('summary');
      resumo.textContent = `Parte ${parte.numero} · ${parte.titulo}`;
      const lista = document.createElement('ol');
      lista.start = primeiroCapitulo(parte.numero);
      lista.append(
        ...parte.capitulos.map((capitulo) =>
          Object.assign(document.createElement('li'), { textContent: capitulo })
        )
      );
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
    ...partesDeGenealogias.map((parte, i) =>
      botaoSvg({
        classe: 'livro-parte',
        x: 162 + (i % 5) * 26,
        y: prateleiras[Math.floor(i / 5)],
        rotulo: `Parte ${parte.numero} de Genealogias: ${parte.titulo}. Abrir a lista de capítulos.`,
        titulo: `Parte ${parte.numero} · ${parte.titulo}`,
        conteudo: desenhoDoLivro(parte),
        abrir: (botao) => abrirParte(parte, botao),
      })
    )
  );
}
