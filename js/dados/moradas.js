/**
 * Moradas
 * -------
 * A casa do personagem no mapa. São três prontas, e cada personagem oferece as que combinam
 * com o jeito dele viver (campo `moradas`, em js/dados/personagens.js). A primeira é a sugerida.
 *
 * O desenho é um quadriculado de 28 colunas por 12 linhas: cada letra é um bloquinho da cor que está
 * na `paleta`, e o ponto (.) é transparente. O personagem fica na frente, à esquerda, então o
 * que interessa deve ficar mais à direita. Para pintar a sua sem contar letras, use o
 * quadriculado da página "Comece aqui".
 */
export const COLUNAS = 28;
export const LINHAS = 12;

/** As cores das moradas: letra → [cor, nome]. Dá para acrescentar outras. */
export const paleta = {
  g: ['#5f9a48', 'folha'],
  G: ['#417534', 'folha escura'],
  t: ['#9a7148', 'terra'],
  T: ['#73512f', 'terra escura'],
  k: ['#3a2c24', 'buraco'],
  a: ['#4f9fc4', 'água'],
  A: ['#3a82a8', 'água funda'],
  b: ['#a9d8e8', 'brilho da água'],
  s: ['#dcc38c', 'areia'],
  f: ['#c98f3f', 'folha seca'],
  F: ['#9c6428', 'folha seca escura'],
  o: ['#e0b65c', 'palha'],
  j: ['#7a4f2c', 'taboa'],
  p: ['#9a9a92', 'pedra'],
  r: ['#d9607c', 'flor'],
  w: ['#f4ead0', 'claro'],
};

export const moradas = {
  agua: {
    nome: 'Água',
    resumo: 'uma lagoinha com taboa',
    sobre: 'Uma lagoinha rasa, com taboa na beira e uma flor boiando.',
    linhas: [
      '......................j..j..',
      '......................j..j..',
      '.....................gT.gT..',
      '......................g..g..',
      '........ssssssssssssssg.gs..',
      '.....sssaaaaaaaaaaaaaasggss.',
      '...sssaaaabbbaaaaaaggaaaaass',
      '..ssaaaaaaaaaaaaarggggaaaass',
      '..ssaaAAAaaaaaaaaagggaaaaass',
      '...sssaaaaaaabbbaaaaaaaaass.',
      '.....ssssaaaaaaaaaaaassss...',
      '.........ssssssssssss.......',
    ],
  },
  terra: {
    nome: 'Terra',
    resumo: 'uma cama de folhas na sombra',
    sobre: 'Uma cama de folhas secas, na sombra de um arbusto.',
    linhas: [
      '...................gGGg.....',
      '.................gGggggGg...',
      '................gggGgggggg..',
      '................GggggGgggG..',
      '.................gggggggg...',
      '....................TT......',
      '......f..o..f.......TT..f...',
      '...ffoffofffoffo.fo.TTofo...',
      '..foFfffFfoffFffoffFTTffoff.',
      '.ffofffofFfffoffFffoffffFfo.',
      '..fFffoffffFffofffofFfoff...',
      '.....fofffofffoffFffof......',
    ],
  },
  toca: {
    nome: 'Toca',
    resumo: 'um buraco no barranco',
    sobre: 'Uma toca no barranco, com capim em volta e a entrada bem à vista.',
    linhas: [
      '................gGgg........',
      '..............GgggggGg......',
      '............gggggggggggg....',
      '...........ggttttttttggGg...',
      '..........ggttkkkkkkttggg...',
      '.........gGttkkkkkkkkttggg..',
      '.........ggttkkkkkkkkttGgg..',
      '........ggtttkkkkkkkktttggg.',
      '....TTttttttkkkkkkkkkttttgg.',
      '..TTttttttttttttttttttttttT.',
      '...TTTttttttttttttttttTTT...',
      '......TTTTTTTTTTTTTTTT......',
    ],
  },
};
