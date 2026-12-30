/**
 * Lagoa Jaçanã: a cena dos achados
 * --------------------------------
 * A cena (assets/cenas/lagoa.svg) mostra a lagoa vista de lado. Este arquivo põe nela tudo
 * o que mora na lagoa no bioma escolhido, para a pessoa achar e guardar no Caderno de
 * achados: as quatro plantas de beira d'água nas margens, a alga no fundo e os seis bichos
 * (js/dados/lago.js): a jaçanã numa folha que boia, a irerê na água, o peixe embaixo d'água,
 * o cágado na margem, o anfíbio na outra folha e o jacaré boiando. No mapa, o cágado só
 * aparece de dia, o anfíbio e o jacaré só à noite e o peixe só pulando; aqui, todos ficam à vista, e o peixe vem com
 * um cardume da mesma espécie, só de enfeite.
 *
 * Abaixo da cena, o fichário #lagoa-bichos-fichario mostra a miniatura dos seis bichos, com
 * o apelido; as plantas e a alga já têm o fichário `data-fichario="lagoa"`.
 *
 * Cada um é um botão que abre a ficha (e conta como achado). Ao trocar de bioma (evento
 * "sitio-ambiente"), a cena é refeita.
 */

import { speciesByBiome } from '../dados/especies.js';
import { desenhosDePlantas } from '../dados/plantas-pixel.js';
import { moradoresDoLago, nomeDoMorador, porBioma } from '../dados/lago.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';
import {
  botaoSvg,
  desenharPlanta,
  fundoDeClique,
  grupoDoDesenho,
} from '../especies/desenho-pixel.js';
import { cartaoDeEspecie, preencherFichario } from '../especies/fichario.js';

const SVG = 'http://www.w3.org/2000/svg';
const CATEGORIA_DAS_PLANTAS = 'Plantas e algas da Lagoa Jaçanã';

// Onde cada um fica na cena (240 × 120), pelo canto de cima do desenho 16 × 16.
// As plantas de terra ficam nas margens; as que boiam (ninfeia, orelha-de-onça…), na água.
const LUGARES_NA_MARGEM = [
  [3, 30],
  [21, 32],
  [205, 32],
  [222, 30],
];
const LUGARES_NA_AGUA = [
  [106, 39],
  [146, 39],
  [188, 39],
];
// Os desenhos das plantas da lagoa têm um fundo de água clara (a letra "w"), feito para a
// miniatura. Na cena, a água já está desenhada: o fundo sai, e a planta que tinha muito
// fundo de água (mais de 100 quadradinhos) é uma planta que boia.
const FUNDO_DE_AGUA = 'w';
const BOIA = 100;
const LUGAR_DA_ALGA = [118, 96];
// Na ordem de moradoresDoLago(): jaçanã, irerê, peixe, cágado (dia), anfíbio e jacaré (noite).
// O cardume: mais peixes da mesma espécie, só de enfeite (o botão da ficha é o primeiro).
// `virado` faz o peixe nadar para o outro lado.
const CARDUME = [
  { x: 92, y: 86, virado: true },
  { x: 150, y: 70, virado: false },
  { x: 176, y: 92, virado: true },
];
const LUGARES_DOS_BICHOS = [
  [84, 37],
  [128, 41],
  [62, 76],
  [36, 37],
  [168, 38],
  [60, 40],
];

/** Um botão da cena com um desenho 16 × 16. */
function botaoDaCena({ x, y, rotulo, desenho, abrir }) {
  const corpo = document.createElementNS(SVG, 'g');
  corpo.setAttribute('class', 'lagoa-achado-corpo');
  corpo.append(fundoDeClique(), grupoDoDesenho(desenho));
  return botaoSvg({
    classe: 'lagoa-achado',
    x,
    y,
    rotulo: `${rotulo}. Abrir a ficha.`,
    titulo: rotulo,
    conteudo: [corpo],
    abrir,
  });
}

/** Quantos quadradinhos de fundo de água o desenho tem. */
function fundoDeAgua(desenho) {
  return desenho.linhas.join('').split(FUNDO_DE_AGUA).length - 1;
}

/** O desenho sem o fundo de água clara (a cena já tem água). */
function semFundo(desenho) {
  const { [FUNDO_DE_AGUA]: _fundo, ...cores } = desenho.cores;
  return { cores, linhas: desenho.linhas.map((l) => l.replaceAll(FUNDO_DE_AGUA, '.')) };
}

