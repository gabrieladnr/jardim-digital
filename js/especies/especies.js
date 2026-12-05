/**
 * Espécies do mapa
 * ----------------
 * Põe no mapa as plantas e os bichos do bioma escolhido e abre a ficha de
 * cada um. Os dados ficam em js/dados/especies.js.
 *
 * Avisos que este módulo escuta: "sitio-ambiente" (troca de bioma) e
 * "sitio-ficha" (o jogo pede para abrir uma ficha).
 */

import {
  speciesByBiome,
  conservacao,
  categorias,
  listasOficiais,
  noQuintal,
  apelidos,
  nomeComApelido,
  wikipedia,
  especiesDoOrquidario,
  orquidario,
  galinhasDoGalinheiro,
  borboletasDaEstufa,
} from '../dados/especies.js';
import { notas } from '../dados/notas.js';
import { desenhosDePlantas, desenhosDeBorboletas } from '../dados/plantas-pixel.js';

export function iniciarEspecies() {
  // Os dados vêm de js/dados/especies.js (import no topo deste arquivo).

  const names = { caatinga: 'Caatinga', cerrado: 'Cerrado', mata: 'Mata Atlântica' };
  const beeHeadings = {
    caatinga: 'Abelhas da Caatinga',
    cerrado: 'Abelhas do Cerrado',
    mata: 'Abelhas da Mata Atlântica',
  };
  const beesByBiome = {
    caatinga: [
      [
        'Jandaíra',
        'Melipona subnitida',
        'Pesquisadores encontraram ninhos da jandaíra em troncos de umburana-de-cambão e catingueira. O oco da árvore serve de abrigo à colônia.',
        'UFERSA · Ninhos de abelhas no Semiárido',
        'https://ppgca.ufersa.edu.br/wp-content/uploads/sites/50/2019/04/Tese-Francim%C3%A1ria-Rodrigues.pdf#page=18',
      ],
      [
        'Mandaçaia-da-caatinga',
        'Melipona mandacaia',
        'A Embrapa registrou esta abelha visitando flores de aroeira. O nome mandaçaia também é usado para outra espécie, a Melipona quadrifasciata.',
        'Embrapa Semiárido · Visitantes florais',
        'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/865240/1/Kiill.pdf#page=7',
      ],
      [
        'Moça-branca',
        'Frieseomelitta doederleini',
        'Também chamada abelha-branca, foi fotografada por pesquisadores da Embrapa em uma flor masculina de baraúna na Caatinga.',
        'Embrapa Semiárido · Visitantes florais',
        'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/865240/1/Kiill.pdf#page=7',
      ],
    ],
    cerrado: [
      [
        'Uruçu-amarela-do-cerrado',
        'Melipona rufiventris',
        'Compartilha o nome uruçu-amarela com a bugia da Mata Atlântica. Estudos que compararam populações dos dois biomas encontraram diferenças genéticas.',
        'Genetics and Molecular Biology · Estudo comparativo',
        'https://www.scielo.br/j/gmb/a/NwxGZyXj8KRBcrYYsrQwZCh/?lang=en',
      ],
      [
        'Uruçu-do-chão',
        'Melipona quinquefasciata',
        'Seu ninho fica em cavidades subterrâneas. Um estudo registrou a espécie em áreas de cerrado e cerradão na Chapada do Araripe.',
        'Brazilian Journal of Biology · Ocorrência e ninhos',
        'https://www.scielo.br/j/bjb/a/KrKRfQrsTVmMjpdVnyKrmkq/?lang=en',
      ],
      [
        'Marmelada-amarela',
        'Frieseomelitta varia',
        'As células onde as larvas se desenvolvem ficam reunidas em cachos, como um pequeno cacho de uvas. A espécie foi registrada em um levantamento de ninhos no Cerrado mineiro.',
        'USP · Arquitetura do ninho',
        'https://sites.usp.br/jardimdabotanicausprp/marmelada-ou-mocinha-branca-frieseomelitta-varia/',
        [
          'Ocorrência no Cerrado · Levantamento de ninhos em Buritis',
          'https://educapes.capes.gov.br/bitstream/capes/739624/1/survey-and-distribution-of-native-stingless-be.pdf#page=2',
        ],
      ],
    ],
    mata: [
      [
        'Bugia',
        'Melipona mondury',
        'Também chamada uruçu-amarela, é registrada em fragmentos de Mata Atlântica. Em colônias estudadas na Bahia, o mel e o pólen ocupavam potes separados.',
        'Biota Neotropica · Estudo dos ninhos',
        'https://www.scielo.br/j/bn/a/RcyBTHCKpmJXW6q6yFvzj7x/?lang=en',
      ],
      [
        'Guaraipo',
        'Melipona bicolor',
        'Uma colônia pode ter mais de uma rainha ativa ao mesmo tempo. Pesquisadores acompanharam colônias com uma e com várias rainhas.',
        'Genetics and Molecular Biology · Estudo das colônias',
        'https://www.scielo.br/scielo.php?lng=en&pid=S1415-47572011000200028&script=sci_arttext&tlng=en',
        [
          'Ocorrência na Mata Atlântica · Instituto de Biociências da USP',
          'https://www.beesp.ib.usp.br/melipona_bicolor_bicolor.htm',
        ],
      ],
      [
        'Mandaçaia',
        'Melipona quadrifasciata',
        'A entrada do ninho pode ter raios de barro que convergem para uma abertura estreita, por onde passa uma abelha por vez.',
        'USP · Ficha da mandaçaia',
        'https://beesp.ib.usp.br/melipona_quadrifasciata_anthidioides.htm',
        [
          'Registros na Mata Atlântica de Santa Catarina · Epagri',
          'https://ciram.epagri.sc.gov.br/ciram_arquivos/apicultura/acervo/abelhas_sem_ferrao/folder-meliponicultura.pdf#page=2',
        ],
      ],
    ],
  };
  const kinds = {
    animal: 'Animais escondidos',
    orquidea: 'Orquídeas',
    cacto: 'Cactáceas',
    florifera: 'Árvores floríferas',
    frutifera: 'Árvores frutíferas',
    semente: 'Sementes',
    suculenta: 'Floríferas e suculentas',
  };
  const map = document.querySelector('.map');
  const layer = document.createElement('div');
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', 'Espécies do mapa');
  map.append(layer);
  const library = document.getElementById('lista-especies-bioma');
  const apiaryList = document.getElementById('apiario-fichas');
  const apiaryHeading = document.getElementById('apiario-bioma-atual');
  const apiaryButtons = [...document.querySelectorAll('[data-apiario-bioma]')];
  const biomeSelect = document.getElementById('bioma-sitio');
  const counter = document.getElementById('pistas-do-bioma');
  const dialog = document.getElementById('ficha-especie');
  const found = new Set();
  let activeBiome;
  let opener;
  // Mesmas posições nos três biomas: pistas de animais e orquídeas (selvagens) na mata do Quintal,
  // cactos dentro do canteiro do Jardim Seco (os 4 últimos números de cada lista: 2 do começo e 2 do fim),
  // floríferas no meio e frutíferas junto ao Pomar. Orquídeas e sementes têm posição guardada,
  // mas não aparecem no mapa (ver showSpecies).
  const posicoesComuns = [
    [90, 57],
    [77, 92],
    [80, 52],
    [91.5, 43],
    [27, 11],
    [31.5, 16],
    [35, 60],
    [45, 60],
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
  const positions = { caatinga: posicoesComuns, cerrado: posicoesComuns, mata: posicoesComuns };
  const forms = {
    'Melocactus zehntneri': 'redonda',
    'Discocactus horstii': 'redonda',
    'Discocactus pseudoinsignis': 'redonda',
    'Schlumbergera truncata': 'pendente',
    'Hatiora salicornioides': 'pendente',
  };
  /**
   * Desenha uma planta em pixel art (16 × 16) como SVG: cada sequência de letras iguais
   * numa linha vira um retângulo. Os dados ficam em js/dados/plantas-pixel.js.
   */
  function desenharPlanta({ cores, linhas }) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    // Os blocos ficam dentro de um <g>: o CSS do mapa pinta o primeiro <rect> solto de cada SVG com a cor do chão.
    const grupo = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svg.append(grupo);
    linhas.forEach((linha, y) => {
      for (let x = 0; x < linha.length;) {
        const letra = linha[x];
        let fim = x + 1;
        while (linha[fim] === letra) fim++;
        if (letra !== '.') {
          const bloco = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          bloco.setAttribute('x', x);
          bloco.setAttribute('y', y);
          bloco.setAttribute('width', fim - x);
          bloco.setAttribute('height', 1);
          bloco.setAttribute('fill', cores[letra]);
          grupo.append(bloco);
        }
        x = fim;
      }
    });
    return svg;
  }
  /**
   * Orquidário da Estufa: desenha as 13 orquídeas (`orquidario`, em js/dados/especies.js)
   * nos vasos da prateleira. É a mesma coleção nos três biomas, e cada orquídea abre a
   * sua ficha, com o bioma de origem no rótulo.
   */
  function montarOrquidario() {
    const camada = document.getElementById('orquidario-plantas');
    if (!camada) return;
    const SVG = 'http://www.w3.org/2000/svg';
    // Canto de cima de cada vaso (x, y) na cena da Estufa, na ordem de `orquidario`.
    const vasos = [
      [16, 126],
      [34, 126],
      [52, 126],
      [70, 126],
      [86, 126],
      [20, 96],
      [40, 96],
      [60, 96],
      [78, 96],
      [26, 66],
      [46, 66],
      [62, 66],
      [107, 64],
    ];
    const todos = [...Object.values(speciesByBiome).flat(), ...especiesDoOrquidario];
    orquidario.forEach(([bioma, cientifico], i) => {
      const registro = todos.find((r) => r[2] === cientifico);
      const desenho = desenhosDePlantas[cientifico];
      if (!registro || !desenho || !vasos[i]) return;
      const [, nome, , fact, source, url] = registro;
      const [x, y] = vasos[i];
      const planta = document.createElementNS(SVG, 'g');
      planta.setAttribute('class', 'orquidario-planta');
      planta.setAttribute('transform', `translate(${x - 1} ${y - 16})`);
      planta.setAttribute('role', 'button');
      planta.setAttribute('tabindex', '0');
      planta.setAttribute('aria-label', `${nome} (${cientifico}), ${names[bioma]}. Abrir a ficha.`);
      const titulo = document.createElementNS(SVG, 'title');
      titulo.textContent = `${nome} · ${names[bioma]}`;
      // Fundo transparente: área de clique do tamanho do desenho inteiro.
      const fundo = document.createElementNS(SVG, 'rect');
      fundo.setAttribute('class', 'orquidario-fundo');
      fundo.setAttribute('width', 16);
      fundo.setAttribute('height', 16);
      const flor = document.createElementNS(SVG, 'g');
      flor.setAttribute('class', 'orq-flor');
      flor.style.animationDelay = `${(i % 5) * 0.4}s`;
      flor.append(...desenharPlanta(desenho).childNodes);
      planta.append(titulo, fundo, flor);
      const abrir = () =>
        openSpeciesCard({
          name: nome,
          scientific: cientifico,
          fact,
          source,
          url,
          button: planta,
          rotulo: `${names[bioma]} · Orquidário`,
        });
      planta.addEventListener('click', abrir);
      planta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          abrir();
        }
      });
      camada.append(planta);
    });
  }
  /**
   * Borboletas da Estufa: as duas do bioma escolhido, desenhadas em pixel art na cena
   * e trocadas quando o bioma muda. Cada uma é um botão que abre a sua ficha.
   */
  function montarBorboletas() {
    const camada = document.getElementById('borboletas-estufa');
    if (!camada) return;
    const SVG = 'http://www.w3.org/2000/svg';
    const lugares = [
      [150, 84],
      [212, 62],
    ];
    camada.replaceChildren();
    (borboletasDaEstufa[activeBiome] || []).forEach((registro, i) => {
      const [, nome, cientifico, fact, source, url] = registro;
      const desenho = desenhosDeBorboletas[cientifico];
      if (!desenho || !lugares[i]) return;
      const [x, y] = lugares[i];
      const borboleta = document.createElementNS(SVG, 'g');
      borboleta.setAttribute('class', 'borboleta-estufa');
      borboleta.setAttribute('transform', `translate(${x} ${y})`);
      borboleta.setAttribute('role', 'button');
      borboleta.setAttribute('tabindex', '0');
      borboleta.setAttribute('aria-label', `${nome} (${cientifico}). Abrir a ficha.`);
      const titulo = document.createElementNS(SVG, 'title');
      titulo.textContent = nome;
      const fundo = document.createElementNS(SVG, 'rect');
      fundo.setAttribute('class', 'orquidario-fundo');
      fundo.setAttribute('width', 16);
      fundo.setAttribute('height', 16);
      const asas = document.createElementNS(SVG, 'g');
      asas.setAttribute('class', 'borboleta-asas');
      asas.style.animationDelay = `${i * 0.7}s`;
      asas.append(...desenharPlanta(desenho).childNodes);
      // Voo: a borboleta passeia pela Estufa (caminho no CSS, .voo-0 e .voo-1) num tamanho
      // um pouco menor (75%). O voo para quando o ponteiro ou o foco do teclado chega nela.
      const voo = document.createElementNS(SVG, 'g');
      voo.setAttribute('class', `borboleta-voo voo-${i}`);
      const corpo = document.createElementNS(SVG, 'g');
      corpo.setAttribute('transform', 'scale(0.75)');
      corpo.append(fundo, asas);
      voo.append(corpo);
      borboleta.append(titulo, voo);
      const abrir = () =>
        openSpeciesCard({
          name: nome,
          scientific: cientifico,
          fact,
          source,
          url,
          button: borboleta,
          category: 'Borboleta da Estufa',
        });
      borboleta.addEventListener('click', abrir);
      borboleta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          abrir();
        }
      });
      camada.append(borboleta);
    });
  }
  /**
   * Sementes do Banco de Sementes: as duas sementes do bioma escolhido, em pixel art, na frente
   * do armário de gavetinhas da Estufa. Cada uma abre a sua ficha.
   */
  function montarSementesDoBanco() {
    const camada = document.getElementById('sementes-banco');
    if (!camada) return;
    const SVG = 'http://www.w3.org/2000/svg';
    const lugares = [
      [236, 162],
      [280, 162],
    ];
    camada.replaceChildren();
    const sementes = (speciesByBiome[activeBiome] || []).filter(([tipo]) => tipo === 'semente');
    sementes.forEach(([, nome, cientifico, fact, source, url], i) => {
      const desenho = desenhosDePlantas[cientifico];
      if (!desenho || !lugares[i]) return;
      const [x, y] = lugares[i];
      const semente = document.createElementNS(SVG, 'g');
      semente.setAttribute('class', 'semente-banco');
      semente.setAttribute('transform', `translate(${x} ${y})`);
      semente.setAttribute('role', 'button');
      semente.setAttribute('tabindex', '0');
      semente.setAttribute('aria-label', `${nome} (${cientifico}). Abrir a ficha.`);
      const titulo = document.createElementNS(SVG, 'title');
      titulo.textContent = nome;
      const fundo = document.createElementNS(SVG, 'rect');
      fundo.setAttribute('class', 'orquidario-fundo');
      fundo.setAttribute('width', 16);
      fundo.setAttribute('height', 16);
      semente.append(titulo, fundo, ...desenharPlanta(desenho).childNodes);
      const abrir = () =>
        openSpeciesCard({
          name: nome,
          scientific: cientifico,
          fact,
          source,
          url,
          button: semente,
          category: 'Banco de Sementes',
        });
      semente.addEventListener('click', abrir);
      semente.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          abrir();
        }
      });
      camada.append(semente);
    });
  }
  /** Cria o botão invisível que fica sobre cada marcador de espécie no mapa. */
  function createButton(label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    return button;
  }
  /** Marca a espécie como vista e abre a ficha. */
  function discover(record, button, index) {
    const [kind, name, scientific, fact, source, url] = record;
    if (kind === 'animal') {
      found.add(scientific);
      const marker = layer.querySelector(`[data-especie="${index}"]`);
      marker.dataset.descoberta = 'true';
      marker.setAttribute('aria-label', name);
      marker.title = name;
      library.querySelector(`[data-especie="${index}"]`).textContent = name;
      count();
    }
    openSpeciesCard({
      name,
      scientific,
      fact,
      source,
      url,
      button,
      category: kind === 'animal' ? 'Animal encontrado' : kinds[kind],
    });
  }
  // O jogo do Quintal abre as mesmas fichas do mapa.
  document.addEventListener('sitio-ficha', (e) => {
    const { kind, ordem } = e.detail,
      list = speciesByBiome[activeBiome] || [];
    let c = 0;
    for (const [i, r] of list.entries()) {
      if (r[0] === kind) {
        if (c === ordem) {
          discover(r, document.getElementById('water-canvas'), i);
          break;
        }
        c++;
      }
    }
  });
  /** Preenche e abre a janela da ficha (<dialog>), com nome científico, curiosidade e fonte. */
  function openSpeciesCard({
    name,
    scientific,
    fact,
    source,
    url,
    button,
    category,
    extra,
    rotulo,
    aviso,
    apelido: apelidoProprio,
  }) {
    // `rotulo` substitui "bioma da tela · categoria" quando a espécie tem bioma próprio (ex.: cogumelos da toca).
    document.getElementById('ficha-categoria').textContent =
      rotulo || names[activeBiome] + ' · ' + category;
    document.getElementById('ficha-nome').textContent = name;
    document.getElementById('ficha-cientifico').textContent = scientific;
    document.getElementById('ficha-curiosidade').textContent = fact;
    // Apelido: só os bichos fixos do Sítio têm um (ver `apelidos` em js/dados/especies.js).
    // As galinhas do Galinheiro são da mesma espécie, então cada uma passa o seu (`apelido`).
    const apelido = document.getElementById('ficha-apelido');
    const nomeNoSitio = apelidoProprio || (apelidos[name] && apelidos[name][0]);
    apelido.hidden = !nomeNoSitio;
    apelido.textContent = nomeNoSitio ? `No Sítio, atende por ${nomeNoSitio}.` : '';
    // Situação de ameaça: aparece só para as espécies que estão na Lista Nacional Oficial.
    const ameaca = document.getElementById('ficha-conservacao');
    const situacao = conservacao[scientific];
    ameaca.hidden = !situacao;
    if (situacao) {
      const [sigla, lista] = situacao;
      const fonte = listasOficiais[lista];
      ameaca.replaceChildren(
        `Ameaçada de extinção: ${categorias[sigla]} (${sigla}), segundo a Lista Nacional Oficial — `,
        fonte.link
          ? Object.assign(document.createElement('a'), {
              href: fonte.link,
              textContent: fonte.nome,
              target: '_blank',
              rel: 'noopener noreferrer',
            })
          : fonte.nome,
        '.'
      );
    }
    // Aviso de segurança (por exemplo, nos cogumelos: o site não serve para identificar).
    const avisoP = document.getElementById('ficha-aviso');
    avisoP.hidden = !aviso;
    avisoP.textContent = aviso || '';
    const link = document.getElementById('ficha-fonte');
    link.textContent = 'Fonte: ' + source;
    link.href = url;
    const extraParagraph = document.getElementById('ficha-fonte-extra');
    const extraLink = extraParagraph.querySelector('a');
    extraParagraph.hidden = !extra;
    if (extra) {
      extraLink.textContent = extra[0];
      extraLink.href = extra[1];
    } else {
      extraLink.textContent = '';
      extraLink.removeAttribute('href');
    }
    // Wikipédia: fonte complementar, quando a espécie tem verbete (ver `wikipedia` nos dados).
    const wiki = document.getElementById('ficha-wikipedia');
    const wikiLink = wiki.querySelector('a');
    const verbete = wikipedia[scientific];
    wiki.hidden = !verbete;
    if (!verbete) wikiLink.removeAttribute('href');
    if (verbete) {
      wikiLink.href = verbete;
      wikiLink.textContent = verbete.startsWith('https://pt.')
        ? 'Saiba mais na Wikipédia'
        : 'Saiba mais na Wikipédia (em inglês)';
      // hreflang diz a língua da página de destino (o texto do link continua em português).
      wikiLink.hreflang = verbete.startsWith('https://pt.') ? 'pt-BR' : 'en';
    }
    opener = button;
    dialog.showModal();
  }
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  /** Atualiza o contador de espécies vistas no bioma. */
  function count() {
    const animals = speciesByBiome[activeBiome].filter(([kind]) => kind === 'animal');
    const total = animals.filter(([, , scientific]) => found.has(scientific)).length;
    counter.textContent = `${names[activeBiome]} · ${total} de ${animals.length} animais descobertos pelas pegadas`;
  }
  for (const button of apiaryButtons) {
    button.addEventListener('click', () => {
      biomeSelect.value = button.dataset.apiarioBioma;
      biomeSelect.dispatchEvent(new Event('change'));
    });
  }
  /** Mostra as abelhas do bioma no Apiário. */
  function showApiary(biome) {
    apiaryHeading.textContent = beeHeadings[biome];
    for (const button of apiaryButtons)
      button.setAttribute('aria-pressed', String(button.dataset.apiarioBioma === biome));
    const cards = beesByBiome[biome].map(([name, scientific, fact, source, url, extra]) => {
      const item = document.createElement('li');
      const button = createButton('');
      button.className = 'apiario-ficha';
      button.setAttribute('aria-haspopup', 'dialog');
      const label = document.createElement('strong'),
        latin = document.createElement('i');
      label.textContent = name;
      latin.textContent = scientific;
      button.append(label, latin);
      button.addEventListener('click', () =>
        openSpeciesCard({
          name,
          scientific,
          fact,
          source,
          url,
          button,
          category: 'Abelha nativa sem ferrão',
          extra,
        })
      );
      item.append(button);
      return item;
    });
    apiaryList.replaceChildren(...cards);
  }
  /** Troca os marcadores do mapa pelas espécies do bioma escolhido. */
  function showSpecies() {
    const biome = document.documentElement.dataset.biome || 'mata';
    if (biome === activeBiome) return;
    activeBiome = biome;
    showApiary(biome);
    const groups = new Map();
    const marks = [];
    for (const [index, record] of speciesByBiome[biome].entries()) {
      const [kind, name, scientific, , , , detail] = record;
      const isHidden = kind === 'animal' && !found.has(scientific);
      const label = isHidden ? `Pista ${index + 1}. ${detail}` : name;
      const marker = createButton('');
      marker.className = 'especie-marca';
      marker.dataset.especie = index;
      marker.dataset.tipo = kind;
      if (forms[scientific]) marker.dataset.forma = forms[scientific];
      marker.dataset.descoberta = String(kind === 'animal' && !isHidden);
      const [x, y] = positions[biome][index];
      marker.style.left = x + '%';
      marker.style.top = y + '%';
      if (kind !== 'animal') marker.style.setProperty('--tinta-especie', detail);
      marker.setAttribute('aria-label', label);
      marker.title = label;
      const art = document.createElement('span');
      art.className = 'especie-figura';
      art.setAttribute('aria-hidden', 'true');
      // Plantas com desenho próprio em pixel art; as outras (e as pegadas) seguem com o CSS.
      const desenho = kind !== 'animal' && desenhosDePlantas[scientific];
      if (desenho) {
        marker.dataset.desenho = 'pixel';
        art.append(desenharPlanta(desenho));
      }
      marker.append(art);
      marker.addEventListener('click', () => discover(record, marker, index));
      // Orquídeas e sementes não aparecem no mapa principal: elas moram no Orquidário,
      // no Banco de Sementes (dentro da Estufa) e no jogo. Continuam na lista do Guia.
      if (kind !== 'orquidea' && kind !== 'semente') marks.push(marker);

      if (!groups.has(kind)) {
        const group = document.createElement('div'),
          heading = document.createElement('h3'),
          list = document.createElement('ul');
        heading.textContent = kinds[kind];
        group.append(heading, list);
        groups.set(kind, group);
      }
      const item = document.createElement('li'),
        button = createButton(label);
      // Bicho ainda escondido não ganha a observação do Quintal: ela entregaria quem é.
      if (!isHidden) item.dataset.nome = name;
      button.dataset.especie = index;
      button.addEventListener('click', () => discover(record, button, index));
      item.append(button);
      groups.get(kind).querySelector('ul').append(item);
    }
    layer.replaceChildren(...marks);
    library.replaceChildren(...groups.values(), ...outrosMoradores(biome));
    // Quem também mora no Quintal da Matilde ganha uma observação ao lado do nome.
    for (const li of library.querySelectorAll('li[data-nome]')) {
      if (noQuintal[biome].includes(li.dataset.nome)) {
        const nota = document.createElement('small');
        const apelido = apelidos[li.dataset.nome];
        nota.textContent = apelido
          ? ` · no Quintal da Matilde, atende por ${apelido[0]}`
          : ' · também no Quintal da Matilde';
        li.append(nota);
      }
    }
    count();
  }
  /**
   * Os outros moradores do bioma, para a lista do Guia: as aves do Poleiro
   * (lidas dos cartões do próprio HTML), as abelhas do Apiário, a Matilde e o gato da Casinha.
   */
  function outrosMoradores(biome) {
    const grupo = (titulo, itens) => {
      const div = document.createElement('div'),
        h = document.createElement('h3'),
        ul = document.createElement('ul');
      h.textContent = titulo;
      ul.append(...itens);
      div.append(h, ul);
      return div;
    };
    const link = (texto, href, extra = '') => {
      const li = document.createElement('li'),
        a = Object.assign(document.createElement('a'), { href, textContent: texto });
      li.append(a, extra);
      return li;
    };
    const aves = [...document.querySelectorAll(`[data-ave-bioma="${biome}"]`)].map((cartao) =>
      link(
        nomeComApelido(cartao.querySelector('h3').textContent),
        '#poleiro',
        cartao.dataset.aveTurno === 'noite' ? ' · à noite' : ' · de dia'
      )
    );
    const abelhas = beesByBiome[biome].map(([name, scientific, fact, source, url, extra]) => {
      const li = document.createElement('li'),
        b = createButton(name);
      b.addEventListener('click', () =>
        openSpeciesCard({
          name,
          scientific,
          fact,
          source,
          url,
          button: b,
          category: 'Abelha nativa sem ferrão',
          extra,
        })
      );
      li.append(b);
      return li;
    });
    return [
      grupo('Aves do Poleiro', aves),
      grupo('Abelhas do Apiário', abelhas),
      grupo('Personagens', [
        link('Matilde, a tapiti', '#toca-da-matilde', ' · na toca, nos três biomas'),
        botaoNota('Leopardus tigrinus', ' · cochilando no sofá da Casinha, nos três biomas'),
        ...galinhasDoGalinheiro.map((galinha, i) => {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${galinha.apelido}, a galinha-d’angola`;
          b.dataset.galinha = String(i);
          li.append(b, ' · no Galinheiro, nos três biomas');
          return li;
        }),
      ]),
    ];
  }
  /** Item da lista de Moradores que abre uma ficha vinda do Obsidian (js/dados/notas.js). */
  function botaoNota(cientifico, nota) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = notas[cientifico].nome;
    b.addEventListener('click', () => abrirNota(cientifico, b));
    li.append(b, nota);
    return li;
  }
  const AVISO_COGUMELOS =
    'Atenção: este site não serve para identificar cogumelos. Muitos venenosos se parecem com os comestíveis. Não coma nenhum cogumelo colhido sem a confirmação de um especialista.';
  /** Abre a ficha de uma nota do Obsidian: as curiosidades viram o texto, a primeira fonte vira o link. */
  function abrirNota(cientifico, button) {
    const nota = notas[cientifico];
    if (!nota) return;
    const fungo = nota.grupo === 'fungo';
    openSpeciesCard({
      name: nota.nome,
      scientific: cientifico,
      fact: nota.curiosidades.join(' '),
      source: nota.fonte,
      url: nota.link,
      button,
      category: 'Morador da Casinha',
      rotulo: fungo ? `${nota.biomas.join(', ')} · Cogumelo da toca` : '',
      aviso: fungo ? AVISO_COGUMELOS : '',
    });
  }
  // Desenhos com data-ficha-nota (como o gato da Casinha) abrem a ficha em vez de seguir o link.
  // São links com role="button": Enter já funciona; a barra de espaço é tratada aqui.
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('[data-ficha-nota]');
    if (!alvo) return;
    e.preventDefault();
    abrirNota(alvo.dataset.fichaNota, alvo);
  });
  document.addEventListener('keydown', (e) => {
    const alvo = e.target.closest && e.target.closest('[data-ficha-nota]');
    if (!alvo || e.key !== ' ') return;
    e.preventDefault();
    abrirNota(alvo.dataset.fichaNota, alvo);
  });
  /** As três galinhas do Galinheiro (links do mapa com data-galinha) abrem a ficha de cada uma. */
  function abrirGalinha(alvo) {
    const galinha = galinhasDoGalinheiro[Number(alvo.dataset.galinha)];
    if (!galinha) return;
    openSpeciesCard({
      name: 'Galinha-d’angola',
      scientific: 'Numida meleagris',
      fact: galinha.fact,
      source: galinha.source,
      url: galinha.url,
      button: alvo,
      rotulo: 'Galinheiro · ave de origem africana',
      apelido: galinha.apelido,
    });
  }
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest && e.target.closest('[data-galinha]');
    if (!alvo) return;
    e.preventDefault();
    abrirGalinha(alvo);
  });
  document.addEventListener('keydown', (e) => {
    const alvo = e.target.closest && e.target.closest('[data-galinha]');
    if (!alvo || e.key !== ' ') return;
    e.preventDefault();
    abrirGalinha(alvo);
  });
  document.addEventListener('sitio-ambiente', showSpecies);
  document.addEventListener('sitio-ambiente', montarBorboletas);
  document.addEventListener('sitio-ambiente', montarSementesDoBanco);
  showSpecies();
  montarOrquidario();
  montarBorboletas();
  montarSementesDoBanco();
}
