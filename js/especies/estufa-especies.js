/**
 * Espécies da Estufa
 * ------------------
 * Três coleções clicáveis dentro da cena da Estufa (assets/cenas/estufa.svg):
 * - Orquidário: as 13 orquídeas nos vasos da prateleira, iguais nos três biomas;
 * - borboletas: as duas do bioma escolhido, voando pela Estufa;
 * - Banco de Sementes: as duas sementes do bioma, na frente do armário de gavetinhas.
 * Cada uma abre a sua ficha. Borboletas e sementes mudam com o evento "sitio-ambiente".
 *
 * Abaixo da cena, em fichários com miniatura (js/especies/fichario.js, #242):
 * - Orquidário: as 13 orquídeas, com o bioma de origem (#208);
 * - Borboletário: as borboletas dos três biomas, sempre à vista (#205).
 */

import {
  speciesByBiome,
  especiesDoOrquidario,
  orquidario,
  borboletasDaEstufa,
} from '../dados/especies.js';
import { desenhosDePlantas, desenhosDeBorboletas } from '../dados/plantas-pixel.js';
import { abrirFicha, biomaAtual, nomesDosBiomas } from './ficha.js';
import { botaoSvg, desenharPlanta, fundoDeClique, grupoDoDesenho } from './desenho-pixel.js';
import { cartaoDeEspecie, preencherFichario } from './fichario.js';

const SVG = 'http://www.w3.org/2000/svg';

