/**
 * Dados das espécies
 * ------------------
 * Plantas, bichos e abelhas de cada bioma. Cada linha é uma lista: [tipo,
 * nome popular, nome científico, curiosidade, fonte, link da fonte, pista no
 * mapa]. Para acrescentar uma espécie, copie uma linha e troque os valores;
 * confira o nome científico e a fonte antes.
 */

export const speciesByBiome = {
  caatinga: [
    [
      'animal',
      'Arara-azul-de-lear',
      'Anodorhynchus leari',
      'É endêmica da Caatinga e usa cavidades em paredões de arenito para dormir e nidificar.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/programa-de-manejo-populacional/pmp-ararinha-azul-de-lear/ficha-anodorhynchus-leari.pdf#page=2',
      'Procure uma pista no alto do mapa.',
    ],
    [
      'animal',
      'Tatu-bola',
      'Tolypeutes tricinctus',
      'Essa espécie brasileira ocorre na Caatinga e em parte do Cerrado.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/pan/pan-tamandua-e-tatus/1-ciclo/pan-tamandua-e-tatus-sumario#page=4',
      'Procure uma pista perto do chão.',
    ],
    [
      'orquidea',
      'Catleia-roxa',
      'Cattleya labiata',
      'Ocorre tanto na Caatinga quanto na Mata Atlântica e pode crescer sobre outras plantas.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Cattleya%20labiata_2012.html',
      '#b664cd',
    ],
    [
      'orquidea',
      'Catleia da Bahia',
      'Cattleya tenuis',
      'Endêmica do Brasil, pode crescer no solo, sobre rochas ou sobre outras plantas.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Cattleya%20tenuis_2012.html',
      '#bc8960',
    ],
    [
      'cacto',
      'Mandacaru',
      'Cereus jamacaru',
      'Os ramos eretos dão ao mandacaru sua silhueta alta e ramificada.',
      'Embrapa',
      'https://www.embrapa.br/en/web/agencia-de-informacao-tecnologica/tematicas/bioma-caatinga/flora/ornamentais',
      '#367b4a',
    ],
    [
      'cacto',
      'Coroa-de-frade',
      'Melocactus zehntneri',
      'Esse cacto arredondado ocorre na Caatinga e também no Cerrado.',
      'Flora do Brasil',
      'https://floradobrasil2020.jbrj.gov.br/reflora/floradobrasil/FB1595',
      '#628749',
    ],
    [
      'florifera',
      'Catingueira',
      'Cenostigma pyramidale',
      'O nome catingueira é usado para árvores próximas. O nome científico distingue a espécie desta ficha.',
      'Jardim Botânico do Rio de Janeiro',
      'https://monografiasfloradobrasil.jbrj.gov.br/cenostigma.pdf#page=18',
      '#efc848',
    ],
    [
      'florifera',
      'Ipê-roxo ou pau-d’arco',
      'Handroanthus impetiginosus',
      'Na Caatinga, a Embrapa destaca o pau-d’arco pelo potencial ornamental.',
      'Embrapa',
      'https://www.embrapa.br/en/web/agencia-de-informacao-tecnologica/tematicas/bioma-caatinga/flora/ornamentais',
      '#bd64a8',
    ],
    [
      'frutifera',
      'Umbuzeiro',
      'Spondias tuberosa',
      'É uma árvore típica da Caatinga e dá o umbu.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1136662/1/Especies-Arboreas-Brasileiras-vol-3-Umbuzeiro.pdf#page=5',
      '#e9d36c',
    ],
    [
      'frutifera',
      'Juazeiro',
      'Ziziphus joazeiro',
      'A Embrapa registra o juazeiro entre as principais árvores da Caatinga do sudoeste baiano.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/314133/1/Especies.pdf#page=3',
      '#d8ae47',
    ],
    [
      'semente',
      'Umburana-de-cheiro',
      'Amburana cearensis',
      'A semente escura tem uma asa, uma estrutura que ajuda a transportá-la pelo ar.',
      'Embrapa',
      'https://www.bdpa.cnptia.embrapa.br/consulta//busca?b=pc&biblioteca=&id=1103192',
      '#a96643',
    ],
    [
      'semente',
      'Pereiro',
      'Aspidosperma pyrifolium',
      'A Embrapa estudou como sementes nativas, entre elas as do pereiro, respondem à falta de água, ao sal e ao calor.',
      'Embrapa',
      'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1150080/1/AGRICULTURA-BAIXA-EMISSAO-CARBONO-ed01-2022.pdf#page=173',
      '#8a674b',
    ],
  ],
  cerrado: [
    [
      'animal',
      'Lobo-guará',
      'Chrysocyon brachyurus',
      'Também é chamado de lobo-de-crina, nome registrado no Atlas do ICMBio.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/atlas-icmbio-web-pdf#page=81',
      'Procure uma pista no trecho mais aberto.',
    ],
    [
      'animal',
      'Tamanduá-bandeira',
      'Myrmecophaga tridactyla',
      'Também é conhecido como tamanduá-cavalo. A lista nacional de 2026 o classifica como Vulnerável.',
      'Lista nacional de 2026',
      'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/pan/saiba-mais/documentos-e-downloads/10-portaria-mma-no-1-704-de-16-de-junho-de-2026.pdf',
      'Procure uma pista perto da vegetação baixa.',
    ],
    [
      'orquidea',
      'Catleia nobilior',
      'Cattleya nobilior',
      'É encontrada em ambientes do Cerrado e já foi estudada em contexto de mata ciliar no Tocantins.',
      'Pesquisa em Diversitas Journal',
      'https://diversitasjournal.com.br/diversitas_journal/article/view/3063',
      '#d17aab',
    ],
    [
      'orquidea',
      'Catleia walkeriana',
      'Cattleya walkeriana',
      'Ocorrências registradas em mais de um bioma mostram que uma orquídea pode fazer parte de paisagens diferentes.',
      'Diário Oficial da União',
      'https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=16%2F12%2F2021&jornal=515&pagina=201#page=1',
      '#bf74c7',
    ],
    [
      'cacto',
      'Cacto-do-campo-rupestre',
      'Discocactus horstii',
      'É endêmico de campos rupestres do Cerrado de Minas Gerais, onde cresce associado ao solo e às rochas.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Discocactus%20horstii_2022.html',
      '#54874b',
    ],
    [
      'cacto',
      'Discocacto',
      'Discocactus pseudoinsignis',
      'Ocorre em campos rupestres, sobre areia quartzosa ou entre rochas areníticas.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Discocactus%20pseudoinsignis_2022.html',
      '#496d51',
    ],
    [
      'florifera',
      'Ipê-amarelo-do-cerrado',
      'Handroanthus ochraceus',
      'As flores amarelas aparecem agrupadas nas pontas dos ramos.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1111445/1/Sementespla770ntulaserestaurac807a771onosudestegoiano.pdf#page=51',
      '#f0c943',
    ],
    [
      'florifera',
      'Pau-santo',
      'Kielmeyera coriacea',
      'A árvore também aparece nas fichas de recomposição do Cerrado como folha-santa.',
      'Embrapa',
      'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1146331/1/Guia-para-recomposicao-do-Cerrado.pdf#page=132',
      '#f5e4dc',
    ],
    [
      'frutifera',
      'Pequizeiro',
      'Caryocar brasiliense',
      'O fruto tem polpa carnosa e envolve um caroço com o interior protegido.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1042301/1/ManualdeViveiroeproducaodemudas.pdf#page=23',
      '#ebbd46',
    ],
    [
      'frutifera',
      'Cagaiteira',
      'Eugenia dysenterica',
      'A cagaita é um dos frutos carnosos nativos descritos no manual de mudas do Cerrado.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1042301/1/ManualdeViveiroeproducaodemudas.pdf#page=23',
      '#d3cc64',
    ],
    [
      'semente',
      'Baru',
      'Dipteryx alata',
      'A semente fica dentro de um fruto de casca dura.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1042301/1/ManualdeViveiroeproducaodemudas.pdf#page=23',
      '#956342',
    ],
    [
      'semente',
      'Jatobá-do-cerrado',
      'Hymenaea stigonocarpa',
      'Assim como no baru, a semente do jatobá fica protegida por um fruto de casca dura.',
      'Embrapa',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1042301/1/ManualdeViveiroeproducaodemudas.pdf#page=23',
      '#9d593d',
    ],
  ],
  mata: [
    [
      'animal',
      'Mico-leão-dourado',
      'Leontopithecus rosalia',
      'É endêmico da Mata Atlântica de baixada do Rio de Janeiro.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/pan/pan-primatas-ma-e-preguica-de-coleira/1-ciclo/produtos/2024-pan-primatas-ma-e-preguica-de-coleira-relatorio-final-avaliacao-manejo-ex-situ-portugues.pdf#page=102',
      'Procure uma pista entre as copas.',
    ],
    [
      'animal',
      'Muriqui-do-sul',
      'Brachyteles arachnoides',
      'O Parque Estadual Carlos Botelho, na Mata Atlântica, abriga o muriqui-do-sul e o mico-leão-preto.',
      'Guia de Áreas Protegidas de São Paulo',
      'https://guiadeareasprotegidas.sp.gov.br/ap/parque-estadual-carlos-botelho/',
      'Observe os sinais no fundo da mata.',
    ],
    [
      'orquidea',
      'Catleia intermedia',
      'Cattleya intermedia',
      'Pode crescer sobre outras plantas ou rochas em áreas de Mata Atlântica.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Cattleya%20intermedia_2012.html',
      '#d983bd',
    ],
    [
      'orquidea',
      'Miltônia',
      'Miltonia clowesii',
      'É endêmica da Mata Atlântica. O INEA registra sua floração no outono em áreas serranas do Rio de Janeiro.',
      'INEA',
      'https://www.inea.rj.gov.br/outono-da-boas-vindas-com-o-florescimento-de-especies-raras-e-endemicas-da-mata-atlantica/',
      '#c09d5b',
    ],
    [
      'cacto',
      'Flor-de-maio',
      'Schlumbergera truncata',
      'É um cacto da Mata Atlântica endêmico do estado do Rio de Janeiro.',
      'Jardim Botânico do Rio de Janeiro',
      'https://proflora.jbrj.gov.br/html/Schlumbergera%20truncata_2012.html',
      '#db668b',
    ],
    [
      'cacto',
      'Hatiora',
      'Hatiora salicornioides',
      'É uma cactácea registrada na Mata Atlântica e nas matas de planalto de São Paulo.',
      'Flora Fanerogâmica de São Paulo',
      'https://www.infraestruturameioambiente.sp.gov.br/institutodebotanica/wp-content/uploads/sites/235/2016/02/Cactaceae.pdf#page=7',
      '#839452',
    ],
    [
      'florifera',
      'Manacá-da-serra',
      'Pleroma mutabile',
      'Suas flores mudam de cor ao longo do florescimento.',
      'Prefeitura de Cubatão',
      'https://cubatao.sp.gov.br/prefeitura-de-cubatao-abre-votacao-para-escolha-da-arvore-simbolo-do-municipio/',
      '#e59eca',
    ],
    [
      'florifera',
      'Quaresmeira',
      'Pleroma granulosum',
      'Apesar do nome, a floração pode se estender para além da quaresma.',
      'USP',
      'https://www2.ifsc.usp.br/portal-ifsc/trilha-de-arvores-nativas/',
      '#9550ab',
    ],
    [
      'frutifera',
      'Cambucizeiro',
      'Campomanesia phaea',
      'Dá o cambuci, fruta nativa da Mata Atlântica estudada na USP por seu sabor e sua conservação.',
      'USP',
      'https://teses.usp.br/teses/disponiveis/11/11136/tde-24082017-134117/pt-br.html',
      '#a4c96f',
    ],
    [
      'frutifera',
      'Uvaieira',
      'Eugenia pyriformis',
      'Dá a uvaia, fruto nativo estudado junto com o cambuci em pesquisas de conservação pós-colheita.',
      'USP',
      'https://teses.usp.br/teses/disponiveis/11/11141/tde-07122023-160658/pt-br.html',
      '#f0ac52',
    ],
    [
      'semente',
      'Pau-brasil',
      'Paubrasilia echinata',
      'As sementes frescas são destacadas no guia de restauração de Niterói pela germinação mais favorável.',
      'Guia de restauração de Niterói',
      'https://meioambiente.niteroi.rj.gov.br/wp-content/uploads/2025/01/Guia-de-especies-para-restauracao-florestal-na-Viracao-PARNIT-1_compressed.pdf#page=18',
      '#ad7046',
    ],
    [
      'semente',
      'Jequitibá-rosa',
      'Cariniana legalis',
      'É uma árvore da Mata Atlântica incluída em publicações sobre produção de mudas e restauração.',
      'Embrapa',
      'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/944591/1/manualtecnicorestauracao.pdf#page=64',
      '#98594c',
    ],
  ],
};

