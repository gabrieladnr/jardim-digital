/**
 * Moradores do Sítio
 * ------------------
 * A lista do Guia com os bichos que têm nome próprio, no bioma escolhido, e a conta das
 * pegadas já achadas. Os bichos escondidos do mapa aparecem como pista até serem achados
 * (js/especies/achados.js). As outras espécies ficam no Caderno de achados.
 */

import {
  speciesByBiome,
  noQuintal,
  apelidos,
  nomeComApelido,
  galinhasDoGalinheiro,
} from '../dados/especies.js';
import { nhana, irere, jacare, porBioma, nomeDoMorador } from '../dados/lago.js';
import { passarinhosDaPraca } from '../dados/praca.js';
import { raposas } from '../dados/raposas.js';
import { enderecoDoLugar } from '../enderecos.js';
import { abrirFicha, biomaAtual, nomesDosBiomas } from '../especies/ficha.js';
import { abrirRegistro } from '../especies/registro.js';
import { foiAchado } from '../especies/achados.js';
import { botaoNota } from '../especies/outras-fichas.js';
import { cartoesDasAves } from '../especies/aves-do-poleiro.js';

/** Um botão com texto. */
function createButton(texto) {
  return Object.assign(document.createElement('button'), { type: 'button', textContent: texto });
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
 * aves do Poleiro com apelido (lidas dos cartões do Poleiro), bichos do lago,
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
  const aves = cartoesDasAves()
    .filter((cartao) => cartao.dataset.aveBioma === biome)
    .filter((cartao) => apelidos[cartao.querySelector('h3').textContent])
    .map((cartao) =>
      link(
        nomeComApelido(cartao.querySelector('h3').textContent),
        enderecoDoLugar('poleiro'),
        cartao.dataset.aveTurno === 'noite' ? ' · à noite' : ' · de dia'
      )
    );
  const grupos = [
    grupo('Personagens', [
      link('Matilde, a tapiti', enderecoDoLugar('toca-da-matilde'), ' · na toca, nos três biomas'),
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

/** Os bichos do mapa com nome próprio: o nome, se já foi achado, ou a pista. */
function bichosDoMapaComNome(biome) {
  return speciesByBiome[biome].flatMap((record, index) => {
    const [kind, name, scientific, , , , detail] = record;
    if (kind !== 'animal' || !apelidos[name]) return [];
    const achado = foiAchado(scientific, biome);
    const item = document.createElement('li'),
      button = createButton(achado ? nomeComApelido(name) : `Pista ${index + 1}. ${detail}`);
    if (achado) item.dataset.nome = name;
    button.dataset.especie = index;
    button.addEventListener('click', () => {
      abrirRegistro(record, button);
      button.textContent = nomeComApelido(name);
    });
    item.append(button);
    return [item];
  });
}

export function iniciarMoradores() {
  const library = document.getElementById('lista-especies-bioma');
  const counter = document.getElementById('pistas-do-bioma');
  let activeBiome;

  /** Quantos bichos das pegadas já foram achados neste bioma. */
  function count() {
    const animals = speciesByBiome[activeBiome].filter(([kind]) => kind === 'animal');
    const total = animals.filter(([, , scientific]) => foiAchado(scientific, activeBiome)).length;
    counter.textContent = `${nomesDosBiomas[activeBiome]} · ${total} de ${animals.length} animais descobertos pelas pegadas`;
  }

  /** Monta a lista do bioma escolhido. */
  function montar() {
    const biome = biomaAtual();
    if (biome === activeBiome) return;
    activeBiome = biome;
    library.replaceChildren(...moradoresComNome(biome, bichosDoMapaComNome(biome)));
    // Quem também mora no Quintal da Matilde ganha uma observação ao lado do nome.
    for (const li of library.querySelectorAll('li[data-nome]')) {
      if (noQuintal[biome].includes(li.dataset.nome)) {
        const nota = document.createElement('small');
        nota.textContent = ' · também no Quintal da Matilde';
        li.append(nota);
      }
    }
    count();
  }

  // Um achado novo (no mapa, no jogo ou numa ficha de outro lugar) revela o nome na lista.
  document.addEventListener('sitio-achado', (e) => {
    if (!activeBiome) return;
    for (const [index, [kind, name, scientific]] of speciesByBiome[activeBiome].entries()) {
      if (kind !== 'animal' || scientific !== e.detail.chave) continue;
      const naLista = library.querySelector(`[data-especie="${index}"]`);
      if (naLista && foiAchado(scientific, activeBiome)) naLista.textContent = nomeComApelido(name);
    }
    count();
  });
  document.addEventListener('sitio-ambiente', montar);
  montar();
}
