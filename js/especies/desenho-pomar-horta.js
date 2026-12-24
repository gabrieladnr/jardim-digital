/**
 * Desenhos do Pomar e da Horta
 * ----------------------------
 * Funções auxiliares que desenham, em SVG, a árvore do Pomar e a fileira da Horta.
 * São usadas pelos marcadores do mapa (js/especies/especies.js) e pelos cartões das
 * páginas do Pomar e da Horta (js/especies/pomar-e-horta.js).
 *
 * - A árvore é o mesmo desenho das árvores antigas do Pomar, para todas as frutíferas:
 *   muda a cor da fruta (o último campo da ficha) e, em algumas espécies, a forma
 *   (`formasDasFrutas`, em js/dados/pomar-e-horta.js).
 * - A fileira é um canteiro de terra com uma plaquinha e quatro miniaturas da hortaliça
 *   (`miniaturasDaHorta`, no mesmo arquivo de dados).
 * - A fileira deitada é a do Canteiro de Ervas (#204): o mesmo canteiro, só que na horizontal,
 *   com as miniaturas lado a lado (`miniaturasDasErvas`, em js/dados/canteiro-de-ervas.js).
 * As folhas e a terra têm classes (copa-1, copa-2, copa-3, fileira-terra) para o CSS
 * trocar as cores conforme o bioma (css/temas/detalhes-do-mapa.css).
 * Este arquivo só exporta funções: não tem `iniciar…()`, porque não age sozinho na página.
 */

import { juntarBlocos } from './desenho-pixel.js';

const SVG = 'http://www.w3.org/2000/svg';

/** Cria um elemento SVG com os atributos dados. */
function elemento(nome, atributos) {
  const el = document.createElementNS(SVG, nome);
  for (const [chave, valor] of Object.entries(atributos)) el.setAttribute(chave, valor);
  return el;
}

/** Junta os blocos de cada grupo do desenho em paths, um por cor (#88), e devolve o svg. */
function aliviar(svg) {
  for (const grupo of svg.querySelectorAll('g')) juntarBlocos(grupo);
  return svg;
}

/** Um <svg> vazio, decorativo e com pixels nítidos, com um <g> para os desenhos dentro. */
function svgVazio(largura, altura) {
  const svg = elemento('svg', {
    viewBox: `0 0 ${largura} ${altura}`,
    'shape-rendering': 'crispEdges',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  // Os blocos ficam dentro de um <g>: o CSS do mapa pinta o primeiro <rect> solto de cada SVG com a cor do chão.
  const grupo = elemento('g', {});
  svg.append(grupo);
  return [svg, grupo];
}

/** Mistura a cor com branco, para o brilho da fruta. `quanto` vai de 0 a 1. */
function clarear(cor, quanto = 0.45) {
  const n = parseInt(cor.slice(1), 16);
  const canal = (deslocamento) => {
    const valor = (n >> deslocamento) & 255;
    return Math.round(valor + (255 - valor) * quanto);
  };
  return `rgb(${canal(16)} ${canal(8)} ${canal(0)})`;
}

/** Retângulo de um pixel ou mais: atalho para os desenhos abaixo. */
const bloco = (x, y, width, height, fill, classe) =>
  elemento('rect', { x, y, width, height, fill, ...(classe ? { class: classe } : {}) });

/** As frutas de cada forma, em cima da copa (ou do tronco, na jabuticaba). */
function frutas(forma, cor) {
  const brilho = clarear(cor);
  const cabinho = '#5a5030';
  if (forma === 'cacho') {
    // Palmeiras: dois cachos de frutinhas pendurados debaixo da copa.
    return [
      [11, 38],
      [35, 36],
    ].flatMap(([x, y]) => [
      bloco(x + 4, y - 4, 2, 4, cabinho),
      ...[0, 4, 8].flatMap((dx) => [0, 4, 8].map((dy) => bloco(x + dx, y + dy, 3, 3, cor))),
      bloco(x + 1, y + 1, 1, 1, brilho),
    ]);
  }
  if (forma === 'tronco') {
    // Jabuticaba: as frutas nascem grudadas no tronco e nos galhos grossos.
    return [
      [21, 50],
      [29, 55],
      [22, 61],
      [30, 66],
      [23, 72],
      [14, 42],
      [38, 40],
    ].flatMap(([x, y]) => [bloco(x, y, 5, 5, cor), bloco(x + 1, y + 1, 2, 2, brilho)]);
  }
  if (forma === 'vagem') {
    // Jatobá: vagens compridas e duras penduradas na copa.
    return [
      [11, 36],
      [36, 33],
      [47, 42],
    ].flatMap(([x, y]) => [
      bloco(x + 2, y - 3, 2, 3, cabinho),
      bloco(x, y, 6, 13, cor),
      bloco(x + 1, y + 1, 2, 10, brilho),
    ]);
  }
  if (forma === 'pendente') {
    // Caju: o pseudofruto carnudo com a castanha pendurada embaixo.
    return [
      [10, 31],
      [37, 27],
      [46, 43],
    ].flatMap(([x, y]) => [
      bloco(x + 3, y - 3, 2, 3, cabinho),
      bloco(x, y, 8, 9, cor),
      bloco(x + 1, y + 1, 3, 3, brilho),
      bloco(x + 2, y + 9, 4, 3, '#8a7a5a'),
    ]);
  }
  // Redonda: as quatro frutas das árvores antigas do Pomar.
  return [
    [10, 31],
    [37, 27],
    [23, 46],
    [46, 43],
  ].flatMap(([x, y]) => [
    bloco(x, y, 8, 8, cor),
    bloco(x + 1, y + 1, 3, 3, brilho),
    bloco(x + 3, y - 3, 2, 3, cabinho),
  ]);
}

/**
 * Desenha a árvore do Pomar (60 × 88): chão, tronco com brilho, copa em três verdes e as
 * frutas na cor da espécie. É o desenho das árvores antigas do Pomar, só que pequeno.
 */
export function desenharArvore(cor, forma = 'redonda') {
  const [svg, g] = svgVazio(60, 88);
  g.append(
    bloco(4, 81, 48, 6, '#819c58'),
    bloco(22, 46, 11, 34, '#80593d'),
    bloco(25, 51, 3, 25, '#ad7a4e'),
    elemento('path', {
      d: 'M0 48v-28h10v-12h35v7h13v28h-7v10h-39v-5z',
      fill: '#416d43',
      class: 'copa-1',
    }),
    bloco(6, 22, 39, 21, '#598749', 'copa-2'),
    bloco(15, 14, 22, 10, '#719954', 'copa-3'),
    ...frutas(forma, cor)
  );
  return aliviar(svg);
}

/** Desenha uma miniatura de 8 × 12 (js/dados/pomar-e-horta.js) dentro de um grupo, na posição dada. */
function miniatura(desenho, x0, y0) {
  const grupo = elemento('g', { transform: `translate(${x0} ${y0})` });
  grupo.append(...blocosDaMiniatura(desenho, 0, 0));
  return grupo;
}

/** Os blocos de uma miniatura, já no lugar (x0, y0), sem grupo próprio: várias miniaturas
 * num grupo só deixam o juntarBlocos() unir as cores iguais de todas e aliviam o mapa. */
function blocosDaMiniatura({ cores, linhas }, x0, y0) {
  const blocos = [];
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length;) {
      const letra = linha[x];
      let fim = x + 1;
      while (linha[fim] === letra) fim++;
      if (letra !== '.') blocos.push(bloco(x0 + x, y0 + y, fim - x, 1, cores[letra]));
      x = fim;
    }
  });
  return blocos;
}

