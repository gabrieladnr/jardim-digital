/**
 * Posições das espécies no mapa
 * -----------------------------
 * Onde cada espécie de `speciesByBiome` aparece no mapa, em porcentagem da largura
 * (x) e da altura (y). A posição vale pela ordem: a 1ª espécie de cada bioma usa a
 * 1ª posição, a 2ª usa a 2ª e assim por diante. Por isso os três biomas mantêm os
 * tipos na mesma ordem (o teste testes/dados.test.mjs confere).
 *
 * Mesmas posições nos três biomas: pistas de animais e orquídeas (selvagens) na mata
 * do Quintal, cactos e suculentas dentro do canteiro do Jardim Seco, floríferas no
 * canto de baixo à esquerda, acima do Galinheiro, frutíferas nas duas filas do Pomar e
 * hortaliças nas seis fileiras da Horta, ervas nas oito fileiras do Canteiro de Ervas e
 * arbustos e flores espalhados pela grama. Orquídeas e sementes têm posição guardada, mas
 * não aparecem no mapa principal (ver `tiposForaDoMapa`).
 */
export const posicoesNoMapa = [
  [70.5, 73.5],
  [72.2, 92.3],
  [77.8, 24.6],
  [16.7, 43.1],
  [6.48, 58.08],
  [10.98, 63.08],
  [41.8, 42.3],
  [58.2, 42.3],
  // Frutíferas: as duas primeiras árvores do Pomar (fila de trás).
  [55.17, 9.42],
  [60.67, 9.42],
  // Sementes: no lado esquerdo de cima da Estufa.
  [34.28, 60.77],
  [38.78, 56.27],
  [14.98, 58.08],
  [17.98, 63.08],
  // Floríferas e suculentas, também dentro do Jardim Seco.
  [4.48, 62.58],
  [10.78, 54.68],
  // Mais cinco frutíferas no Pomar: duas na fila de trás e três na da frente.
  [66.17, 9.42],
  [71.67, 9.42],
  [57.87, 17.92],
  [63.37, 17.92],
  [68.87, 17.92],
  // Hortaliças: as seis fileiras da Horta, da esquerda para a direita.
  [79.33, 11.54],
  [82.95, 11.54],
  [86.57, 11.54],
  [90.19, 11.54],
  [93.81, 11.54],
  [97.43, 11.54],
  // Ervas: as oito fileiras deitadas do Canteiro de Ervas, em duas colunas de quatro.
  [18.0, 84.0],
  [18.0, 87.54],
  [18.0, 91.08],
  [18.0, 94.62],
  [25.56, 84.0],
  [25.56, 87.54],
  [25.56, 91.08],
  [25.56, 94.62],
  // Arbustos e flores dos biomas: espalhados pela grama do mapa (2 arbustos e 4 flores).
  [14.44, 40.31],
  [79.56, 25.85],
  [23.78, 13.54],
  [30.22, 57.23],
  [16.67, 76.92],
  [79.44, 76.0],
];

/** Tipos que moram no Orquidário, no Banco de Sementes e no jogo, e não no mapa principal. */
export const tiposForaDoMapa = ['orquidea', 'semente'];
