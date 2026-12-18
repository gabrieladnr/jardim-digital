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
 * hortaliças nas seis fileiras da Horta. Orquídeas e sementes têm posição guardada, mas
 * não aparecem no mapa principal (ver `tiposForaDoMapa`).
 */
export const posicoesNoMapa = [
  [90, 57],
  [77, 92],
  [80, 52],
  [91.5, 43],
  [29.7, 11],
  [34.2, 16],
  [9, 60],
  [18.5, 60],
  // Frutíferas: as duas primeiras árvores do Pomar (fila de trás).
  [76.5, 10.5],
  [82, 10.5],
  // Sementes: no lado esquerdo de cima da Estufa.
  [13.5, 34],
  [18, 29.5],
  [38.2, 11],
  [41.2, 16],
  // Floríferas e suculentas, também dentro do Jardim Seco.
  [27.7, 15.5],
  [34, 7.6],
  // Mais cinco frutíferas no Pomar: duas na fila de trás e três na da frente.
  [87.5, 10.5],
  [93, 10.5],
  [79.2, 19],
  [84.7, 19],
  [90.2, 19],
  // Hortaliças: as seis fileiras da Horta, da esquerda para a direita.
  [6.22, 13.85],
  [9.84, 13.85],
  [13.46, 13.85],
  [17.08, 13.85],
  [20.7, 13.85],
  [24.32, 13.85],
];

/** Tipos que moram no Orquidário, no Banco de Sementes e no jogo, e não no mapa principal. */
export const tiposForaDoMapa = ['orquidea', 'semente'];