/**
 * Desenha uma fileira da Horta (22 × 80): plaquinha com a cor da hortaliça, estaca,
 * canteiro de terra e quatro miniaturas da hortaliça, uma embaixo da outra.
 */
export function desenharFileira(desenho, cor) {
  const [svg, g] = svgVazio(22, 80);
  g.append(
    bloco(10, 5, 2, 6, '#8a6a45'),
    bloco(3, 0, 16, 6, '#e9d4a6'),
    bloco(5, 2, 12, 2, cor),
    bloco(0, 10, 22, 70, '#77503a', 'fileira-terra'),
    // Leira um pouco mais alta que o canteiro: borda clara em cima e sombra à direita e embaixo.
    bloco(0, 10, 22, 1, '#9a6e4e'),
    bloco(20, 11, 2, 69, '#5a3c2a'),
    bloco(0, 78, 22, 2, '#5a3c2a'),
    ...[12, 29, 46, 63].map((y) => miniatura(desenho, 7, y))
  );
  return aliviar(svg);
}

/**
 * Desenha uma fileira deitada do Canteiro de Ervas (64 × 14): plaquinha com a cor da erva
 * à esquerda, terra e quatro miniaturas lado a lado. É a fileira da Horta girada. A fileira
 * é mais baixa que o espaço entre uma e outra (23 unidades), então sobra uma faixa da terra
 * escura do canteiro entre elas: as divisões, como entre as fileiras da Horta.
 */
export function desenharFileiraDeitada(desenho, cor) {
  // 56 × 24: a leira enche quase toda a fileira do canteiro (56 × 30), e as plantas são
  // desenhadas 1,25 vez maiores, para não sobrar terra em volta.
  const [svg, g] = svgVazio(56, 24);
  const plantas = elemento('g', { transform: 'translate(9.5 4.5) scale(1.25)' });
  plantas.append(...[0, 9.2, 18.4, 27.6].flatMap((x) => blocosDaMiniatura(desenho, x, 0)));
  g.append(
    bloco(0, 1, 6, 22, '#e9d4a6'),
    bloco(1.5, 4, 3, 16, cor),
    bloco(6, 11, 2, 2, '#8a6a45'),
    bloco(8, 0, 48, 24, '#77503a', 'fileira-terra'),
    // Leira um pouco mais alta que o canteiro: borda clara em cima e sombra à direita e embaixo.
    bloco(8, 0, 48, 1, '#9a6e4e'),
    bloco(8, 23, 48, 1, '#5a3c2a'),
    bloco(55, 1, 1, 22, '#5a3c2a'),
    // As quatro plantas num grupo só, 1,25 vez maiores (9,2 = 11,5 ÷ 1,25 entre elas).
    plantas
  );
  return aliviar(svg);
}

/** Só a miniatura da hortaliça (ou da erva), maior, para o cartão da página da Horta e do Canteiro. */
export function desenharHortalica(desenho) {
  const [svg, g] = svgVazio(8, 12);
  g.append(miniatura(desenho, 0, 0));
  return aliviar(svg);
}