/** O botão de uma planta ou alga da lagoa, a partir do registro de js/dados/especies.js. */
function botaoDaPlanta([, nome, cientifico, curiosidade, fonte, link], [x, y]) {
  const desenho = desenhosDePlantas[cientifico];
  if (!desenho) return null;
  return botaoDaCena({
    x,
    y,
    rotulo: `${nome} (${cientifico})`,
    desenho: semFundo(desenho),
    abrir: (botao) =>
      abrirFicha({
        name: nome,
        scientific: cientifico,
        fact: curiosidade,
        source: fonte,
        url: link,
        category: CATEGORIA_DAS_PLANTAS,
        button: botao,
      }),
  });
}

/**
 * Os outros peixes do cardume, da mesma espécie do peixe do bioma. São só desenho
 * (aria-hidden): quem abre a ficha é o peixe-botão, para o leitor de tela não repetir.
 */
function cardume(peixe) {
  return CARDUME.map(({ x, y, virado }) => {
    const grupo = document.createElementNS(SVG, 'g');
    grupo.setAttribute('class', 'lagoa-cardume');
    grupo.setAttribute('aria-hidden', 'true');
    grupo.setAttribute(
      'transform',
      virado ? `translate(${x + 16} ${y}) scale(-1 1)` : `translate(${x} ${y})`
    );
    const corpo = document.createElementNS(SVG, 'g');
    corpo.setAttribute('class', 'lagoa-cardume-corpo');
    corpo.append(grupoDoDesenho(peixe.desenho));
    grupo.append(corpo);
    return grupo;
  });
}

/** Refaz a cena com as plantas, a alga e os bichos da lagoa do bioma escolhido. */
function montarCena() {
  const camada = document.getElementById('lagoa-moradores');
  if (!camada) return;
  const bioma = biomaAtual();
  const daLagoa = speciesByBiome[bioma].filter((r) => r[0] === 'lagoa');
  const algas = daLagoa.filter((r) => r[1].startsWith('Alga'));
  const plantas = daLagoa.filter((r) => !r[1].startsWith('Alga'));
  const naMargem = [...LUGARES_NA_MARGEM];
  const naAgua = [...LUGARES_NA_AGUA];
  const botoesDasPlantas = [
    ...plantas.map((r) => {
      const desenho = desenhosDePlantas[r[2]];
      const boia = desenho && fundoDeAgua(desenho) > BOIA;
      // Se faltar lugar na água (ou na margem), usa um lugar que sobrou do outro lado.
      const lugar =
        (boia ? naAgua.shift() : naMargem.shift()) || naMargem.shift() || naAgua.shift();
      return botaoDaPlanta(r, lugar);
    }),
    ...algas.map((r) => botaoDaPlanta(r, LUGAR_DA_ALGA)),
  ];
  const botoesDosBichos = moradoresDoLago(bioma).map((m, i) => {
    const [x, y] = LUGARES_DOS_BICHOS[i];
    return botaoDaCena({
      x,
      y,
      rotulo: `${nomeDoMorador(m)} (${m.cientifico})`,
      desenho: m.desenho,
      abrir: (botao) =>
        abrirFicha({
          name: m.nome,
          scientific: m.cientifico,
          fact: m.curiosidade,
          source: m.fonte,
          url: m.link,
          apelido: m.apelido,
          category: 'Bicho da lagoa',
          button: botao,
        }),
    });
  });
  const { peixe } = porBioma[bioma];
  camada.replaceChildren(
    ...cardume(peixe),
    ...[...botoesDasPlantas, ...botoesDosBichos].filter(Boolean)
  );
}

/** O fichário dos bichos: a miniatura, o nome e o apelido de cada morador da lagoa do bioma. */
function montarFichario() {
  const lista = document.getElementById('lagoa-bichos-fichario');
  if (!lista) return;
  preencherFichario(
    lista,
    moradoresDoLago(biomaAtual()).map((m) =>
      cartaoDeEspecie({
        registro: ['bicho', m.nome, m.cientifico, m.curiosidade, m.fonte, m.link],
        desenho: desenharPlanta(m.desenho),
        legenda: m.apelido,
        ficha: { apelido: m.apelido, category: 'Bicho da lagoa' },
      })
    )
  );
}

/** Refaz a cena e o fichário dos bichos com o bioma escolhido. */
function montar() {
  montarCena();
  montarFichario();
}

export function iniciarLagoa() {
  montar();
  document.addEventListener('sitio-ambiente', montar);
  // A cena só chega quando a Lagoa aparece na tela (js/cenas.js).
  document.addEventListener('sitio-cena', (e) => e.detail.nome === 'lagoa' && montarCena());
}
