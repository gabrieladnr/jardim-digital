/**
 * Moradores do lago do mapa
 * -------------------------
 * Quem mora no lago:
 * - `jacana`: a jaçanã, nos três biomas, sempre em cima das folhas que boiam. O nome vem
 *   do tupi ñaha'nã ("ave muito barulhenta");
 * - `irere`: a irerê, marreca nativa, no lugar do antigo pato doméstico;
 * - `jacare`: o jacaré-de-papo-amarelo, que vive nos três biomas e só aparece
 *   à noite, boiando na água;
 * - `porBioma`: em cada bioma, um `peixe` que fica escondido e só aparece pulando quando
 *   alguém clica na ondinha da água, um cágado de `dia` e um anfíbio de `noite`, perto
 *   da margem (trocam com o modo Diurno/Noturno, como as aves do Poleiro).
 *
 * Cada morador tem `nome`, `apelido` (o nome que você deu, em nomes-dos-bichos.js), `artigo` (só quando é
 * "o"; sem ele, vale "a"), `cientifico`, `curiosidade`, `fonte` e `link` (a ficha),
 * `x`, `y`, `largura` e `altura` (centro e tamanho em unidades do mapa, 900 × 650; os bichos têm 24 × 24) e
 * `desenho` (16 × 16 letras, no mesmo formato de js/dados/plantas-pixel.js).
 *
 * Situação de ameaça: nenhum está na Lista Nacional Oficial (Portarias MMA 148/2022 e
 * 1.704/2026), conferido em 23/12/2026, com uma pendência: o cágado-pescoço-de-cobra
 * (Hydromedusa maximiliani) é Vulnerável na lista da IUCN; a situação nacional precisa
 * ser conferida no SALVE (ICMBio) antes de publicar. Nenhum ponto indica lugar real.
 * O cágado-de-barbicha (Phrynops geoffroanus) é Menos Preocupante no SALVE (ICMBio), conferido
 * em 30/12/2026.
 * Desenhos provisórios, feitos com IA (Claude), até as ilustrações definitivas.
 */

import { nomeProprio } from './nomes-dos-bichos.js';

// Cores repetidas entre os desenhos.
const AGUA = '#a8e0ec';

export const jacana = {
  nome: 'Jaçanã',
  apelido: nomeProprio('Jaçanã'),
  cientifico: 'Jacana jacana',
  curiosidade:
    'Os dedos enormes espalham o peso sobre as folhas que boiam, e ela parece andar sobre a água. Na jaçanã, a fêmea é maior e é quem domina o território.',
  fonte: 'Portal Amazônia',
  link: 'https://portalamazonia.com/meio-ambiente/jacana-ave-que-anda-sobre-as-aguas/',
  x: 861,
  y: 538,
  largura: 24,
  altura: 24,
  desenho: {
    cores: {
      R: '#c8382e',
      K: '#1f1a17',
      Y: '#e8c440',
      w: '#f4efe2',
      B: '#7a3a1c',
      G: '#c9d36a',
      L: '#7f9a4a',
    },
    linhas: [
      '....RR..........',
      '...KKKK.........',
      'YYYKwKK.........',
      '...KKKK.........',
      '.....KK.........',
      '.....KK.........',
      '.....KBBBBBB....',
      '....KBBBBBBBBB..',
      '....BBBBBBBGGBB.',
      '.....BBBBBGGBB..',
      '......BBBBBB....',
      '........L.L.....',
      '........L.L.....',
      '........L.L.....',
      '.......L...L....',
      '..LLLLL.....LLLL',
    ],
  },
};

export const irere = {
  nome: 'Irerê',
  apelido: nomeProprio('Irerê'),
  cientifico: 'Dendrocygna viduata',
  curiosidade:
    'Marreca nativa de cara branca, muito social: vive em bandos e conversa com assobios, de dia e de noite.',
  fonte: 'EcoRegistros',
  link: 'https://www.ecoregistros.org/sheet/Dendrocygna-viduata',
  x: 873,
  y: 578,
  largura: 24,
  altura: 24,
  desenho: {
    cores: {
      K: '#1f1a17',
      W: '#f6f2e6',
      n: '#2e2a26',
      g: '#7d8487',
      C: '#8b4a26',
      U: '#5d4630',
      u: '#b9a27a',
      '~': AGUA,
    },
    linhas: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '..........KKK...',
      '.........KWWWK..',
      '.........KWnWWgg',
      '.........KWWWW..',
      '..........KCC...',
      '..UUUUUUUUCCC...',
      '.UUUUUUUUUCCC...',
      '.uUuUuUuUUU.....',
      '~~~~~~~~~~~~~...',
      '................',
    ],
  },
};