// Canto de cima de cada vaso (x, y) na cena da Estufa, na ordem de `orquidario`.
const VASOS = [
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
// Onde ficam as duas borboletas e as duas sementes na cena.
const LUGARES_DAS_BORBOLETAS = [
  [150, 84],
  [212, 62],
];
const LUGARES_DAS_SEMENTES = [
  [236, 162],
  [280, 162],
];

/** Função que abre a ficha de um registro [tipo, nome, científico, curiosidade, fonte, link, …]. */
function fichaDoRegistro([, name, scientific, fact, source, url], extras) {
  return (button) => abrirFicha({ name, scientific, fact, source, url, button, ...extras });
}

/**
 * Orquidário: desenha as 13 orquídeas (`orquidario`, em js/dados/especies.js) nos vasos.
 * É a mesma coleção nos três biomas; o rótulo da ficha diz o bioma de origem.
 */
function montarOrquidario() {
  const camada = document.getElementById('orquidario-plantas');
  if (!camada) return;
  const todos = [...Object.values(speciesByBiome).flat(), ...especiesDoOrquidario];
  orquidario.forEach(([bioma, cientifico], i) => {
    const registro = todos.find((r) => r[2] === cientifico);
    const desenho = desenhosDePlantas[cientifico];
    if (!registro || !desenho || !VASOS[i]) return;
    const [x, y] = VASOS[i];
    const flor = grupoDoDesenho(desenho, 'orq-flor');
    flor.style.animationDelay = `${(i % 5) * 0.4}s`;
    camada.append(
      botaoSvg({
        classe: 'orquidario-planta',
        x: x - 1,
        y: y - 16,
        rotulo: `${registro[1]} (${cientifico}), ${nomesDosBiomas[bioma]}. Abrir a ficha.`,
        titulo: `${registro[1]} · ${nomesDosBiomas[bioma]}`,
        conteudo: [fundoDeClique(), flor],
        abrir: fichaDoRegistro(registro, { rotulo: `${nomesDosBiomas[bioma]} · Orquidário` }),
      })
    );
  });
}

/**
 * Borboletas: as duas do bioma escolhido, em 75% do tamanho. O voo (caminhos .voo-0 e
 * .voo-1 no CSS) para quando o ponteiro ou o foco do teclado chega nelas.
 */
function montarBorboletas() {
  const camada = document.getElementById('borboletas-estufa');
  if (!camada) return;
  camada.replaceChildren();
  (borboletasDaEstufa[biomaAtual()] || []).forEach((registro, i) => {
    const [, nome, cientifico] = registro;
    const desenho = desenhosDeBorboletas[cientifico];
    if (!desenho || !LUGARES_DAS_BORBOLETAS[i]) return;
    const [x, y] = LUGARES_DAS_BORBOLETAS[i];
    const asas = grupoDoDesenho(desenho, 'borboleta-asas');
    asas.style.animationDelay = `${i * 0.7}s`;
    const corpo = document.createElementNS(SVG, 'g');
    corpo.setAttribute('transform', 'scale(0.75)');
    corpo.append(fundoDeClique(), asas);
    const voo = document.createElementNS(SVG, 'g');
    voo.setAttribute('class', `borboleta-voo voo-${i}`);
    voo.append(corpo);
    camada.append(
      botaoSvg({
        classe: 'borboleta-estufa',
        x,
        y,
        rotulo: `${nome} (${cientifico}). Abrir a ficha.`,
        titulo: nome,
        conteudo: [voo],
        abrir: fichaDoRegistro(registro, { category: 'Borboleta da Estufa' }),
      })
    );
  });
}

/** Banco de Sementes: as duas sementes do bioma, na frente do armário de gavetinhas. */
function montarSementesDoBanco() {
  const camada = document.getElementById('sementes-banco');
  if (!camada) return;
  camada.replaceChildren();
  const sementes = (speciesByBiome[biomaAtual()] || []).filter(([tipo]) => tipo === 'semente');
  sementes.forEach((registro, i) => {
    const [, nome, cientifico] = registro;
    const desenho = desenhosDePlantas[cientifico];
    if (!desenho || !LUGARES_DAS_SEMENTES[i]) return;
    const [x, y] = LUGARES_DAS_SEMENTES[i];
    camada.append(
      botaoSvg({
        classe: 'semente-banco',
        x,
        y,
        rotulo: `${nome} (${cientifico}). Abrir a ficha.`,
        titulo: nome,
        conteudo: [fundoDeClique(), ...desenharPlanta(desenho).childNodes],
        abrir: fichaDoRegistro(registro, { category: 'Banco de Sementes' }),
      })
    );
  });
}

/** Fichário do Orquidário: as 13 orquídeas da prateleira, com o bioma de origem. */
function montarFicharioDoOrquidario() {
  const lista = document.getElementById('orquidario-fichario');
  if (!lista) return;
  const todos = [...Object.values(speciesByBiome).flat(), ...especiesDoOrquidario];
  const cartoes = orquidario
    .map(([bioma, cientifico]) => [bioma, todos.find((r) => r[2] === cientifico)])
    .filter(([, registro]) => registro)
    .map(([bioma, registro]) =>
      cartaoDeEspecie({
        registro,
        desenho: desenharPlanta(desenhosDePlantas[registro[2]]),
        legenda: nomesDosBiomas[bioma],
        ficha: { rotulo: `${nomesDosBiomas[bioma]} · Orquidário` },
      })
    );
  preencherFichario(lista, cartoes);
}

/** Borboletário: as borboletas de cada bioma, numa lista por bioma (`data-borboletas`). */
function montarBorboletario() {
  for (const lista of document.querySelectorAll('[data-borboletas]')) {
    const bioma = lista.dataset.borboletas;
    const cartoes = (borboletasDaEstufa[bioma] || []).map((registro) =>
      cartaoDeEspecie({
        registro,
        desenho: desenharPlanta(desenhosDeBorboletas[registro[2]]),
        ficha: {
          category: 'Borboleta da Estufa',
          rotulo: `${nomesDosBiomas[bioma]} · Borboletário`,
        },
      })
    );
    preencherFichario(lista, cartoes);
  }
}

/** Monta as três coleções e troca borboletas e sementes quando o bioma muda. */
export function iniciarEstufaEspecies() {
  montarOrquidario();
  montarFicharioDoOrquidario();
  montarBorboletario();
  montarBorboletas();
  montarSementesDoBanco();
  document.addEventListener('sitio-ambiente', montarBorboletas);
  document.addEventListener('sitio-ambiente', montarSementesDoBanco);
}
