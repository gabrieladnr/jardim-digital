/**
 * Paisagem clicável de cada bioma
 * -------------------------------
 * Desenhos da paisagem do mapa que abrem uma ficha (#219): cupinzeiro, capim-dourado e
 * buriti no Cerrado; cactos pequenos, macambira e o barro rachado do açude na Caatinga;
 * bromélia e samambaiaçu na Mata Atlântica.
 *
 * Diferente das espécies de js/dados/especies.js, cada bioma tem os seus pontos, no lugar
 * onde a paisagem daquele bioma foi desenhada. Cada ponto tem:
 * - `nome`, `x`, `y`, `largura` e `altura`: o nome e a área de clique, em unidades do mapa
 *   (900 × 650), com `x` e `y` no centro;
 * - `especie`: o nome científico de uma espécie que já tem ficha (a ficha é a mesma), ou
 *   `cientifico`, `curiosidade`, `fonte` e `link` para uma ficha própria;
 * - `desenho`: só na Mata Atlântica, onde a paisagem não tinha esses desenhos. O desenho
 *   fica em js/dados/plantas-pixel.js, pelo nome científico;
 * - `rotulo`: troca "bioma · categoria" na ficha (o barro do açude não é uma espécie).
 * Status de ameaça conferido na Portaria MMA 1.783/2026: nenhum está na lista nacional.
 */

export const paisagemClicavel = {
  caatinga: [
    {
      nome: 'Xique-xique',
      especie: 'Xiquexique gounellei',
      x: 750,
      y: 489,
      largura: 16,
      altura: 14,
    },
    { nome: 'Mandacaru', especie: 'Cereus jamacaru', x: 644, y: 570, largura: 10, altura: 22 },
    {
      nome: 'Macambira',
      cientifico: 'Bromelia laciniosa',
      curiosidade:
        'Bromélia de folhas em roseta, com espinhos fortes na borda. Na seca, ajuda os pequenos agricultores a alimentar os animais.',
      fonte: 'Embrapa Semiárido',
      link: 'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/133899/1/ReuniaoNordestinadeBotanicapag199.pdf',
      x: 763,
      y: 419,
      largura: 18,
      altura: 16,
    },
    {
      nome: 'Barro rachado do açude',
      cientifico: '',
      rotulo: 'Caatinga · Paisagem da seca',
      curiosidade:
        'Na seca, a água do açude evapora e o barro do fundo racha. Enquanto ainda está úmido, esse fundo vira roça: é a agricultura de vazante.',
      fonte: 'IRD · Projeto Açudes',
      link: 'https://horizon.documentation.ird.fr/exl-doc/pleins_textes/pleins_textes_6/Attente/010033778.pdf',
      x: 758,
      y: 548,
      largura: 28,
      altura: 10,
    },
  ],
  cerrado: [
    {
      nome: 'Cupinzeiro',
      cientifico: 'Cornitermes cumulans',
      curiosidade:
        'Esse cupim constrói montes grandes e duros, comuns no Cerrado. Por dentro, viram abrigo para formigas e outros bichos.',
      fonte: 'EntomoBrasilis · Gallego-Ropero e outros (2013)',
      link: 'https://dialnet.unirioja.es/descarga/articulo/5511763.pdf',
      x: 886,
      y: 391,
      largura: 18,
      altura: 16,
    },
    {
      nome: 'Capim-dourado',
      cientifico: 'Syngonanthus nitens',
      curiosidade:
        'Não é capim: é uma sempre-viva. As hastes douradas, costuradas com fibra de buriti, viram o artesanato do Jalapão.',
      fonte: 'ICMBio · Biodiversidade Brasileira',
      link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/116/99/479',
      x: 785,
      y: 417,
      largura: 16,
      altura: 12,
    },
    // O mesmo capim-dourado, na beira da Lagoa Jaçanã: ele cresce em campos úmidos e veredas.
    {
      nome: 'Capim-dourado',
      cientifico: 'Syngonanthus nitens',
      curiosidade:
        'Não é capim: é uma sempre-viva. As hastes douradas, costuradas com fibra de buriti, viram o artesanato do Jalapão.',
      fonte: 'ICMBio · Biodiversidade Brasileira',
      link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/116/99/479',
      x: 792,
      y: 480,
      largura: 18,
      altura: 13,
    },
    { nome: 'Buriti', especie: 'Mauritia flexuosa', x: 732, y: 556, largura: 24, altura: 40 },
  ],
  mata: [
    {
      nome: 'Bromélia',
      cientifico: 'Vriesea gigantea',
      curiosidade:
        'Vive no alto das árvores e guarda água entre as folhas. Ali moram pererecas, e a planta aproveita até o nitrogênio da urina delas.',
      fonte: 'Revista Pesquisa FAPESP',
      link: 'https://revistapesquisa.fapesp.br/uma-outra-forma-de-se-alimentar/',
      desenho: true,
      x: 868,
      y: 445,
      largura: 20,
      altura: 20,
    },
    {
      nome: 'Samambaiaçu',
      cientifico: 'Cyathea delgadii',
      curiosidade:
        'Samambaia que cresce como árvore, com tronco e uma copa de folhas grandes. O comércio dela é controlado pela CITES.',
      fonte: 'Encyclopedia of Life',
      link: 'https://api.eol.org/pages/60967319',
      desenho: true,
      x: 785,
      y: 456,
      largura: 20,
      altura: 24,
    },
  ],
};