/**
 * Situação de ameaça
 * ------------------
 * Categoria na Lista Nacional Oficial de espécies ameaçadas de extinção,
 * conferida em dezembro de 2026. Só entram as espécies do Sítio que aparecem
 * na lista; as outras não mostram categoria (ou não estão ameaçadas, ou ainda
 * não foram conferidas). VU = Vulnerável, EN = Em Perigo, CR = Criticamente em Perigo.
 */
export const listasOficiais = {
  fauna: {
    nome: 'Portaria MMA nº 1.704, de 16/06/2026',
    link: 'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/pan/saiba-mais/documentos-e-downloads/10-portaria-mma-no-1-704-de-16-de-junho-de-2026.pdf',
  },
  flora: { nome: 'Portaria GM/MMA nº 1.783, de 26/10/2026', link: '' },
};
export const conservacao = {
  'Anodorhynchus leari': ['VU', 'fauna'],
  'Tolypeutes tricinctus': ['EN', 'fauna'],
  'Chrysocyon brachyurus': ['VU', 'fauna'],
  'Myrmecophaga tridactyla': ['VU', 'fauna'],
  'Leontopithecus rosalia': ['EN', 'fauna'],
  'Brachyteles arachnoides': ['EN', 'fauna'],
  'Leopardus tigrinus': ['EN', 'fauna'],
  'Paubrasilia echinata': ['CR', 'flora'],
  'Cariniana legalis': ['EN', 'flora'],
};
export const categorias = { VU: 'Vulnerável', EN: 'Em Perigo', CR: 'Criticamente em Perigo' };

