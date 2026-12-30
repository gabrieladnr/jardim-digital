/**
 * Áreas dos lugares no mapa
 * -------------------------
 * Onde fica o desenho de cada lugar, para que ele inteiro seja clicável e mostre
 * a placa com o nome ao passar o mouse (js/mapa/legendas.js).
 *
 * Cada lugar (pela âncora da placa) tem um destes:
 * - `desenho`: seletor dos elementos do desenho em assets/cenas/mapa.svg. A área é
 *   calculada pelo navegador e acompanha o desenho se ele mudar de lugar.
 * - `area`: [x, y, largura, altura] em unidades do mapa (900 × 650), para os desenhos
 *   que não têm um grupo próprio no SVG.
 * Lugares que se sobrepõem (o Quintal e a toca) ficam na ordem certa: o último fica por cima.
 */
export const areasDosLugares = {
  // Horta e Pomar: as fileiras e as árvores são botões do HTML; a área cobre o canteiro e o pomar.
  'horta-de-bits': { area: [701, 33, 192, 88] },
  'jardim-seco': { desenho: '#jardim-seco-mapa' },
  apiario: { area: [755, 197, 132, 92] },
  'pomar-de-pixels': { area: [473, 31, 200, 110] },
  estufa: { area: [285, 388, 143, 95] },
  oficina: { desenho: '#oficina-mapa' },
  casinha: { area: [-1, 35, 197, 163] },
  lojinha: { desenho: '[data-lugar="lojinha"]' },
  'cesta-da-estacao': { desenho: '#cesta-mapa' },
  'cafe-virtual': { desenho: '#cafe-mapa' },
  'quintal-da-matilde': { area: [675, 345, 240, 150] },
  'toca-da-matilde': { desenho: '#matilde-burrow' },
  'rede-de-descanso': { desenho: '#rede-mapa' },
  'canteiro-de-ervas': { desenho: '#canteiro-de-ervas-mapa' },
  praca: { desenho: '#praca-mapa' },
  galinheiro: { desenho: '#galinheiro-mapa' },
  'lagoa-jacana': { desenho: '.lago-mapa' },
  'cabana-mistica': { desenho: '#cabana-mistica-mapa' },
  'meu-quintal': { desenho: '#meu-quintal-mapa' },
  'fale-comigo': { desenho: '[data-lugar="fale-comigo"]' },
  varanda: { area: [484, 423, 78, 54] },
};
