/**
 * Canteiro de Ervas: miniaturas das ervas e origem das cultivadas
 * ---------------------------------------------------------------
 * As fichas das ervas (tipo "erva") ficam em js/dados/especies.js, como as outras plantas.
 * Este arquivo guarda o que muda o desenho e o rótulo da ficha:
 * - `miniaturasDasErvas`: um desenho de 8 × 12 pixels de cada erva, repetido ao longo da
 *   fileira do canteiro (mesmo formato das miniaturas da Horta, em js/dados/pomar-e-horta.js).
 * - `ervasCultivadas`: as ervas que vieram de outros continentes e a origem de cada uma. A ficha
 *   delas mostra "Cultivada · origem" no lugar do bioma, porque não são nativas de nenhum bioma.
 * Desenhos provisórios, feitos com IA (Claude), até as ilustrações definitivas.
 */

export const miniaturasDasErvas = {
  'Mentha × piperita': {
    cores: {
      g: '#3c7944',
      G: '#5a3a52',
      l: '#6aa548',
    },
    linhas: [
      '...gg...',
      '..gllg..',
      '.gglGgg.',
      '..g.G.g.',
      '....G...',
      '.gg.G.gg',
      'glllGllg',
      '.gg.G.gg',
      '....G...',
      '..gGGGg.',
      '.glllllg',
      '..gggg..',
    ],
  },
  'Matricaria chamomilla': {
    cores: {
      w: '#f4f1e6',
      y: '#e8c33a',
      G: '#2c5a2f',
      l: '#6aa548',
    },
    linhas: [
      '..w...w.',
      '.wyw.wyw',
      '..w...w.',
      '..G...G.',
      '..G..G..',
      '.lGl.G..',
      'l.G.lGl.',
      '..G..G..',
      '.lG.lGl.',
      '..G..G..',
      '..GGGG..',
      '........',
    ],
  },
  'Salvia rosmarinus': {
    cores: {
      b: '#6f8fd6',
      G: '#3b5a3a',
      l: '#5f8a6a',
    },
    linhas: [
      '...b....',
      '..lGl.b.',
      '..lGl.G.',
      '.llGllGl',
      '..lGlGl.',
      '.llGGll.',
      '..lGGl..',
      '.llGGll.',
      '..lGGl..',
      '.llGGll.',
      '...GG...',
      '..GGGG..',
    ],
  },
  'Cymbopogon citratus': {
    cores: {
      g: '#7fae4e',
      l: '#a9c96a',
      G: '#4f7a33',
    },
    linhas: [
      'g......g',
      '.g....g.',
      '.g.l.lg.',
      '..gl.g..',
      '..glgl..',
      '.l.gg.l.',
      '..lggl..',
      '..lggl..',
      '..gggg..',
      '.gggggg.',
      '.GGGGGG.',
      '........',
    ],
  },
  'Aloe vera': {
    cores: {
      a: '#6f9a6a',
      A: '#4e7a4f',
      s: '#d9e8c8',
    },
    linhas: [
      '...a....',
      '...a..a.',
      'a..aA.a.',
      '.a.aA.a.',
      '.aAaAaA.',
      '..aAsAa.',
      '.saAaAa.',
      '..aAaAs.',
      '..aAAAa.',
      '...AAA..',
      '..AAAAA.',
      '........',
    ],
  },
  'Ruta graveolens': {
    cores: {
      y: '#e3c541',
      b: '#7f9f86',
      B: '#5b7a63',
      G: '#4a6a4f',
    },
    linhas: [
      '..y..y..',
      '.yGy.yGy',
      '..G...G.',
      '.bGb.bG.',
      'bbGbbbGb',
      '.bGb.bG.',
      '..GbbG..',
      '.bbGGbb.',
      '..bGGb..',
      '.bbGGbb.',
      '...GG...',
      '..GGGG..',
    ],
  },
  'Lippia origanoides': {
    cores: {
      w: '#f2efe2',
      g: '#5f8f45',
      G: '#6b5236',
      l: '#86b05a',
    },
    linhas: [
      '.w...w..',
      '.ww.ww..',
      '.lw.wl..',
      'llGlGll.',
      '.lGlGl..',
      'lllGlll.',
      '.l.G.ll.',
      '.llGll..',
      '..lGl...',
      '...G....',
      '..GGG...',
      '.GGGGG..',
    ],
  },
  'Solanum paniculatum': {
    cores: {
      v: '#9b7fc9',
      y: '#e8c33a',
      f: '#8fb35a',
      g: '#3c7944',
      G: '#5a6a3a',
    },
    linhas: [
      '.vyv..f.',
      '..v..fff',
      '..G...f.',
      '.gG..gG.',
      'gggGgggG',
      '.gG..gG.',
      '..GgggG.',
      '.ggGGgg.',
      '..gGGg..',
      '...GG...',
      '...GG...',
      '..GGGG..',
    ],
  },
  'Baccharis crispa': {
    cores: {
      g: '#6f9a4a',
      l: '#9cbf6a',
      G: '#3f6a33',
    },
    linhas: [
      '.l...l..',
      '.gl..gl.',
      '.lg..lg.',
      '.gl.lg..',
      '..lg.gl.',
      '..gllg..',
      '.lg.gl..',
      '.gllgl..',
      '..lggl..',
      '...gg...',
      '..GGGG..',
      '........',
    ],
  },
  'Mandevilla velame': {
    cores: {
      w: '#fbf8ee',
      y: '#e8d27a',
      s: '#c9d6c2',
      S: '#9fb39a',
      G: '#7a8a70',
    },
    linhas: [
      '..www...',
      '.wwyww..',
      '..wyw...',
      '...G....',
      '.ssGss..',
      'sSsGsSs.',
      '.ssGss..',
      '..sGs...',
      '.ssGss..',
      'sSsGsSs.',
      '...G....',
      '..GGG...',
    ],
  },
  'Mikania glomerata': {
    cores: {
      g: '#4f8a3a',
      l: '#79b04e',
      w: '#e9e6d2',
      B: '#8a6a45',
    },
    linhas: [
      '...B.ww.',
      '..gB.w..',
      '.glBg...',
      '.llBgl..',
      '..gBlg..',
      '...Bgl..',
      '.ggB....',
      'gllB.gg.',
      '.ggBglll',
      '...B.gg.',
      '...B....',
      '..BBB...',
    ],
  },
  'Monteverdia ilicifolia': {
    cores: {
      g: '#2f6a3a',
      l: '#4f8a4c',
      G: '#5a4a33',
    },
    linhas: [
      '..l.l...',
      '.lgggl..',
      '.ggllgg.',
      '.lgggl..',
      '..lGl...',
      '...G.l.l',
      '.l.Glggg',
      'lgggGgll',
      '.ggl.lgl',
      '.l.G....',
      '...G....',
      '..GGG...',
    ],
  },
};

/** Ervas cultivadas (não nativas): nome científico → de onde vieram. */
export const ervasCultivadas = {
  'Mentha × piperita': 'Europa',
  'Matricaria chamomilla': 'Europa',
  'Salvia rosmarinus': 'Mediterrâneo',
  'Cymbopogon citratus': 'Ásia tropical',
  'Aloe vera': 'Península Arábica',
  'Ruta graveolens': 'Mediterrâneo',
};

/** Aviso que acompanha a ficha de toda erva: saber popular não é receita. */
export const avisoDasErvas =
  'Saber popular: não substitui a orientação de profissionais de saúde. Não use plantas medicinais na gravidez sem orientação.';

/** O rótulo da ficha de uma erva cultivada ("Cultivada · veio da Europa"); nas nativas, nada. */
export function rotuloDaErva(cientifico, categoria) {
  const origem = ervasCultivadas[cientifico];
  return origem ? `Cultivada · veio de: ${origem} · ${categoria}` : undefined;
}