/** O jacaré dos três biomas: de dia fica escondido; à noite, boia na lagoa do mapa. */
export const jacare = {
  nome: 'Jacaré-de-papo-amarelo',
  apelido: nomeProprio('Jacaré-de-papo-amarelo'),
  artigo: 'o',
  cientifico: 'Caiman latirostris',
  curiosidade:
    'Vive naturalmente no Cerrado, na Caatinga, na Mata Atlântica e no Pampa, em lagoas, brejos e pântanos. Na avaliação do ICMBio, está na categoria "menos preocupante".',
  fonte: 'ICMBio · Biodiversidade Brasileira',
  link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/403/312/1643',
  x: 794,
  y: 624,
  largura: 32,
  altura: 32,
  desenho: {
    cores: {
      A: '#3d5a3a',
      a: '#6d8f4e',
      D: '#2a4029',
      y: '#e8c440',
      n: '#1f1a17',
      c: '#e2cf7a',
      '~': AGUA,
    },
    linhas: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '....aa..........',
      '...ayna.........',
      'aa.aAAAa.D.D.D..',
      'aAaaAAAAAAAAAAD.',
      'AAAAAAAAaAaAaAAD',
      'nDnDnDAAAAAAAAAA',
      'cccccccAAAaAAAA.',
      '~~~~~~~~~~~~~~~~',
      '..~~~~~..~~~~...',
    ],
  },
};

