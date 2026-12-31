/**
 * Caderno de achados
 * ------------------
 * Seção da Biblioteca (#163): um catálogo com a miniatura de todas as espécies do Sítio,
 * separado por bioma (abas) e, dentro de cada bioma, por tipo (bichos, aves, passarinhos
 * da praça, abelhas,
 * borboletas, orquídeas, cactos, árvores, Pomar, Horta, Canteiro, sementes, arbustos,
 * flores, paisagem e cogumelos). Mostra só a espécie, sem o apelido dos bichos do Sítio.
 *
 * O que a pessoa ainda não achou aparece como silhueta, sem nome. "Achar" é abrir a ficha
 * da espécie em qualquer parte do site ou descobri-la no Banho de Mangueira (o registro
 * fica em js/especies/achados.js). Cada tipo tem um contador, e o botão "Ver todas as
 * espécies" mostra o catálogo inteiro, para quem não quer procurar. Abrir uma ficha pelo
 * Caderno não conta como achado.
 */

import {
  speciesByBiome,
  especiesDoOrquidario,
  orquidario,
  borboletasDaEstufa,
  galinhasDoGalinheiro,
} from '../dados/especies.js';
import { moradoresDoLago } from '../dados/lago.js';
import { raposas } from '../dados/raposas.js';
import { passarinhosDaPraca } from '../dados/praca.js';
import { avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';
import { paisagemClicavel } from '../dados/paisagem-clicavel.js';
import { notas } from '../dados/notas.js';
import { abelhasDoBioma } from '../especies/apiario.js';
import { abrirFicha, nomesDosBiomas } from '../especies/ficha.js';
import { abrirNota } from '../especies/outras-fichas.js';
import { achadosDoBioma, biomaDoSitio } from '../especies/achados.js';
import { miniatura } from '../especies/miniatura.js';
import { cartoesDasAves, fichaDoCartao } from '../especies/aves-do-poleiro.js';

const BIOMAS = ['caatinga', 'cerrado', 'mata'];

// A tapiti (a espécie da Matilde) não tem registro na lista de espécies: a ficha fica aqui.
// Exportada também para o espelho do site no Obsidian (scripts/exportar_especies.mjs).
export const TAPITI = {
  name: 'Tapiti',
  scientific: 'Sylvilagus brasiliensis',
  fact: 'Também chamado de coelho-do-mato, é o único coelho nativo do Brasil e come só plantas.',
  source: 'UFMG · Carvalho (2022), uso do habitat pelo tapiti',
  url: 'https://repositorio.ufmg.br/items/90472d1a-5c90-47a9-a7e2-5ed9a183b654/full',
  category: 'Bicho do Sítio',
};

// Títulos dos tipos da lista de espécies (js/dados/especies.js), na ordem do Caderno.
const TIPOS_DAS_PLANTAS = [
  ['orquidea', 'Orquídeas', 'Orquídeas'],
  [['cacto', 'suculenta'], 'Cactos e suculentas', 'Cactáceas'],
  ['florifera', 'Árvores floríferas', 'Árvores floríferas'],
  ['frutifera', 'Frutíferas do Pomar', 'Árvores frutíferas'],
  ['hortalica', 'Hortaliças da Horta', 'Legumes, verduras e hortaliças'],
  ['erva', 'Ervas do Canteiro', 'Ervas medicinais'],
  ['semente', 'Sementes', 'Sementes'],
  ['lagoa', 'Plantas e algas da Lagoa Jaçanã', 'Plantas e algas da lagoa'],
  ['arbusto', 'Arbustos floridos', 'Arbustos floridos'],
  ['flor', 'Flores do chão', 'Flores do chão'],
];

/** A miniatura de uma espécie (js/especies/miniatura.js), ou um espaço vazio se não houver. */
function miniaturaOuVazio(tipo, cientifico) {
  return miniatura(tipo, cientifico) || document.createElement('span');
}

/** Um item do Caderno a partir de um registro [tipo, nome, científico, curiosidade, fonte, link, cor]. */
function doRegistro(registro, categoria) {
  const [tipo, name, scientific, fact, source, url] = registro;
  return {
    nome: name,
    cientifico: scientific,
    desenho: () => miniaturaOuVazio(tipo, scientific),
    abrir: (button) =>
      abrirFicha({
        name,
        scientific,
        fact,
        source,
        url,
        button,
        category: categoria,
        semAchado: true,
        ...(tipo === 'erva' && {
          aviso: avisoDasErvas,
          rotulo: rotuloDaErva(scientific, categoria),
        }),
      }),
  };
}

/** Um bicho com desenho do Caderno e ficha pronta (aves do Poleiro, abelhas, Galinheiro…). */
function doBicho(ficha) {
  return {
    nome: ficha.name,
    cientifico: ficha.scientific,
    desenho: () => miniaturaOuVazio('', ficha.scientific),
    abrir: (button) => abrirFicha({ ...ficha, button, semAchado: true }),
  };
}

/** Tira as repetições (a mesma espécie duas vezes no mesmo tipo). */
function semRepetir(itens) {
  const vistos = new Set();
  return itens.filter((item) => !vistos.has(item.cientifico) && vistos.add(item.cientifico));
}

/** Todos os tipos de um bioma, cada um com a lista de espécies, na ordem do Caderno. */
function tiposDoBioma(bioma) {
  const lista = speciesByBiome[bioma];
  const doTipo = (tipos) => lista.filter(([t]) => [].concat(tipos).includes(t));
  const orquideasDoOrquidario = orquidario
    .filter(([b]) => b === bioma)
    .map(([, cientifico]) => especiesDoOrquidario.find((r) => r[2] === cientifico))
    .filter(Boolean);
  const aves = cartoesDasAves()
    .filter((cartao) => cartao.dataset.aveBioma === bioma)
    .map((cartao) => doBicho(fichaDoCartao(cartao)));
  const abelhas = abelhasDoBioma[bioma].map(([name, scientific, fact, source, url, extra]) =>
    doBicho({ name, scientific, fact, source, url, extra, category: 'Abelha nativa sem ferrão' })
  );
  const [angola] = galinhasDoGalinheiro;
  const galinha = galinhasDoGalinheiro.find((g) => g.cientifico === 'Gallus gallus domesticus');
  const daNota = (cientifico) => ({
    nome: notas[cientifico].nome,
    cientifico,
    desenho: () => miniaturaOuVazio('', cientifico),
    abrir: (button) => abrirNota(cientifico, button, { semAchado: true }),
  });
  const cogumelos = Object.entries(notas)
    .filter(([, nota]) => nota.grupo === 'fungo' && nota.biomas.includes(nomesDosBiomas[bioma]))
    .map(([cientifico]) => daNota(cientifico));
  // semRepetir: a mesma espécie pode aparecer em dois lugares do mapa (o capim-dourado).
  const paisagem = semRepetir(
    paisagemClicavel[bioma]
      .filter((ponto) => ponto.cientifico && !lista.some((r) => r[2] === ponto.cientifico))
      .map((ponto) =>
        doBicho({
          name: ponto.nome,
          scientific: ponto.cientifico,
          fact: ponto.curiosidade,
          source: ponto.fonte,
          url: ponto.link,
          category: 'Paisagem do bioma',
        })
      )
  );
  return [
    ['Bichos do mapa', doTipo('animal').map((r) => doRegistro(r, 'Animal encontrado'))],
    ['Aves do Poleiro', aves],
    [
      'Passarinhos da praça',
      passarinhosDaPraca[bioma].map((p) =>
        doBicho({
          name: p.nome,
          scientific: p.cientifico,
          fact: p.curiosidade,
          source: p.fonte,
          url: p.link,
          apelido: p.apelido,
          category: 'Passarinho da praça',
        })
      ),
    ],
    ['Abelhas do Apiário', abelhas],
    [
      'Borboletas da Estufa',
      borboletasDaEstufa[bioma].map((r) => doRegistro(r, 'Borboleta da Estufa')),
    ],
    [
      'Bichos da casa e do quintal',
      [
        daNota('Leopardus tigrinus'),
        doBicho(TAPITI),
        doBicho({
          name: 'Galinha-d’angola',
          scientific: 'Numida meleagris',
          fact: angola.fact,
          source: angola.source,
          url: angola.url,
          rotulo: 'Galinheiro · ave de origem africana',
        }),
        doBicho({
          name: 'Galinha',
          scientific: galinha.cientifico,
          fact: galinha.fact,
          source: galinha.source,
          url: galinha.url,
          rotulo: galinha.rotulo,
        }),
      ],
    ],
    [
      'Bichos da lagoa',
      moradoresDoLago(bioma).map((m) =>
        doBicho({
          name: m.nome,
          scientific: m.cientifico,
          fact: m.curiosidade,
          source: m.fonte,
          url: m.link,
          apelido: m.apelido,
          category: 'Bicho da lagoa',
        })
      ),
    ],
    [
      'Visita da noite',
      [raposas[bioma]].map((r) =>
        doBicho({
          name: r.nome,
          scientific: r.cientifico,
          fact: r.curiosidade,
          source: r.fonte,
          url: r.link,
          apelido: r.apelido,
          category: 'Visita da noite',
        })
      ),
    ],
    ...TIPOS_DAS_PLANTAS.map(([tipos, titulo, categoria]) => [
      titulo,
      semRepetir(
        [...doTipo(tipos), ...(tipos === 'orquidea' ? orquideasDoOrquidario : [])].map((r) =>
          doRegistro(r, categoria)
        )
      ),
    ]),
    ['Paisagem', paisagem],
    ['Cogumelos da toca', cogumelos],
  ].filter(([, itens]) => itens.length);
}

export function iniciarCadernoDeAchados() {
  const caixa = document.getElementById('caderno-catalogo');
  if (!caixa) return;
  const abas = [...document.querySelectorAll('[data-caderno-bioma]')];
  const verTodas = document.getElementById('caderno-ver-todas');
  const resumo = document.getElementById('caderno-resumo');
  // Dentro da Biblioteca, os títulos dos grupos são h4; na página própria do Caderno, h3.
  const nivel = caixa.closest('section.card').id === 'caderno-de-achados' ? 'h3' : 'h4';
  // Com os enfeites do mapa escondidos (js/mapa/enfeites.js), avisa como trazê-los de volta.
  try {
    document.getElementById('caderno-sem-enfeites').hidden =
      localStorage.getItem('sitio-enfeites') !== 'escondidos';
  } catch {
    // Sem armazenamento, os enfeites estão sempre à vista: o aviso continua escondido.
  }
  let bioma = biomaDoSitio();
  let todas = false;

  /**
   * Um cartão do catálogo: a miniatura com nome (achada) ou a silhueta sem nome. Com
   * "Ver todas as espécies", a que ainda não foi achada neste bioma aparece com nome, mas
   * clarinha e com o selo "ainda não achada", para não parecer que já foi achada.
   */
  function cartao(item, achado) {
    const li = document.createElement('li');
    const figura = document.createElement('span');
    figura.className = 'caderno-desenho';
    figura.append(item.desenho());
    if (!achado && !todas) {
      li.className = 'caderno-silhueta';
      const nome = Object.assign(document.createElement('span'), {
        className: 'caderno-nome',
        textContent: '?',
      });
      li.setAttribute('aria-label', 'Espécie ainda não achada');
      li.append(figura, nome);
      return li;
    }
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'cartao-especie caderno-cartao';
    botao.append(
      figura,
      Object.assign(document.createElement('strong'), {
        className: 'caderno-nome',
        textContent: item.nome,
      }),
      Object.assign(document.createElement('i'), { textContent: item.cientifico })
    );
    if (!achado) {
      botao.classList.add('caderno-ainda');
      botao.append(
        Object.assign(document.createElement('small'), {
          className: 'caderno-selo',
          textContent: 'ainda não achada',
        })
      );
    }
    botao.addEventListener('click', () => item.abrir(botao));
    li.append(botao);
    return li;
  }

  /** Monta o catálogo do bioma da aba escolhida, com o contador de cada tipo. */
  function montar() {
    const achados = achadosDoBioma(bioma);
    let total = 0,
      achadasNoBioma = 0;
    const grupos = tiposDoBioma(bioma).map(([titulo, itens]) => {
      const achadas = itens.filter((item) => achados.has(item.cientifico)).length;
      total += itens.length;
      achadasNoBioma += achadas;
      const grupo = document.createElement('section');
      grupo.className = 'caderno-grupo';
      const h = document.createElement(nivel);
      h.append(
        titulo + ' ',
        Object.assign(document.createElement('small'), {
          textContent: `${achadas} de ${itens.length}`,
        })
      );
      const ul = document.createElement('ul');
      ul.className = 'caderno-lista';
      ul.append(...itens.map((item) => cartao(item, achados.has(item.cientifico))));
      grupo.append(h, ul);
      return grupo;
    });
    caixa.replaceChildren(...grupos);
    resumo.textContent = `${nomesDosBiomas[bioma]}: ${achadasNoBioma} de ${total} espécies achadas.`;
    for (const aba of abas)
      aba.setAttribute('aria-pressed', String(aba.dataset.cadernoBioma === bioma));
  }

  for (const aba of abas)
    aba.addEventListener('click', () => {
      bioma = aba.dataset.cadernoBioma;
      montar();
    });
  verTodas.addEventListener('click', () => {
    todas = !todas;
    verTodas.setAttribute('aria-pressed', String(todas));
    montar();
  });
  // Trocar o bioma do site leva o Caderno junto; um achado novo atualiza o catálogo.
  document.addEventListener('sitio-ambiente', () => {
    if (BIOMAS.includes(biomaDoSitio())) bioma = biomaDoSitio();
    montar();
  });
  document.addEventListener('sitio-achado', montar);
  montar();
}