/**
 * Verbete da Wikipédia de cada espécie, pelo nome científico: uma fonte
 * complementar à fonte principal da ficha (ICMBio, Jardim Botânico, Embrapa…).
 * Preferimos o verbete em português; quando só existe em inglês, a ficha avisa.
 * Espécies sem verbete ficam de fora (conferido em dezembro de 2026): Cattleya
 * tenuis, Discocactus pseudoinsignis, Melipona mondury e Frieseomelitta doederleini.
 */
export const wikipedia = {
  'Anodorhynchus leari': 'https://pt.wikipedia.org/wiki/Anodorhynchus_leari',
  'Tolypeutes tricinctus': 'https://pt.wikipedia.org/wiki/Tolypeutes_tricinctus',
  'Cattleya labiata': 'https://pt.wikipedia.org/wiki/Cattleya_labiata',
  'Cereus jamacaru': 'https://pt.wikipedia.org/wiki/Cereus_jamacaru',
  'Melocactus zehntneri': 'https://pt.wikipedia.org/wiki/Melocactus_zehntneri',
  'Handroanthus impetiginosus': 'https://pt.wikipedia.org/wiki/Handroanthus_impetiginosus',
  'Spondias tuberosa': 'https://pt.wikipedia.org/wiki/Spondias_tuberosa',
  'Ziziphus joazeiro': 'https://pt.wikipedia.org/wiki/Ziziphus_joazeiro',
  'Amburana cearensis': 'https://pt.wikipedia.org/wiki/Amburana_cearensis',
  'Aspidosperma pyrifolium': 'https://pt.wikipedia.org/wiki/Aspidosperma_pyrifolium',
  'Chrysocyon brachyurus': 'https://pt.wikipedia.org/wiki/Chrysocyon_brachyurus',
  'Myrmecophaga tridactyla': 'https://pt.wikipedia.org/wiki/Myrmecophaga_tridactyla',
  'Cattleya nobilior': 'https://pt.wikipedia.org/wiki/Cattleya_nobilior',
  'Cattleya walkeriana': 'https://pt.wikipedia.org/wiki/Cattleya_walkeriana',
  'Handroanthus ochraceus': 'https://pt.wikipedia.org/wiki/Handroanthus_ochraceus',
  'Kielmeyera coriacea': 'https://pt.wikipedia.org/wiki/Kielmeyera_coriacea',
  'Caryocar brasiliense': 'https://pt.wikipedia.org/wiki/Caryocar_brasiliense',
  'Eugenia dysenterica': 'https://pt.wikipedia.org/wiki/Eugenia_dysenterica',
  'Dipteryx alata': 'https://pt.wikipedia.org/wiki/Dipteryx_alata',
  'Leontopithecus rosalia': 'https://pt.wikipedia.org/wiki/Leontopithecus_rosalia',
  'Brachyteles arachnoides': 'https://pt.wikipedia.org/wiki/Brachyteles_arachnoides',
  'Cattleya intermedia': 'https://pt.wikipedia.org/wiki/Cattleya_intermedia',
  'Miltonia clowesii': 'https://pt.wikipedia.org/wiki/Miltonia_clowesii',
  'Schlumbergera truncata': 'https://pt.wikipedia.org/wiki/Schlumbergera_truncata',
  'Pleroma mutabile': 'https://pt.wikipedia.org/wiki/Pleroma_mutabile',
  'Pleroma granulosum': 'https://pt.wikipedia.org/wiki/Pleroma_granulosum',
  'Campomanesia phaea': 'https://pt.wikipedia.org/wiki/Campomanesia_phaea',
  'Paubrasilia echinata': 'https://pt.wikipedia.org/wiki/Paubrasilia_echinata',
  'Cariniana legalis': 'https://pt.wikipedia.org/wiki/Cariniana_legalis',
  'Melipona subnitida': 'https://pt.wikipedia.org/wiki/Melipona_subnitida',
  'Melipona mandacaia': 'https://pt.wikipedia.org/wiki/Melipona_mandacaia',
  'Melipona rufiventris': 'https://pt.wikipedia.org/wiki/Melipona_rufiventris',
  'Melipona quinquefasciata': 'https://pt.wikipedia.org/wiki/Melipona_quinquefasciata',
  'Frieseomelitta varia': 'https://pt.wikipedia.org/wiki/Frieseomelitta_varia',
  'Melipona bicolor': 'https://pt.wikipedia.org/wiki/Melipona_bicolor',
  'Melipona quadrifasciata': 'https://pt.wikipedia.org/wiki/Melipona_quadrifasciata',
  // Verbete em português com outro nome (sinônimo ou nome popular).
  'Eugenia pyriformis': 'https://pt.wikipedia.org/wiki/Uvaia',
  'Cenostigma pyramidale': 'https://pt.wikipedia.org/wiki/Caesalpinia_pyramidalis',
  // Só há verbete em inglês.
  'Hymenaea stigonocarpa': 'https://en.wikipedia.org/wiki/Hymenaea_stigonocarpa',
  'Discocactus horstii': 'https://en.wikipedia.org/wiki/Discocactus_horstii',
  'Hatiora salicornioides': 'https://en.wikipedia.org/wiki/Hatiora_salicornioides',
  // Morador da Casinha (ficha vinda do Obsidian, em js/dados/notas.js).
  'Leopardus tigrinus': 'https://pt.wikipedia.org/wiki/Gato-do-mato-pequeno',
  // Cogumelos da toca (fichas vindas do Obsidian). As orelhas-de-pau ainda não têm verbete.
  'Pleurotus djamor': 'https://pt.wikipedia.org/wiki/Pleurotus_djamor',
};

