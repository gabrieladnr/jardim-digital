/**
 * Espécies do mapa
 * ----------------
 * Põe no mapa as plantas e os bichos do bioma escolhido, monta a lista de moradores com nome
 * do Guia e conta as pistas de animais encontradas. Os dados ficam em js/dados/especies.js.
 *
 * As outras partes das espécies ficam em módulos vizinhos:
 * - ficha.js: a janela da ficha, usada por todos;
 * - desenho-pixel.js: o desenho das plantas em pixel art;
 * - estufa-especies.js: Orquidário, borboletas e Banco de Sementes;
 * - apiario.js: as abelhas do Apiário;
 * - outras-fichas.js: fichas de js/dados/notas.js (gato, cogumelos) e as galinhas;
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
import { personagemAtual } from '../meu-sitio.js';
import { nhana, irere, jacare, porBioma, nomeDoMorador } from '../dados/lago.js';
import { passarinhosDaPraca } from '../dados/praca.js';
import { raposas } from '../dados/raposas.js';
import { formasDasFrutas, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { desenharArvore, desenharFileira, desenharFileiraDeitada } from './desenho-pomar-horta.js';
import { miniaturasDasErvas, avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';
import { iniciarPomarEHorta } from './pomar-e-horta.js';
import { posicoesNoMapa, tiposForaDoMapa } from '../dados/posicoes-do-mapa.js';
import { abrirFicha, biomaAtual, nomesDosBiomas, iniciarFicha } from './ficha.js';
import { desenharPlanta } from './desenho-pixel.js';
import { iniciarApiario } from './apiario.js';
import { foiAchado } from './achados.js';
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
  // Pegada achada: vem do registro de achados (js/especies/achados.js), que é separado por
  // bioma e fica guardado no navegador. Assim o mapa, o jogo e o Caderno sempre batem.
  const achadoAqui = (scientific) => foiAchado(scientific, activeBiome);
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
    if (kind === 'animal') revelar(index, name);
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
  /** Mostra o nome de uma pegada achada, no mapa e na lista de Moradores. */
  function revelar(index, name) {
    const marker = layer.querySelector(`[data-especie="${index}"]`);
    if (marker) {
      marker.dataset.descoberta = 'true';
      marker.setAttribute('aria-label', name);
      marker.title = name;
    }
    const naLista = library.querySelector(`[data-especie="${index}"]`);
    if (naLista) naLista.textContent = nomeComApelido(name);
  }
  // Um achado novo (no mapa, no jogo ou numa ficha de outro lugar) revela a pegada do
  // bioma em que foi achado e atualiza o contador.
  document.addEventListener('sitio-achado', (e) => {
    if (!activeBiome) return;
    for (const [index, [kind, name, scientific]] of speciesByBiome[activeBiome].entries())
      if (kind === 'animal' && scientific === e.detail.chave && achadoAqui(scientific))
        revelar(index, name);
    count();
  });
  function count() {
    const animals = speciesByBiome[activeBiome].filter(([kind]) => kind === 'animal');
    const total = animals.filter(([, , scientific]) => achadoAqui(scientific)).length;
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
      // Clicável, ela entra no mapa pelo teclado como os outros pontos: pelas setas, com o
      // Tab móvel de js/mapa/teclado-no-mapa.js (que decide qual ponto fica com tabindex 0).
      fileira.tabIndex = -1;
      fileira.toggleAttribute('aria-hidden', pequenas);
    }
  }
  new ResizeObserver(ajustarFileirasDeErvas).observe(layer);

  /** Troca os marcadores do mapa pelas espécies do bioma escolhido. */
  function showSpecies() {
    const biome = biomaAtual();
    if (biome === activeBiome) return;
    activeBiome = biome;
    const bichosComNome = [];
    const marks = [];
    for (const [index, record] of speciesByBiome[biome].entries()) {
      const [kind, name, scientific, , , , detail] = record;
      const isHidden = kind === 'animal' && !achadoAqui(scientific);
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

      // Na lista de Moradores entram só os bichos do mapa que têm nome próprio.
      // Enquanto a pegada não é achada, o nome fica escondido e aparece a pista.
      if (kind === 'animal' && apelidos[name]) {
        const item = document.createElement('li'),
          button = createButton(isHidden ? label : nomeComApelido(name));
        if (!isHidden) item.dataset.nome = name;
        button.dataset.especie = index;
        button.addEventListener('click', () => discover(record, button, index));
        item.append(button);
        bichosComNome.push(item);
      }
    }
    layer.replaceChildren(...marks);
    ajustarFileirasDeErvas();
    library.replaceChildren(...moradoresComNome(biome, bichosComNome));
    // Quem também mora no Quintal ganha uma observação ao lado do nome.
    for (const li of library.querySelectorAll('li[data-nome]')) {
      if (noQuintal[biome].includes(li.dataset.nome)) {
        const nota = document.createElement('small');
        nota.textContent = ' · também no Quintal';
        li.append(nota);
      }
    }
    count();
  }
  /** Um item da lista do Guia que abre a ficha de um morador do lago. */
  function botaoDoLago(m, texto = m.nome, extra = '', categoria = 'Bicho da lagoa') {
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
        category: categoria,
      })
    );
    li.append(b, extra);
    return li;
  }
  /**
   * A lista de Moradores do Guia: só os bichos com nome próprio. As outras espécies
   * ficam registradas no Caderno de achados. Grupos: personagens (nos três biomas),
   * aves do Poleiro com apelido (lidas dos cartões do próprio HTML), bichos do lago,
   * a raposa, os passarinhos da Praça central e os bichos do mapa.
   */
  function moradoresComNome(biome, bichosDoMapa) {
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
    const molenga = botaoNota(
      'Leopardus tigrinus',
      ' · cochilando no sofá da Casinha, nos três biomas'
    );
    molenga.querySelector('button').textContent = nomeComApelido('Gato-do-mato-pequeno');
    const aves = [...document.querySelectorAll(`[data-ave-bioma="${biome}"]`)]
      .filter((cartao) => apelidos[cartao.querySelector('h3').textContent])
      .map((cartao) =>
        link(
          nomeComApelido(cartao.querySelector('h3').textContent),
          '#poleiro',
          cartao.dataset.aveTurno === 'noite' ? ' · à noite' : ' · de dia'
        )
      );
    const grupos = [
      grupo('Personagens', [
        link(personagemAtual().completo, '#quem-cuida', ' · no Quintal, nos três biomas'),
        botaoDoLago(nhana, 'Nhanã, a jaçanã', ' · nas folhas da lagoa, nos três biomas'),
        molenga,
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
    if (aves.length) grupos.push(grupo('Aves do Poleiro', aves));
    const { peixe, dia, noite } = porBioma[biome];
    grupos.push(
      grupo('Bichos da lagoa', [
        botaoDoLago(irere, nomeDoMorador(irere), ' · nadando na lagoa'),
        botaoDoLago(peixe, nomeDoMorador(peixe), ' · escondido, pula se clicar na água'),
        botaoDoLago(dia, nomeDoMorador(dia), ' · na margem, de dia'),
        botaoDoLago(noite, nomeDoMorador(noite), ' · na margem, à noite'),
        botaoDoLago(jacare, nomeDoMorador(jacare), ' · boiando na lagoa, à noite'),
      ])
    );
    const raposa = raposas[biome];
    grupos.push(
      grupo('Visita da noite', [
        botaoDoLago(raposa, nomeDoMorador(raposa), ' · fora do Galinheiro, só à noite'),
      ])
    );
    grupos.push(
      grupo(
        'Passarinhos da praça',
        passarinhosDaPraca[biome].map((p) =>
          botaoDoLago(p, nomeDoMorador(p), ' · no chafariz da Praça central', 'Passarinho da praça')
        )
      )
    );
    if (bichosDoMapa.length) grupos.push(grupo('Bichos do mapa', bichosDoMapa));
    return grupos;
  }

  iniciarFicha();
  iniciarApiario();
  iniciarOutrasFichas();
  iniciarEstufaEspecies();
  iniciarPomarEHorta();
  document.addEventListener('sitio-ambiente', showSpecies);
  showSpecies();
}
