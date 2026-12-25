/**
 * Cruzeiro-do-Sul, a raposa da noite
 * ----------------------------------
 * Uma raposa por bioma, sempre com o mesmo nome próprio, Cruzeiro-do-Sul. Ela só aparece
 * no modo Noturno, do lado de fora da cerca do Galinheiro, provocando o Galão da Massa
 * (js/mapa/raposa.js). No Brasil não há raposas verdadeiras (gênero Vulpes): os bichos
 * chamados de raposa são canídeos do mato e do campo.
 * - Caatinga: o cachorro-do-mato (Cerdocyon thous), que no sertão é chamado de raposa.
 * - Cerrado: a raposinha-do-campo (Lycalopex vetulus), único canídeo endêmico do Brasil.
 * - Mata Atlântica: o graxaim-do-campo (Lycalopex gymnocercus), dos campos do Sul, que
 *   entra na Mata Atlântica pelos Campos Gerais do Paraná.
 *
 * Cada raposa tem os mesmos campos de ficha dos moradores do lago (js/dados/lago.js): `nome`,
 * `apelido`, `artigo`, `cientifico`, `curiosidade`, `fonte`, `link` e `desenho` (16 × 16, como
 * js/dados/plantas-pixel.js). Os lugares onde ela aparece ficam em `cantosDaRaposa`.
 *
 * Situação de ameaça, conferida em 25/12/2026 nas avaliações do ICMBio: a raposinha-do-campo
 * é Vulnerável na Lista Nacional; as outras duas não estão ameaçadas. Nenhum ponto indica
 * lugar real. Desenhos provisórios, feitos com IA (Claude), até as ilustrações definitivas.
 */

export const raposas = {
  caatinga: {
    nome: 'Cachorro-do-mato',
    apelido: 'Cruzeiro-do-Sul',
    artigo: 'o',
    cientifico: 'Cerdocyon thous',
    curiosidade:
      'No sertão, é chamado de raposa. Vive em todos os biomas do Brasil, come de frutas a pequenos bichos e se adapta bem a lugares mudados pelas pessoas. No Sítio, aparece à noite do lado de fora do Galinheiro e vive provocando o Galão da Massa.',
    fonte: 'ICMBio · Avaliação do risco de extinção do cachorro-do-mato',
    link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/380/287/1539',
    desenho: {
      cores: {
        A: '#4e3e30',
        B: '#7a6c5e',
        D: '#3a2e26',
        E: '#86684e',
        F: '#6e6052',
        H: '#857563',
        L: '#c4b49c',
        M: '#6a5a4c',
        N: '#1c1612',
        T: '#6e6052',
        X: '#2a221c',
        Y: '#1c1612',
      },
      linhas: [
        '................',
        '................',
        '................',
        '..A.A...........',
        '..AEAE..........',
        '..HHHH..........',
        '.HYHHH..........',
        'MHHHHHBBBBBB....',
        'N.LLHBBBBBBBBTT.',
        '...LLBBBBBBBBTTT',
        '....LFFFFFFFB.TT',
        '.....LLLLLLB...X',
        '.....D.D..D.D..X',
        '.....D.D..D.D...',
        '.....D.D..D.D...',
        '....DD.DD.DD.DD.',
      ],
    },
  },
  cerrado: {
    nome: 'Raposinha-do-campo',
    apelido: 'Cruzeiro-do-Sul',
    cientifico: 'Lycalopex vetulus',
    curiosidade:
      'É o menor canídeo do Brasil e o único que só existe aqui, nos campos do Cerrado. Está na Lista Nacional de espécies ameaçadas, como Vulnerável. No Sítio, aparece à noite do lado de fora do Galinheiro e vive provocando o Galão da Massa.',
    fonte: 'ICMBio · Avaliação do risco de extinção da raposa-do-campo',
    link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/382/289/1550',
    desenho: {
      cores: {
        A: '#8a6a40',
        B: '#a9a59a',
        D: '#c89a5a',
        E: '#e2c892',
        F: '#c9a062',
        H: '#b9a684',
        L: '#efe4cc',
        M: '#d2b282',
        N: '#1c1612',
        T: '#9c978c',
        X: '#2a221c',
        Y: '#1c1612',
      },
      linhas: [
        '................',
        '.A..A...........',
        '.AE.AE..........',
        '.AEAAE..........',
        '..HHHH..........',
        '.HYHHH..........',
        'MHHHHHBBBBBB....',
        'N.LLHBBBBBBBBTT.',
        '...LLBBBBBBBBTTT',
        '....LFFFFFFFBTTT',
        '.....LLLLLLB.TTT',
        '.....D.D..D.D.XX',
        '.....D.D..D.D..X',
        '.....D.D..D.D...',
        '.....D.D..D.D...',
        '....DD.DD.DD.DD.',
      ],
    },
  },
  mata: {
    nome: 'Graxaim-do-campo',
    apelido: 'Cruzeiro-do-Sul',
    artigo: 'o',
    cientifico: 'Lycalopex gymnocercus',
    curiosidade:
      'É um bicho dos campos abertos do Sul. Vive no Pampa e nos Campos Gerais do Paraná, dentro da Mata Atlântica, e vem ocupando áreas onde a mata foi derrubada. No Sítio, aparece à noite do lado de fora do Galinheiro e vive provocando o Galão da Massa.',
    fonte: 'ICMBio · Avaliação do risco de extinção do graxaim-do-campo',
    link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/383/290/1554',
    desenho: {
      cores: {
        A: '#8a5a36',
        B: '#8e8a84',
        D: '#a87850',
        E: '#e0b890',
        F: '#9e8f80',
        H: '#ad7848',
        L: '#efe4d4',
        M: '#c99a6a',
        N: '#1c1612',
        T: '#8a8680',
        X: '#222222',
        Y: '#1c1612',
      },
      linhas: [
        '................',
        '.A..A...........',
        '.AE.AE..........',
        '.AEAAE..........',
        '..HHHH..........',
        '.HYHHH..........',
        'MHHHHHBBBBBB....',
        'N.LLHBBBBBBBBTT.',
        '...LLBBBBBBBBTTT',
        '....LFFFFFFFBTTT',
        '.....LLLLLLB.TTT',
        '.....D.D..D.D.XX',
        '.....D.D..D.D..X',
        '.....D.D..D.D...',
        '.....D.D..D.D...',
        '....DD.DD.DD.DD.',
      ],
    },
  },
};

/**
 * Os cantos em volta da cerca do Galinheiro onde a raposa aparece, um por noite, em unidades
 * do mapa (900 × 650). `virada` indica que ela olha para a direita (fica à esquerda da cerca).
 */
export const cantosDaRaposa = [
  { x: 664, y: 196, largura: 24, altura: 24 },
  { x: 612, y: 150, largura: 24, altura: 24 },
  { x: 515, y: 236, largura: 24, altura: 24, virada: true },
  { x: 600, y: 298, largura: 24, altura: 24 },
];

/** O desenho de cada raposa, pelo nome científico (para as miniaturas do Caderno). */
export const desenhosDasRaposas = Object.fromEntries(
  Object.values(raposas).map((r) => [r.cientifico, r.desenho])
);