/**
 * Apelidos dos bichos fixos do Sítio: os do Quintal da Matilde e as aves do Poleiro.
 * Chave: o nome comum, igual ao do jogo (`landscapes`) ou ao título do cartão do Poleiro.
 * Valor: [apelido, artigo]. O artigo monta frases como "Guaraná, o lobo-guará".
 * Bicho sem apelido fica fora da lista e aparece só com o nome da espécie.
 */
export const apelidos = {
  // Quintal da Matilde
  'Arara-azul-de-lear': ['Anil', 'a'],
  'Tatu-bola': ['Bolotinha', 'o'],
  'Lobo-guará': ['Guaraná', 'o'],
  'Mico-leão-dourado': ['Juba', 'o'],
  // Poleiro, de dia
  Carcará: ['Bacurau', 'o'],
  Harpia: ['Rainha', 'a'],
  // Poleiro, à noite
  Caburé: ['Miúda', 'o'],
  'Coruja-buraqueira': ['Soneca', 'a'],
  'Murucututu-de-barriga-amarela': ['Murucutudobem', 'o'],
};

/** "Guaraná, o lobo-guará" quando há apelido; senão, só o nome da espécie. */
export function nomeComApelido(nome) {
  const apelido = apelidos[nome];
  return apelido ? `${apelido[0]}, ${apelido[1]} ${nome.toLowerCase()}` : nome;
}

/**
 * Quem também aparece no Quintal da Matilde (jogo Banho de Mangueira).
 * Os nomes repetem os de `landscapes` em js/jogo/banho-de-mangueira.js.
 */
export const noQuintal = {
  caatinga: [
    'Arara-azul-de-lear',
    'Tatu-bola',
    'Catleia-roxa',
    'Mandacaru',
    'Ipê-roxo ou pau-d’arco',
    'Umbuzeiro',
    'Umburana-de-cheiro',
  ],
  cerrado: [
    'Lobo-guará',
    'Tamanduá-bandeira',
    'Catleia nobilior',
    'Cacto-do-campo-rupestre',
    'Ipê-amarelo-do-cerrado',
    'Pequizeiro',
    'Baru',
  ],
  mata: [
    'Mico-leão-dourado',
    'Muriqui-do-sul',
    'Catleia intermedia',
    'Flor-de-maio',
    'Manacá-da-serra',
    'Cambucizeiro',
    'Pau-brasil',
  ],
};
