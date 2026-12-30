/**
 * Personagens
 * -----------
 * Os sete bichos que podem cuidar do sítio. Todos vivem na Caatinga, no Cerrado e na Mata
 * Atlântica, por isso combinam com o mapa em qualquer bioma. O desenho de cada um fica em
 * assets/personagens/<id>.svg (48 × 56 pixels), e a versão simples do mapa, em
 * assets/personagens/mapa/<id>.svg (16 × 18 blocos).
 *
 * Para criar um personagem seu: ponha o desenho nessa pasta, copie um dos blocos abaixo,
 * troque os dados e escreva o `id` novo em js/dados/meu-sitio.js.
 *
 * Campos: `especie` (nome comum), `artigo` ("o" ou "a"), `cientifico`, `objeto` (o que ele
 * carrega), `moradas` (as que combinam com ele, em js/dados/moradas.js; a primeira é a
 * sugerida) e `sobre` (o texto da apresentação, com a fonte).
 */
export const personagens = [
  {
    id: 'gato-do-mato',
    especie: 'gato-do-mato',
    artigo: 'o',
    cientifico: 'Leopardus tigrinus e Leopardus guttulus',
    objeto: 'com o regador',
    moradas: ['terra', 'toca'],
    sobre:
      'São duas espécies parecidas: uma vive na Caatinga e no Cerrado, e a outra, na Mata Atlântica. São pequenos, pintados e ameaçados de extinção.',
    fonte: 'Pesquisa FAPESP',
    link: 'https://revistapesquisa.fapesp.br/gatos-do-mato-dos-andes-e-da-america-central-sao-diferentes-dos-brasileiros/',
  },
  {
    id: 'cachorro-do-mato',
    especie: 'cachorro-do-mato',
    artigo: 'o',
    cientifico: 'Cerdocyon thous',
    objeto: 'com um vaso de muda',
    moradas: ['toca', 'terra'],
    sobre:
      'Come de frutas a pequenos bichos e se adapta bem a lugares mudados pelas pessoas. No sertão, muita gente o chama de raposa.',
    fonte: 'ICMBio',
    link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/380/287/1539',
  },
  {
    id: 'tamandua-bandeira',
    especie: 'tamanduá-bandeira',
    artigo: 'o',
    cientifico: 'Myrmecophaga tridactyla',
    objeto: 'cheirando uma flor',
    moradas: ['terra'],
    sobre:
      'Vive na Amazônia, na Caatinga, no Cerrado, na Mata Atlântica e no Pantanal. Está na lista de espécies ameaçadas, como Vulnerável.',
    fonte: 'ICMBio',
    link: 'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/programa-de-manejo-populacional/tamandua-bandeira/ficha-myrmecophaga-tridactyla.pdf',
  },
  {
    id: 'jacare-de-papo-amarelo',
    especie: 'jacaré-de-papo-amarelo',
    artigo: 'o',
    cientifico: 'Caiman latirostris',
    objeto: 'com a mangueira',
    moradas: ['agua', 'terra'],
    sobre:
      'Mora em lagoas, brejos e pântanos do Cerrado, da Caatinga, da Mata Atlântica e do Pampa.',
    fonte: 'ICMBio',
    link: 'https://revistaeletronica.icmbio.gov.br/BioBR/article/download/403/312/1643',
  },
  {
    id: 'sapo-cururu',
    especie: 'sapo-cururu',
    artigo: 'o',
    cientifico: 'Rhinella diptycha',
    objeto: 'com chapéu e cesto',
    moradas: ['toca', 'terra', 'agua'],
    sobre:
      'Sapo grande, de pele áspera, comum em lugares abertos. Vive na Caatinga, no Cerrado, na Mata Atlântica e no Pantanal.',
    fonte: 'Laboratório de Herpetologia da UFG',
    link: 'https://www.lhcan.com/rhinelladiptycha-ufg-lhcan',
  },
  {
    id: 'cagado-de-barbicha',
    especie: 'cágado-de-barbicha',
    artigo: 'o',
    cientifico: 'Phrynops geoffroanus',
    objeto: 'com um saquinho de sementes',
    moradas: ['agua', 'terra'],
    sobre:
      'Gosta de lagoas, açudes, riachos e rios, e é mais ativo de dia. Aguenta até rio poluído que corta cidade.',
    fonte: 'Universidade Federal de Uberlândia',
    link: 'https://repositorio.ufu.br/bitstream/123456789/13372/1/d.pdf',
  },
  {
    id: 'jacana',
    especie: 'jaçanã',
    artigo: 'a',
    cientifico: 'Jacana jacana',
    objeto: 'com uma flor no bico',
    moradas: ['agua'],
    sobre:
      'Os dedos enormes espalham o peso sobre as folhas que boiam, e ela parece andar sobre a água.',
    fonte: 'Portal Amazônia',
    link: 'https://portalamazonia.com/meio-ambiente/jacana-ave-que-anda-sobre-as-aguas/',
  },
];