/** Ondinha na água: o lugar onde se clica para o peixe do bioma pular. */
export const ondinha = {
  x: 838,
  y: 600,
  largura: 26,
  altura: 18,
  desenho: {
    cores: { '~': AGUA },
    linhas: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '.....~~~~~~.....',
      '...~~......~~...',
      '.....~~~~~~.....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

/** Desenho de um peixe pulando (16 × 16), com as cores de cada espécie. */
function peixe(cores, rabo = 'S') {
  return {
    cores,
    linhas: [
      '................',
      '................',
      '................',
      '................',
      '.......SS.......',
      `...SsssssssS...${rabo}`,
      `..SsssnssssssS${rabo}${rabo}`,
      `.SsssssssssssS${rabo}.`,
      `..SsssssssssS..${rabo}`,
      '...SSSSSSSSS....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  };
}

// Posição do cágado de dia e do anfíbio de noite: na margem esquerda, junto da taboa.
const MARGEM = { x: 686, y: 600, largura: 24, altura: 24 };

export const porBioma = {
  caatinga: {
    peixe: {
      nome: 'Curimatã',
      apelido: nomeProprio('Curimatã'),
      artigo: 'o',
      cientifico: 'Prochilodus brevis',
      curiosidade:
        'Peixe endêmico do semiárido, o curimatã dos açudes do Nordeste. Na seca, desce o rio para se alimentar; nas chuvas, sobe de volta para desovar.',
      fonte: 'The Scientific World Journal (2012)',
      link: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3354708/',
      desenho: peixe({ S: '#8e979a', s: '#c8ccc4', n: '#2e2a26' }),
    },
    dia: {
      nome: 'Cágado-do-nordeste',
      apelido: nomeProprio('Cágado-do-nordeste'),
      artigo: 'o',
      cientifico: 'Mesoclemmys tuberculata',
      curiosidade:
        'Cágado de água doce de tamanho médio, ligado à bacia do rio São Francisco. Vive principalmente na Caatinga, e quase nada se sabe sobre a sua ecologia.',
      fonte: 'IUCN · Tortoise and Freshwater Turtle Specialist Group',
      link: 'https://iucn-tftsg.org/cbftt/mesoclemmys-tuberculata-097/',
      ...MARGEM,
      desenho: {
        cores: {
          O: '#6b5a36',
          o: '#a08a52',
          f: '#7a6a44',
          n: '#1f1a17',
          s: '#c8ccc4',
          S: '#8e979a',
        },
        linhas: [
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '.....OOOO.......',
          '...OoOOoOO......',
          '..OOoOOOoOOff...',
          '.OOOOOOOOOOfnf..',
          '..ff....ff......',
          '.ssssssssssss...',
          '..SSSSSSSSSS....',
        ],
      },
    },
    noite: {
      nome: 'Rã-pimenta',
      apelido: nomeProprio('Rã-pimenta'),
      cientifico: 'Leptodactylus vastus',
      curiosidade:
        'Rã grande, endêmica do Brasil, que vive na Caatinga e no Cerrado, perto de lagoas e açudes.',
      fonte: 'AmphibiaWeb',
      link: 'https://amphibiaweb.org/species/6715',
      ...MARGEM,
      desenho: {
        cores: {
          b: '#8a6236',
          l: '#a98250',
          d: '#5f4022',
          D: '#3f2a18',
          k: '#1a1210',
          y: '#e0b850',
          c: '#e6d3a4',
          r: '#c2603a',
        },
        linhas: [
          '................',
          '................',
          '................',
          '...........yyy..',
          '..........lyky..',
          '........llllyybb',
          '......lllbbbbbbb',
          '.....llbbbbbbbbb',
          '....llbbdbbDDDDD',
          '...lbbbbbbbcccc.',
          '..bbbbbbrrccccc.',
          '.bdddbbbbrcccc..',
          'bbbbbdbbbccccb..',
          'bdddbbdbb.cc.bb.',
          '.bbbbbbd...bbbb.',
          'lbbbbb.l..lb.lbb',
        ],
      },
    },
  },
  cerrado: {
    peixe: {
      nome: 'Traíra',
      apelido: nomeProprio('Traíra'),
      cientifico: 'Hoplias malabaricus',
      curiosidade:
        'Peixe predador, de dentes fortes, bem adaptado à água parada de lagoas e veredas. É uma das traíras de maior distribuição na América do Sul.',
      fonte: 'Museu de Zoologia João Moojen (UFV)',
      link: 'https://museudezoologia.ufv.br/wp-content/uploads/2021/03/edicao15-1.pdf',
      desenho: peixe({ S: '#3f4a3a', s: '#6b7a5e', n: '#e8c440' }),
    },
    dia: {
      nome: 'Cágado-de-barbicha',
      apelido: nomeProprio('Cágado-de-barbicha'),
      artigo: 'o',
      cientifico: 'Phrynops geoffroanus',
      curiosidade:
        'Vive em lagoas, açudes, riachos e rios, e é mais ativo de dia. Come bichos e plantas e aguenta até rio poluído que corta cidade, como o Uberabinha, em Uberlândia (MG), onde foi estudado.',
      fonte: 'Universidade Federal de Uberlândia',
      link: 'https://repositorio.ufu.br/bitstream/123456789/13372/1/d.pdf',
      ...MARGEM,
      desenho: {
        cores: {
          O: '#4a4632',
          o: '#7d7448',
          f: '#8a8358',
          k: '#2a2620',
          w: '#e8dcb8',
          n: '#1f1a17',
          s: '#c8ccc4',
          S: '#8e979a',
        },
        linhas: [
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '....OOOOO.......',
          '..OOoOOoOO..ff..',
          '.OOoOoOOoOOffnf.',
          '.OoOOoOoOOOkkkkk',
          'OOOOOOOOOOOffwww',
          '..ffw..ffw...w..',
          '.ssssssssssss...',
          '..SSSSSSSSSS....',
        ],
      },
    },
    noite: {
      nome: 'Sapo-cururu',
      apelido: nomeProprio('Sapo-cururu'),
      artigo: 'o',
      cientifico: 'Rhinella diptycha',
      curiosidade:
        'Sapo grande e muito comum no Cerrado. As glândulas atrás dos olhos soltam uma substância tóxica que o protege.',
      fonte: 'EcoRegistros',
      link: 'https://ecoregistros.org/sheet/Rhinella-diptycha',
      ...MARGEM,
      desenho: {
        cores: {
          b: '#b98a55',
          l: '#d6ae78',
          d: '#8a6038',
          D: '#5f4026',
          k: '#1a1210',
          y: '#e8c25a',
          c: '#ecd9b0',
          C: '#cdb488',
        },
        linhas: [
          '................',
          '................',
          '................',
          '................',
          '...yyy....yyy...',
          '..bykyb..bykyb..',
          '..byyybbbbyyyb..',
          '.bbbbblddlbbbbb.',
          '.bddbbbbbbbbddb.',
          'bdDddbbbbbbddDdb',
          'bbddDDDDDDDDddbb',
          'bdbccccccccccbdb',
          'bbbcCccccccCcbbb',
          'ddbbccccccccbbdd',
          'dbbd.CccccC.dbbd',
          'DdDdD......DdDdD',
        ],
      },
    },
  },
  mata: {
    peixe: {
      nome: 'Lambari',
      apelido: nomeProprio('Lambari'),
      artigo: 'o',
      cientifico: 'Deuterodon giton',
      curiosidade:
        'Peixinho onívoro, endêmico do Brasil, frequente e abundante nos rios da Mata Atlântica, como o Paraíba do Sul.',
      fonte: 'ICMBio · SALVE',
      link: 'https://salve.icmbio.gov.br/salve/api/fichaHash/45677a7175752b7a59675163503262554e42596755513d3d',
      desenho: peixe({ S: '#9aa3a6', s: '#d6dad3', n: '#2e2a26', Y: '#e2b33c' }, 'Y'),
    },
    dia: {
      nome: 'Cágado-pescoço-de-cobra',
      apelido: nomeProprio('Cágado-pescoço-de-cobra'),
      artigo: 'o',
      cientifico: 'Hydromedusa maximiliani',
      curiosidade:
        'Cágado endêmico da Mata Atlântica, que vive nos riachos dentro da mata, nas serras. Para se proteger, dobra o pescoço comprido de lado, para baixo do casco.',
      fonte: 'Universidade Federal de Juiz de Fora',
      link: 'https://repositorio.ufjf.br/jspui/bitstream/ufjf/1558/1/luciomoreiracamposlima.pdf',
      ...MARGEM,
      desenho: {
        cores: {
          O: '#4e5a34',
          o: '#7f8c4a',
          f: '#6b7a4a',
          n: '#1f1a17',
          s: '#c8ccc4',
          S: '#8e979a',
        },
        linhas: [
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '................',
          '....OoOOoO......',
          '...OOoOOOoOO....',
          '..OOOOOOOOOOfffn',
          '...ff....ff.....',
          '.ssssssssssss...',
          '..SSSSSSSSSS....',
        ],
      },
    },
    noite: {
      nome: 'Sapo-ferreiro',
      apelido: nomeProprio('Sapo-ferreiro'),
      artigo: 'o',
      cientifico: 'Boana faber',
      curiosidade:
        'Perereca grande, de hábitos noturnos. O canto lembra um martelo batendo numa lata: por isso também é chamada de sapo-martelo e bate-lata.',
      fonte: 'Museu de Zoologia João Moojen (UFV)',
      link: 'https://museudezoologia.ufv.br/wp-content/uploads/2021/03/edicao07.pdf',
      ...MARGEM,
      desenho: {
        cores: {
          b: '#d9a85a',
          l: '#efc985',
          d: '#a87838',
          D: '#6e4a22',
          k: '#1a1210',
          y: '#f2e2a0',
          c: '#f6ecd0',
          v: '#5d8f43',
          V: '#7fb05a',
        },
        linhas: [
          '................',
          '................',
          '................',
          '..........yyy...',
          '.........bykyb..',
          '.......llbyyybb.',
          '.....llDDbbbbbbb',
          '...llDDbbbbbbbbb',
          '..lDDbbbbbbDDDD.',
          '.lDbbbbbbbccccc.',
          '.bdddbbbbbcccc..',
          'bdbbbddbbcccb...',
          'bdbdbbdbccc.bb..',
          '.bbbbbd.cc..dbb.',
          'VllVVllVVVVVllll',
          '.vvvvvvvvvvvvvv.',
        ],
      },
    },
  },
};

/** Todos os moradores do lago de um bioma, na ordem do Caderno e da lista do Guia. */
export function moradoresDoLago(bioma) {
  const { peixe: doBioma, dia, noite } = porBioma[bioma];
  return [jacana, irere, doBioma, dia, noite, jacare];
}

/** O desenho de cada morador do lago, pelo nome científico (para as miniaturas do Caderno). */
export const desenhosDoLago = Object.fromEntries(
  [jacana, irere, jacare, ...Object.values(porBioma).flatMap((b) => [b.peixe, b.dia, b.noite])].map(
    (m) => [m.cientifico, m.desenho]
  )
);

/** "Pipoca, o curimatã" quando o bicho tem nome; senão, só a espécie. Para listas e rótulos. */
export function nomeDoMorador(m) {
  return m.apelido ? `${m.apelido}, ${m.artigo || 'a'} ${m.nome.toLowerCase()}` : m.nome;
}
