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
    [
      'cacto',
      'Xique-xique',
      'Xiquexique gounellei',
      'Comunidades do Semiárido usam o xique-xique, o facheiro e a coroa-de-frade para fazer biscoitos, doces, pudins e bolos.',
      'Journal of Ethnobiology and Ethnomedicine',
      'https://ethnobiomed.biomedcentral.com/articles/10.1186/1746-4269-9-62',
      '#5f9a7a',
    ],
    [
      'cacto',
      'Facheiro',
      'Pilosocereus pachycladus',
      'Num estudo na Paraíba, o facheiro teve flores e frutos durante todo o período observado, de outubro a abril.',
      'Universidade Federal da Paraíba',
      'https://repositorio.ufpb.br/jspui/bitstream/123456789/26036/1/VagnerSousaDaCosta_Monografia.pdf',
      '#6aa2a8',
    ],
    [
      'suculenta',
      'Macambira-de-flecha',
      'Encholirium spectabile',
      'Bromélia das rochas da Caatinga: em quatro anos de observação no Rio Grande do Norte, 24 espécies visitaram suas flores, entre beija-flores, morcegos, abelhas e mariposas.',
      'Neotropical Biology and Conservation (2018)',
      'https://www.revistas.unisinos.br/index.php/neotropical/article/view/nbc.2018.132.02',
      '#d8d27a',
    ],
    [
      'suculenta',
      'Breu (cipó-de-cumanã)',
      'Euphorbia phosphorea',
      'Uma das raras euforbiáceas com jeito de cacto do Brasil. O naturalista Martius a encontrou nos sertões da Bahia, e o nome lembra a luz que contavam sair do seu látex.',
      'Revista Química & Tecnologia (PUC-Rio, 2003)',
      'https://www.maxwell.vrac.puc-rio.br/7219/7219.PDF',
      '#6f9a6a',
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
    [
      'cacto',
      'Cacto-colunar-do-cerrado',
      'Pilosocereus machrisii',
      'Cacto colunar do cerrado rupestre. Um registro na Chapada dos Veadeiros descreve uma planta de 2 m, com fruto maduro roxo e mais de cem sementes.',
      'SiBBr (herbário da UnB)',
      'https://ala-hub.sibbr.gov.br/ala-hub/occurrences/2c997d91-b863-4db1-a23d-325b834b5639',
      '#5a9a5a',
    ],
    [
      'cacto',
      'Uebelmânia',
      'Uebelmannia pectinifera',
      'Cresce só nos campos rupestres da Cadeia do Espinhaço, em Minas Gerais, e está ameaçada de extinção.',
      'Universidade de Brasília',
      'https://www.repositorio.unb.br/bitstream/10482/45985/1/2022_HellenRochaMan%c3%aate.pdf',
      '#6a3a32',
    ],
    [
      'suculenta',
      'Canela-de-ema',
      'Vellozia squamata',
      'Planta-símbolo do Cerrado, de tronco fibroso que resiste ao fogo. A Embrapa estuda como germinar e guardar suas sementes para conservá-la fora da natureza.',
      'Embrapa (2021)',
      'https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/1133855/1/Boletim-caneladeema-3731.pdf',
      '#b48ad0',
    ],
    [
      'suculenta',
      'Sinningia-do-cerrado',
      'Sinningia elatior',
      'Depois do fogo, floresce em massa nas veredas: numa área estudada, o néctar das suas flores vermelhas alimentou nove espécies de beija-flores.',
      'Rodriguésia (2019)',
      'https://www.scielo.br/j/rod/a/vZPw7Cnp6rCwhYF37wvq8LS/?lang=en',
      '#d8452e',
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
    [
      'cacto',
      'Ora-pro-nóbis',
      'Pereskia aculeata',
      'Diferente da maioria dos cactos, que não têm folhas, as espécies de Pereskia têm folhas de verdade.',
      'Paubrasilia (Flora do Espírito Santo)',
      'https://core.ac.uk/download/480679222.pdf',
      '#4f8a3a',
    ],
    [
      'cacto',
      'Lepismium',
      'Lepismium cruciforme',
      'Cacto da Mata Atlântica registrado no Parque Estadual do Itacolomi, em Minas Gerais, junto com outros cactos que vivem sobre árvores e rochas.',
      'Rodriguésia (Jardim Botânico do Rio de Janeiro)',
      'https://www.scielo.br/j/rod/a/DQbWpBffjkFfkDMdkfBJQNS/?lang=en',
      '#b4406a',
    ],
    [
      'suculenta',
      'Rainha-do-abismo',
      'Sinningia leucotricha',
      'Nativa do Paraná, cresce sobre rochas a partir de uma raiz tuberosa. As folhas são cobertas por pelos que lhes dão um brilho prateado.',
      'Kew, Plants of the World Online',
      'https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:237094-2',
      '#d8dcd0',
    ],
    [
      'suculenta',
      'Dyckia-dos-costões',
      'Dyckia encholirioides',
      'Bromélia endêmica do Brasil que vive nas restingas e nos costões rochosos da Mata Atlântica, de São Paulo a Santa Catarina.',
      'Unespar (2023)',
      'https://repositorio.unespar.edu.br/bitstreams/79edcd13-57e3-404f-aeb9-02672fb1f692/download',
      '#f0902a',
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
  flora: {
    nome: 'Portaria GM/MMA nº 1.783, de 26/10/2026',
    link: 'https://dados.mma.gov.br/dataset/especies-ameacadas',
  },
};
export const conservacao = {
  'Anodorhynchus leari': ['VU', 'fauna'],
  'Tolypeutes tricinctus': ['EN', 'fauna'],
  'Chrysocyon brachyurus': ['VU', 'fauna'],
  'Myrmecophaga tridactyla': ['VU', 'fauna'],
  'Leontopithecus rosalia': ['EN', 'fauna'],
  'Brachyteles arachnoides': ['EN', 'fauna'],
  'Leopardus tigrinus': ['EN', 'fauna'],
  'Cattleya labiata': ['VU', 'flora'],
  'Cattleya tenuis': ['EN', 'flora'],
  'Cattleya walkeriana': ['VU', 'flora'],
  'Cattleya intermedia': ['VU', 'flora'],
  'Cattleya purpurata': ['VU', 'flora'],
  'Discocactus horstii': ['EN', 'flora'],
  'Discocactus pseudoinsignis': ['EN', 'flora'],
  'Uebelmannia pectinifera': ['EN', 'flora'],
  'Parides ascanius': ['VU', 'fauna'],
  'Paubrasilia echinata': ['CR', 'flora'],
  'Cariniana legalis': ['EN', 'flora'],
  'Dipteryx alata': ['VU', 'flora'],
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
  'Numida meleagris': 'https://pt.wikipedia.org/wiki/Galinha-d%27angola',
  'Catasetum macrocarpum': 'https://en.wikipedia.org/wiki/Catasetum_macrocarpum',
  'Cattleya purpurata': 'https://en.wikipedia.org/wiki/Cattleya_purpurata',
  'Uebelmannia pectinifera': 'https://en.wikipedia.org/wiki/Uebelmannia_pectinifera',
  'Pilosocereus machrisii': 'https://en.wikipedia.org/wiki/Pilosocereus_machrisii',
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

/**
 * Orquídeas que só aparecem no Orquidário da Estufa (as outras seis vêm de
 * `speciesByBiome`). Mesmo formato dos registros do mapa: tipo, nome, nome
 * científico, curiosidade, fonte, endereço da fonte e cor.
 */
export const especiesDoOrquidario = [
  [
    'orquidea',
    'Cirtopódio-das-palmeiras',
    'Cyrtopodium saintlegerianum',
    'Entre os cirtopódios da Caatinga, é o único que vive sobre outras plantas. No Brasil, aparece na Amazônia, na Caatinga e no Cerrado.',
    'Hoehnea (Instituto de Botânica de São Paulo)',
    'https://scielo.br/j/hoehnea/a/BHvM4xJs6T5WVqHF3PnDQFN/?lang=en',
    '#efc23a',
  ],
  [
    'orquidea',
    'Catasetum',
    'Catasetum macrocarpum',
    'Orquídea epífita registrada crescendo sobre árvores numa reserva do agreste de Alagoas.',
    'Diversitas Journal',
    'https://doi.org/10.17648/diversitas-journal-v6i2-1461',
    '#9ac24a',
  ],
  [
    'orquidea',
    'Epidendro-da-noite',
    'Epidendrum nocturnum',
    'Cresce sobre rochas no cerrado rupestre, e suas sementes germinam com a ajuda de fungos das raízes.',
    'CORE (estudo sobre orquídeas do Cerrado)',
    'https://core.ac.uk/works/120893072',
    '#f6f4e6',
  ],
  [
    'orquidea',
    'Cirtopódio-dos-campos',
    'Cyrtopodium eugenii',
    'Vive nos campos rupestres da Serra de Caldas Novas, em Goiás, onde foi estudada a polinização das suas flores.',
    'Universidade Federal de Goiás',
    'https://repositorio.bc.ufg.br/tede/bitstreams/a16fca05-9a1e-4ed4-8364-81f8dd5c71c6/download',
    '#e8b83a',
  ],
  [
    'orquidea',
    'Laelia-púrpura',
    'Cattleya purpurata',
    'É a flor-símbolo de Santa Catarina desde 1983, com o nome antigo de Laelia purpurata.',
    'Governo de Santa Catarina',
    'https://estado.sc.gov.br/conheca-sc/simbolos/',
    '#6e1f5e',
  ],
  [
    'orquidea',
    'Zigopétalo',
    'Zygopetalum maxillare',
    'Orquídea da Mata Atlântica do Sudeste, com flores de 4 a 5 cm.',
    'Brazil Plants',
    'https://brazilplants.com/orchidaceae/8/zygopetalum-maxillare.html',
    '#6a5ab8',
  ],
  [
    'orquidea',
    'Bifrenária',
    'Bifrenaria harrisoniae',
    'Orquídea da Mata Atlântica do Sudeste, encontrada em lugares abertos, muitas vezes sobre rochas. As flores têm cerca de 7 cm.',
    'Brazil Plants',
    'https://brazilplants.com/orchidaceae/1/bifrenaria-harrisoniae.html',
    '#a8285a',
  ],
];

/**
 * As 13 orquídeas do Orquidário, na ordem dos vasos: a prateleira de baixo
 * (5, Mata Atlântica), a do meio (4, Cerrado), a de cima (3, Caatinga) e o
 * vaso pendurado (Caatinga). É a mesma coleção nos três biomas.
 */
export const orquidario = [
  ['mata', 'Cattleya intermedia'],
  ['mata', 'Miltonia clowesii'],
  ['mata', 'Cattleya purpurata'],
  ['mata', 'Zygopetalum maxillare'],
  ['mata', 'Bifrenaria harrisoniae'],
  ['cerrado', 'Cattleya nobilior'],
  ['cerrado', 'Cattleya walkeriana'],
  ['cerrado', 'Epidendrum nocturnum'],
  ['cerrado', 'Cyrtopodium eugenii'],
  ['caatinga', 'Cattleya labiata'],
  ['caatinga', 'Cattleya tenuis'],
  ['caatinga', 'Cyrtopodium saintlegerianum'],
  ['caatinga', 'Catasetum macrocarpum'],
];

/**
 * As três galinhas-d'angola do Galinheiro. São a mesma espécie (vinda da África,
 * não de um dos biomas), cada uma com seu nome e uma curiosidade diferente.
 */
export const galinhasDoGalinheiro = [
  {
    apelido: 'Capote',
    fact: 'A galinha-d’angola veio da África, ao sul do Saara, e chegou ao Brasil com os portugueses. Capote, guiné, pintada e galinha-do-mato são alguns dos seus nomes.',
    source: 'InfoEscola',
    url: 'https://www.infoescola.com/aves/galinha-angola/',
  },
  {
    apelido: 'Guiné',
    fact: 'Para os iorubás, a galinha-d’angola se chama etu e é um animal sagrado.',
    source: 'Redalyc (Universidade Federal do Tocantins)',
    url: 'https://www.redalyc.org/journal/7375/737578461018/737578461018.pdf',
  },
  {
    apelido: 'Tôfraco',
    fact: 'O famoso canto “tô-fraco” é da fêmea. O macho faz outro som, bem menos conhecido.',
    source: 'Redalyc (Universidade Federal do Tocantins)',
    url: 'https://www.redalyc.org/journal/7375/737578461018/737578461018.pdf',
  },
];

/**
 * Borboletas da Estufa: duas por bioma, no mesmo formato dos registros do mapa
 * (tipo, nome, nome científico, curiosidade, fonte, endereço da fonte e cor).
 */
export const borboletasDaEstufa = {
  caatinga: [
    [
      'borboleta',
      'Borboleta-do-maracujá',
      'Agraulis vanillae',
      'Num levantamento na Caatinga de Salgueiro (PE), apareceu na seca e na chuva, mas bem mais na estação chuvosa: 23 contra 8 registros.',
      'Anais do CONIDIS (2017)',
      'https://editorarealize.com.br/editora/anais/conidis/2017/TRABALHO_EV074_MD1_SA15_ID256_17102017004109.pdf',
      '#ee7a24',
    ],
    [
      'borboleta',
      'Borboleta-amarela',
      'Phoebis sennae',
      'Está entre as borboletas que visitam flores numa fazenda da Caatinga no sertão da Paraíba.',
      'Anais do CONIDIS (2017)',
      'https://editorarealize.com.br/editora/anais/conidis/2017/TRABALHO_EV074_MD4_SA15_ID565_01102017132228.pdf',
      '#f6e04a',
    ],
  ],
  cerrado: [
    [
      'borboleta',
      'Morfo-azul',
      'Morpho helenor',
      'Está no guia do ICMBio para monitorar as borboletas que se alimentam de frutas no Cerrado, ao lado de outras morfos.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/assuntos/monitoramento/guia_de_identificacao_de_borboletas_cerrado_versao_final.pdf',
      '#3a8ae0',
    ],
    [
      'borboleta',
      'Borboleta-zebrinha',
      'Colobura dirce',
      'Também está no guia do ICMBio de borboletas frugívoras do Cerrado: em vez de néctar, ela se alimenta de frutas caídas.',
      'ICMBio',
      'https://www.gov.br/icmbio/pt-br/assuntos/monitoramento/guia_de_identificacao_de_borboletas_cerrado_versao_final.pdf',
      '#f2e6c0',
    ],
  ],
  mata: [
    [
      'borboleta',
      'Borboleta-da-praia',
      'Parides ascanius',
      'Foi a primeira borboleta registrada como ameaçada de extinção no Brasil, em 1973.',
      'A União',
      'https://auniao.pb.gov.br/noticias/caderno_diversidade/sumico-das-borboletas',
      '#2a2a2e',
    ],
    [
      'borboleta',
      'Morfo-branca',
      'Morpho epistrophus',
      'Uma subespécie que vive na Mata Atlântica da Paraíba está ameaçada de extinção.',
      'A União',
      'https://auniao.pb.gov.br/noticias/caderno_diversidade/sumico-das-borboletas',
      '#e8eef6',
    ],
  ],
};
