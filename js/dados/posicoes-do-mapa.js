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
 * canto de baixo à esquerda, acima do Galinheiro, e frutíferas junto ao Pomar. Orquídeas e sementes têm posição guardada, mas
 * não aparecem no mapa principal (ver `tiposForaDoMapa`).
 */
export const posicoesNoMapa = [
  [90, 57],
  [77, 92],
  [80, 52],
  [91.5, 43],
  [27, 11],
  [31.5, 16],
  [9, 60],
  [18.5, 60],
  [75.5, 9],
  [75.5, 18],
  // Sementes: no lado esquerdo de cima da Estufa.
  [13.5, 34],
  [18, 29.5],
  [35.5, 11],
  [38.5, 16],
  // Floríferas e suculentas, também dentro do Jardim Seco.
  [25, 15.5],
  [31.3, 7.6],
];

/** Tipos que moram no Orquidário, no Banco de Sementes e no jogo, e não no mapa principal. */
export const tiposForaDoMapa = ['orquidea', 'semente'];
