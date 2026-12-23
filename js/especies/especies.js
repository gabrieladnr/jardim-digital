/**
 * Espécies do mapa
 * ----------------
 * Põe no mapa as plantas e os bichos do bioma escolhido, monta a lista de moradores
 * do Guia e conta as pistas de animais encontradas. Os dados ficam em js/dados/especies.js.
 *
 * As outras partes das espécies ficam em módulos vizinhos:
 * - ficha.js: a janela da ficha, usada por todos;
 * - desenho-pixel.js: o desenho das plantas em pixel art;
 * - estufa-especies.js: Orquidário, borboletas e Banco de Sementes;
 * - apiario.js: as abelhas do Apiário;
 * - outras-fichas.js: fichas do Obsidian (gato, cogumelos) e as galinhas;
 * - desenho-pomar-horta.js: as árvores do Pomar e as fileiras da Horta;
 * - pomar-e-horta.js: os cartões das frutíferas e das hortaliças nas páginas do Pomar e da Horta.
 *
 * Avisos que este módulo escuta: "sitio-ambiente" (troca de bioma) e
 * "sitio-ficha" (o jogo pede para abrir uma ficha).
 */

import {
  speciesByBiome,
  noQuintal,
  apelidos,
  nomeComApelido,
  galinhasDoGalinheiro,
} from '../dados/especies.js';
import { desenhosDePlantas } from '../dados/plantas-pixel.js';
import { nhana, irere, porBioma } from '../dados/lago.js';
import { formasDasFrutas, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { desenharArvore, desenharFileira, desenharFileiraDeitada } from './desenho-pomar-horta.js';
import { miniaturasDasErvas, avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';
import { iniciarPomarEHorta } from './pomar-e-horta.js';
import { posicoesNoMapa, tiposForaDoMapa } from '../dados/posicoes-do-mapa.js';
import { abrirFicha, biomaAtual, nomesDosBiomas, iniciarFicha } from './ficha.js';
import { desenharPlanta } from './desenho-pixel.js';
import { abelhasDoBioma, iniciarApiario } from './apiario.js';
import { botaoNota, iniciarOutrasFichas } from './outras-fichas.js';
import { iniciarEstufaEspecies } from './estufa-especies.js';

export function iniciarEspecies() {
  const kinds = {
    animal: 'Animais escondidos',
    orquidea: 'Orquídeas',
    cacto: 'Cactáceas',
    florifera: 'Árvores floríferas',
    frutifera: 'Árvores frutíferas',
    semente: 'Sementes',
    suculenta: 'Floríferas e suculentas',
    hortalica: 'Legumes, verduras e hortaliças',
    erva: 'Ervas medicinais',
    arbusto: 'Arbustos floridos',
    flor: 'Flores do chão',
  };
  const map = document.querySelector('.map');
  const layer = document.createElement('div');
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', 'Espécies do mapa');
  map.append(layer);
  const library = document.getElementById('lista-especies-bioma');
  const counter = document.getElementById('pistas-do-bioma');
  const found = new Set();
  let activeBiome;
  // As posições e os tipos que ficam fora do mapa estão em js/dados/posicoes-do-mapa.js.
  const positions = { caatinga: posicoesNoMapa, cerrado: posicoesNoMapa, mata: posicoesNoMapa };
  const forms = {
    'Melocactus zehntneri': 'redonda',
    'Discocactus horstii': 'redonda',
    'Discocactus pseudoinsignis': 'redonda',
    'Schlumbergera truncata': 'pendente',
    'Hatiora salicornioides': 'pendente',
  };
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
    abrirFicha({
      name,
      scientific,
      fact,
      source,
      url,
      button,
      category: kind === 'animal' ? 'Animal encontrado' : kinds[kind],
      // Ervas: aviso de saber popular e, nas cultivadas, a origem no lugar do bioma.
      ...(kind === 'erva' && {
        aviso: avisoDasErvas,
        rotulo: rotuloDaErva(scientific, kinds[kind]),
      }),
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
  /** Atualiza o contador de espécies vistas no bioma. */
  function count() {
    const animals = speciesByBiome[activeBiome].filter(([kind]) => kind === 'animal');
    const total = animals.filter(([, , scientific]) => found.has(scientific)).length;
    counter.textContent = `${nomesDosBiomas[activeBiome]} · ${total} de ${animals.length} animais descobertos pelas pegadas`;
  }
  /**
   * Fileiras do Canteiro de Ervas em tela pequena: abaixo de 24 px de altura, ficam fáceis
   * de errar no toque (WCAG 2.2, tamanho do alvo). Aí elas viram só desenho: saem do
   * teclado e do toque, e o toque no canteiro leva à página dele, onde os cartões abrem as
   * mesmas fichas (e o Guia também lista as ervas). Em tela grande, cada fileira abre a sua.
   */
  function ajustarFileirasDeErvas() {
    const fileiras = layer.querySelectorAll('[data-desenho="fileira-deitada"]');
    const pequenas = fileiras.length > 0 && fileiras[0].getBoundingClientRect().height < 24;
    layer.toggleAttribute('data-ervas-so-desenho', pequenas);
    for (const fileira of fileiras) {
      fileira.tabIndex = pequenas ? -1 : 0;
      fileira.toggleAttribute('aria-hidden', pequenas);
    }
  }
  new ResizeObserver(ajustarFileirasDeErvas).observe(layer);

  /** Troca os marcadores do mapa pelas espécies do bioma escolhido. */
  function showSpecies() {
    const biome = biomaAtual();
    if (biome === activeBiome) return;
    activeBiome = biome;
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
      if (kind === 'frutifera') {
        // Pomar: todas as árvores têm o mesmo desenho; mudam a cor e a forma da fruta.
        marker.dataset.desenho = 'arvore';
        art.append(desenharArvore(detail, formasDasFrutas[scientific]));
      } else if (kind === 'erva') {
        // Canteiro de Ervas: cada erva é uma fileira deitada, com quatro miniaturas.
        marker.dataset.desenho = 'fileira-deitada';
        art.append(desenharFileiraDeitada(miniaturasDasErvas[scientific], detail));
      } else if (kind === 'hortalica') {
        // Horta: cada hortaliça é uma fileira do canteiro, com quatro miniaturas.
        marker.dataset.desenho = 'fileira';
        art.append(desenharFileira(miniaturasDaHorta[scientific], detail));
      } else if (desenho) {
        marker.dataset.desenho = 'pixel';
        art.append(desenharPlanta(desenho));
      }
      marker.append(art);
      marker.addEventListener('click', () => discover(record, marker, index));
      // Orquídeas e sementes não aparecem no mapa principal: elas moram no Orquidário,
      // no Banco de Sementes (dentro da Estufa) e no jogo. Continuam na lista do Guia.
      if (!tiposForaDoMapa.includes(kind)) marks.push(marker);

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
    ajustarFileirasDeErvas();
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
  /** Um item da lista do Guia que abre a ficha de um morador do lago. */
  function botaoDoLago(m, texto = m.nome, extra = '') {
    const li = document.createElement('li'),
      b = createButton(texto);
    b.addEventListener('click', () =>
      abrirFicha({
        name: m.nome,
        scientific: m.cientifico,
        fact: m.curiosidade,
        source: m.fonte,
        url: m.link,
        apelido: m.apelido,
        button: b,
        category: 'Bicho do lago',
      })
    );
    li.append(b, extra);
    return li;
  }
  /** Os bichos do lago no bioma (a Nhanã fica nos Personagens): irerê, peixe e a dupla da margem. */
  function bichosDoLago(biome) {
    const { peixe, dia, noite } = porBioma[biome];
    return [
      botaoDoLago(irere),
      botaoDoLago(peixe, peixe.nome, ' · escondido, pula se clicar na água'),
      botaoDoLago(dia, dia.nome, ' · na margem, de dia'),
      botaoDoLago(noite, noite.nome, ' · na margem, à noite'),
    ];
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
    const abelhas = abelhasDoBioma[biome].map(([name, scientific, fact, source, url, extra]) => {
      const li = document.createElement('li'),
        b = createButton(name);
      b.addEventListener('click', () =>
        abrirFicha({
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
      grupo('Bichos do lago', bichosDoLago(biome)),
      grupo('Personagens', [
        link('Matilde, a tapiti', '#toca-da-matilde', ' · na toca, nos três biomas'),
        botaoDoLago(nhana, 'Nhanã, a jaçanã', ' · nas folhas do lago, nos três biomas'),
        botaoNota('Leopardus tigrinus', ' · cochilando no sofá da Casinha, nos três biomas'),
        ...galinhasDoGalinheiro.map((galinha, i) => {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${galinha.apelido}, ${galinha.descricao || 'a galinha-d’angola'}`;
          b.dataset.galinha = String(i);
          li.append(b, ' · no Galinheiro, nos três biomas');
          return li;
        }),
      ]),
    ];
  }

  iniciarFicha();
  iniciarApiario();
  iniciarOutrasFichas();
  iniciarEstufaEspecies();
  iniciarPomarEHorta();
  document.addEventListener('sitio-ambiente', showSpecies);
  showSpecies();
}
