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
 * Quintal da Matilde, acima da mangueira e da toca, frutíferas nas duas filas do Pomar e
 * hortaliças nas seis fileiras da Horta, ervas nas oito fileiras do Canteiro de Ervas e
 * arbustos e flores espalhados pela grama. Orquídeas e sementes têm posição guardada, mas
 * não aparecem no mapa principal (ver `tiposForaDoMapa`).
 */
export const posicoesNoMapa = [
  [70.5, 73.5],
  // A 2ª pista fica longe da margem do lago, para não tirar o destaque dos bichos de lá.
  [71.11, 96.62],
  [77.8, 24.6],
  [16.7, 43.1],
  [6.92, 63.31],
  [11.42, 68.31],
  [87.22, 60.0],
  [76.22, 61.54],
  // (A segunda florífera fica no canto de cima, à esquerda, do Quintal da Matilde.)
  // Frutíferas: as duas primeiras árvores do Pomar (fila de trás).
  [55.17, 9.42],
  [60.67, 9.42],
  // Sementes: no lado esquerdo de cima da Estufa.
  [34.28, 60.77],
  [38.78, 56.27],
  [15.42, 63.31],
  [18.42, 68.31],
  // Floríferas e suculentas, também dentro do Jardim Seco.
  [4.92, 67.81],
  [11.22, 59.91],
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
  // Ervas: as oito fileiras deitadas do Canteiro de Ervas, em quatro colunas de duas (o
  // canteiro é largo e baixo, para não chegar no caminho). Cada fileira é um alvo de toque
  // de 56 × 30 unidades, como na Horta.
  [16.22, 88.62],
  [16.22, 94.15],
  [22.78, 88.62],
  [22.78, 94.15],
  [29.33, 88.62],
  [29.33, 94.15],
  [35.89, 88.62],
  [35.89, 94.15],
  // Arbustos e flores dos biomas: espalhados pela grama do mapa (2 arbustos e 4 flores).
  [66.44, 74.62],
  [79.56, 25.85],
  [87.78, 24.62],
  [30.22, 57.23],
  [16.67, 76.92],
  [55.22, 40.31],
  // Plantas dos espaços vazios (#231): pela grama, fora da praça central. As cinco
  // últimas mudadas a pedido: à direita do Jardim Seco (saiu de onde ficou o Meu Quintal), acima do Jardim Seco, duas embaixo da Lojinha e uma à direita da árvore da direita da Rede.
  // Um arbusto fica no canto de cima, acima da Casinha, e um arbusto e uma flor à esquerda do Galinheiro.
  [23.1, 61.5],
  [12.44, 54.15],
  [55.89, 60.92],
  [55.0, 31.54],
  [4.44, 4.0],
  [72.78, 84.31],
  [36.67, 81.54],
  [79.0, 36.31],
  [30.56, 44.31],
  [42.78, 44.31],
  [68.89, 91.08],
  // Duas plantas na grama entre o caminho e o Canteiro de Ervas, uma de cada bioma em cada lugar.
  [19.44, 82.77],
  [31.67, 82.77],
  // Lagoa Jaçanã: as cinco espécies da lagoa ficam no fichário dela, fora do mapa; as posições só guardam a ordem.
  [88, 92],
  [89, 92],
  [90, 92],
  [91, 92],
  [92, 92],
];

/** Tipos que moram no Orquidário, no Banco de Sementes e no jogo, e não no mapa principal. */
export const tiposForaDoMapa = ['orquidea', 'semente', 'lagoa'];
