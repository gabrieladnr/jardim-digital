/**
 * Galinheiro: a cena da noite e os fichários
 * ------------------------------------------
 * A cena (assets/cenas/galinheiro.svg) é uma noite de lua no Galinheiro. Este arquivo põe
 * nela as seis galinhas dormindo no poleiro, o Galão da Massa acordado na ponta e, do lado
 * de fora da cerca, a raposinha-do-campo do Cerrado comendo cupins. Cada um é um botão que
 * abre a ficha. A raposa da cena é sempre a do Cerrado, a da rixa contada na página; no
 * mapa, à noite, aparece a raposa do bioma escolhido (js/mapa/raposa.js).
 *
 * Abaixo da cena, dois fichários com miniaturas: quem mora no Galinheiro e as três raposas,
 * uma de cada bioma, todas chamadas Cruzeiro-do-Sul.
 */

import { galinhasDoGalinheiro } from '../dados/especies.js';
import { desenhosDoCaderno, desenhoDoGalo } from '../dados/caderno-pixel.js';
import { raposas } from '../dados/raposas.js';
import { abrirFicha, nomesDosBiomas } from '../especies/ficha.js';
import { abrirGalinha } from '../especies/outras-fichas.js';
import {
  botaoSvg,
  desenharPlanta,
  fundoDeClique,
  grupoDoDesenho,
} from '../especies/desenho-pixel.js';
import { cartaoDeEspecie, preencherFichario } from '../especies/fichario.js';

const SVG = 'http://www.w3.org/2000/svg';
const PIPETA = 5; // a galinha pintada de marrom
const ORIGEM_ANGOLA = 'Galinheiro · ave de origem africana';

/** O desenho de cada ave do Galinheiro: d'angola, galinha (a Pipeta em marrom) ou o galo. */
function desenhoDaAve(ave, i) {
  if (ave.galo) return desenhoDoGalo;
  if (!ave.cientifico) return desenhosDoCaderno['Numida meleagris'];
  const galinha = desenhosDoCaderno['Gallus gallus domesticus'];
  if (i !== PIPETA) return galinha;
  return { ...galinha, cores: { ...galinha.cores, k: '#c98f4f', d: '#a8703a' } };
}

/** O mesmo desenho dormindo: o olho fechado vira um risquinho da cor das penas de sombra. */
function dormindo(desenho) {
  const sombra = desenho.cores.d || desenho.cores.k;
  return { ...desenho, cores: { ...desenho.cores, e: sombra } };
}

/** Onde cada um fica na cena (240 × 120): as galinhas e o galo no poleiro, a raposa lá fora. */
const LUGARES_NO_POLEIRO = [
  [68, 56],
  [84, 56],
  [100, 56],
  [118, 56],
  [134, 56],
  [150, 56],
  [162, 55], // o Galão da Massa, na ponta, de olho na raposa
];
const LUGAR_DA_RAPOSA = [190, 88];

/** Um botão da cena com um desenho 16 × 16. */
function botaoDaCena({ classe, x, y, rotulo, titulo, desenho, abrir }) {
  const corpo = document.createElementNS(SVG, 'g');
  corpo.setAttribute('class', `${classe}-corpo`);
  corpo.append(fundoDeClique(), grupoDoDesenho(desenho));
  return botaoSvg({ classe, x, y, rotulo, titulo, conteudo: [corpo], abrir });
}

/** Põe as aves e a raposinha na cena. */
function montarCena() {
  const camada = document.getElementById('galinheiro-moradores');
  if (!camada) return;
  const aves = galinhasDoGalinheiro.map((ave, i) => {
    const [x, y] = LUGARES_NO_POLEIRO[i];
    const desenho = desenhoDaAve(ave, i);
    const nome = `${ave.apelido}, ${ave.descricao || 'a galinha-d’angola'}`;
    return botaoDaCena({
      classe: ave.galo ? 'galinheiro-galo' : 'galinheiro-ave',
      x,
      y,
      rotulo: `${nome}${ave.galo ? ', acordado' : ', dormindo'}. Abrir a ficha.`,
      titulo: nome,
      desenho: ave.galo ? desenho : dormindo(desenho),
      abrir: (botao) => abrirGalinha(botao, i),
    });
  });
  const raposa = raposas.cerrado;
  const [x, y] = LUGAR_DA_RAPOSA;
  const daRaposa = botaoDaCena({
    classe: 'galinheiro-raposa',
    x,
    y,
    rotulo: `${raposa.apelido}, a ${raposa.nome.toLowerCase()} (${raposa.cientifico}). Abrir a ficha.`,
    titulo: `${raposa.apelido}, a ${raposa.nome.toLowerCase()}`,
    desenho: raposa.desenho,
    abrir: (botao) => abrirFichaDaRaposa(raposa, botao),
  });
  camada.replaceChildren(...aves, daRaposa);
}

/** A ficha de uma raposa, a mesma do mapa. */
function abrirFichaDaRaposa(raposa, botao) {
  abrirFicha({
    name: raposa.nome,
    scientific: raposa.cientifico,
    fact: raposa.curiosidade,
    source: raposa.fonte,
    url: raposa.link,
    apelido: raposa.apelido,
    category: 'Visita da noite',
    button: botao,
  });
}

/** Os dois fichários: as aves do Galinheiro e as raposas dos três biomas. */
function montarFicharios() {
  const listaDasAves = document.getElementById('galinheiro-aves-fichario');
  if (listaDasAves)
    preencherFichario(
      listaDasAves,
      galinhasDoGalinheiro.map((ave, i) =>
        cartaoDeEspecie({
          registro: [
            'ave',
            ave.nome || 'Galinha-d’angola',
            ave.cientifico || 'Numida meleagris',
            ave.fact,
            ave.source,
            ave.url,
          ],
          desenho: desenharPlanta(desenhoDaAve(ave, i)),
          legenda: ave.apelido,
          ficha: {
            apelido: ave.apelido,
            rotulo: ave.rotulo || ORIGEM_ANGOLA,
            desenhoProprio: ave.galo ? desenhoDoGalo : undefined,
          },
        })
      )
    );
  const listaDasRaposas = document.getElementById('galinheiro-raposas-fichario');
  if (listaDasRaposas)
    preencherFichario(
      listaDasRaposas,
      Object.entries(raposas).map(([bioma, r]) =>
        cartaoDeEspecie({
          registro: ['raposa', r.nome, r.cientifico, r.curiosidade, r.fonte, r.link],
          desenho: desenharPlanta(r.desenho),
          legenda: nomesDosBiomas[bioma],
          ficha: { apelido: r.apelido, category: 'Visita da noite' },
        })
      )
    );
}

export function iniciarGalinheiro() {
  montarCena();
  // A cena só chega quando o Galinheiro aparece na tela (js/cenas.js).
  document.addEventListener('sitio-cena', (e) => e.detail.nome === 'galinheiro' && montarCena());
  montarFicharios();
}
