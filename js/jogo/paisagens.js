/**
 * Dados do Banho de Mangueira
 * ---------------------------
 * O que muda de bioma para bioma no jogo (nomes, cores e bichos de cada paisagem),
 * onde fica cada ponto do quintal e a lista de descobertas. Só dados: o desenho e
 * os controles ficam em js/jogo/cenario.js e js/jogo/banho-de-mangueira.js.
 *
 * Os nomes das espécies não ficam aqui: vêm da mesma lista do mapa (speciesByBiome, em
 * js/dados/especies.js), para o jogo nunca contar uma espécie diferente da do mapa (#74).
 * Aqui ficam só as cores, o fruto e a forma e a posição dos bichos de cada paisagem.
 */

import { speciesByBiome } from '../dados/especies.js';

// ===== PAISAGENS POR BIOMA =====
// Cores, fruto e bichos de cada bioma. A troca de bioma (evento "sitio-ambiente")
// escolhe qual paisagem o desenho usa; os nomes entram logo abaixo, em `landscapes`.
const cenarios = {
  caatinga: {
    fruit: 'Umbu',
    color: '#d4d77e',
    flower: '#fff2db',
    orqCor: '#b664cd',
    semCor: '#a96643',
    florOrdem: 1,
    bichos: [
      { tipo: 'arara', x: 0.9, y: 76 },
      { tipo: 'tatu', x: 0.84, y: 306 },
    ],
  },
  cerrado: {
    fruit: 'Pequi',
    color: '#e9bf4a',
    flower: '#fff7e5',
    orqCor: '#d17aab',
    semCor: '#956342',
    florOrdem: 0,
    bichos: [
      { tipo: 'lobo', x: 0.84, y: 296 },
      { tipo: 'tamandua', x: 0.55, y: 330 },
    ],
  },
  mata: {
    fruit: 'Cambuci',
    color: '#a7cc76',
    flower: '#df739e',
    orqCor: '#d983bd',
    semCor: '#ad7046',
    florOrdem: 0,
    bichos: [
      { tipo: 'mico', x: 0.9, y: 96 },
      { tipo: 'preguica', x: 0.122, y: 178 },
    ],
  },
};

/** As espécies de um tipo no bioma, na ordem do mapa. */
const doTipo = (bioma, tipo) => speciesByBiome[bioma].filter(([t]) => t === tipo);

/**
 * A paisagem completa de cada bioma: as cores e formas acima mais os nomes das espécies
 * do mapa (a primeira árvore do Pomar, o primeiro cacto, a primeira orquídea, a primeira
 * semente, a florífera escolhida e os dois bichos). `especies` liga cada descoberta do
 * jogo ao nome científico, para ela entrar no registro de achados (#76). O fruto colhido
 * não entra aqui: a espécie é a da árvore, que conta quando a água chega nela.
 */
function montarPaisagem(bioma) {
  const cenario = cenarios[bioma];
  const [arvore] = doTipo(bioma, 'frutifera'),
    [cacto] = doTipo(bioma, 'cacto'),
    [orquidea] = doTipo(bioma, 'orquidea'),
    [semente] = doTipo(bioma, 'semente'),
    florifera = doTipo(bioma, 'florifera')[cenario.florOrdem],
    bichos = doTipo(bioma, 'animal');
  return {
    ...cenario,
    tree: arvore[1],
    cactus: cacto[1],
    orquidea: orquidea[1],
    semente: semente[1],
    florifera: florifera[1],
    bichos: cenario.bichos.map((bicho, i) => ({ ...bicho, nome: bichos[i][1] })),
    especies: {
      tree: arvore[2],
      desert: cacto[2],
      orquidea: orquidea[2],
      semente: semente[2],
      florifera: florifera[2],
      bicho0: bichos[0][2],
      bicho1: bichos[1][2],
      matilde: 'Sylvilagus brasiliensis',
    },
  };
}

export const landscapes = Object.fromEntries(
  Object.keys(cenarios).map((bioma) => [bioma, montarPaisagem(bioma)])
);

// Posição de cada descoberta: [fração da largura do canvas, altura em pixels].
export const spots = {
  flowers: [0.38, 295],
  tree: [0.14, 170],
  rede: [0.59, 246],
  fruit: [0.14, 130],
  semente: [0.7, 302],
  orquidea: [0.165, 194],
  florifera: [0.9, 122],
  bicho0: [0.9, 76],
  bicho1: [0.84, 306],
  matilde: [0.28, 247],
  desert: [0.76, 194],
  cafe: [0.45, 256],
};

// Lista de descobertas: id → [emoji, nome]. Ela monta o painel "Descobertas".
export const FOUND = {
  flowers: ['🌼', 'Flores'],
  tree: ['🌳', 'Árvore frutífera'],
  rainbow: ['🌈', 'Arco-íris'],
  rede: ['😌', 'Rede'],
  cafe: ['☕', 'Café'],
  semente: ['🌰', 'Semente'],
  orquidea: ['🌸', 'Orquídea'],
  florifera: ['🌺', 'Árvore florida'],
  bicho0: ['🐾', 'Bicho'],
  bicho1: ['🐾', 'Bicho'],
  matilde: ['🐇', 'Matilde'],
  desert: ['🌵', 'Cacto'],
  fruit: ['🟡', 'Fruto'],
};

// Nome de cada ponto do quintal, para as dicas de onde a mira está.
export const HOT = {
  flowers: 'Flores',
  tree: 'Árvore frutífera',
  rede: 'Rede',
  fruit: 'Fruto',
  semente: 'Semente',
  orquidea: 'Orquídea',
  florifera: 'Árvore florida',
  bicho0: 'Bicho',
  bicho1: 'Bicho',
  matilde: 'Matilde',
  desert: 'Cacto',
  cafe: 'Café',
};

// Cores do céu, dos morros e do chão de cada bioma, no desenho do jogo.
export const palettes = {
  mata: {
    skyTop: '#a9d8d6',
    skyLow: '#e1f2e6',
    far: '#8db69a',
    farDark: '#6f9c80',
    canopy: '#4f8655',
    canopyLight: '#6fa165',
    canopyDark: '#3a6a43',
    ground: '#6f9e58',
    groundFar: '#7fae62',
    front: '#5b8a48',
    tuft: '#95c271',
    tuftDark: '#4b7a3d',
    detail: '#8a6a42',
    sun: '#f8df90',
  },
  cerrado: {
    skyTop: '#bcd9e6',
    skyLow: '#f1ebcf',
    far: '#c4b585',
    farDark: '#a8976a',
    canopy: '#7c8c45',
    canopyLight: '#9aa957',
    canopyDark: '#5e6c33',
    ground: '#b9ac62',
    groundFar: '#c8bc72',
    front: '#9e9450',
    tuft: '#e0c977',
    tuftDark: '#8a7f3e',
    detail: '#a87a4a',
    sun: '#f3ce78',
  },
  caatinga: {
    skyTop: '#ecd09c',
    skyLow: '#f8ead0',
    far: '#cfa67b',
    farDark: '#b68b62',
    canopy: '#8c8a62',
    canopyLight: '#a5a477',
    canopyDark: '#6d6b4b',
    ground: '#d3b27c',
    groundFar: '#dcbf8c',
    front: '#b99559',
    tuft: '#a2a46c',
    tuftDark: '#8a7a5c',
    detail: '#9f9483',
    sun: '#f0c366',
  },
};

/** O bioma do jogo: o do site, ou a Mata Atlântica se for outro valor. */
export const biomeKey = () =>
  document.documentElement.dataset.biome in palettes
    ? document.documentElement.dataset.biome
    : 'mata';
