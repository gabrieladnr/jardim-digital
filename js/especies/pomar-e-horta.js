/**
 * Fichários por bioma: cartões das espécies nas páginas dos lugares
 * -----------------------------------------------------------------
 * Nas páginas do Pomar de Pixels, da Horta de Bits, do Canteiro de Ervas, do Jardim Seco
 * e do Banco de Sementes, monta um cartão para cada espécie do bioma escolhido: o desenho
 * (a árvore ou a miniatura), o nome e o nome científico. Cada lista diz o tipo que mostra
 * em `data-fichario` (por exemplo, `data-fichario="cacto suculenta"`). O cartão é um botão
 * que abre a mesma ficha do mapa. Ao trocar de bioma (aviso "sitio-ambiente"), os cartões mudam.
 *
 * Os dados vêm de js/dados/especies.js, os desenhos de js/especies/desenho-pomar-horta.js
 * e de js/dados/plantas-pixel.js, e o cartão de js/especies/fichario.js.
 * Iniciado por js/especies/especies.js.
 */

import { speciesByBiome } from '../dados/especies.js';
import { frutasPixel, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { desenhosDePlantas } from '../dados/plantas-pixel.js';
import { biomaAtual } from './ficha.js';
import { desenharHortalica } from './desenho-pomar-horta.js';
import { desenharPlanta } from './desenho-pixel.js';
import { cartaoDeEspecie, preencherFichario } from './fichario.js';
import { miniaturasDasErvas, avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';

const CATEGORIAS = {
  frutifera: 'Árvores frutíferas',
  hortalica: 'Legumes, verduras e hortaliças',
  erva: 'Ervas medicinais',
  cacto: 'Cactáceas',
  suculenta: 'Floríferas e suculentas',
  semente: 'Banco de Sementes',
  lagoa: 'Plantas e algas da Lagoa Jaçanã',
  florifera: 'Árvores floríferas',
  arbusto: 'Arbustos floridos',
  flor: 'Flores do chão',
};

/** O desenho do cartão: a fruta no Pomar (#306), a miniatura nos outros lugares. */
function desenhoDoCartao(tipo, scientific) {
  if (tipo === 'frutifera')
    return frutasPixel[scientific] ? desenharPlanta(frutasPixel[scientific]) : null;
  if (tipo === 'erva') return desenharHortalica(miniaturasDasErvas[scientific]);
  if (tipo === 'hortalica') return desenharHortalica(miniaturasDaHorta[scientific]);
  const desenho = desenhosDePlantas[scientific];
  return desenho ? desenharPlanta(desenho) : null;
}

/** O cartão de um registro de js/dados/especies.js. */
function cartao(registro) {
  const [tipo, , scientific] = registro;
  return cartaoDeEspecie({
    registro,
    desenho: desenhoDoCartao(tipo, scientific),
    ficha: {
      category: CATEGORIAS[tipo],
      ...(tipo === 'erva' && {
        aviso: avisoDasErvas,
        rotulo: rotuloDaErva(scientific, CATEGORIAS[tipo]),
      }),
    },
  });
}

export function iniciarPomarEHorta() {
  const ficharios = [...document.querySelectorAll('[data-fichario]')];
  if (!ficharios.length) return;
  /** Troca os cartões pelos do bioma escolhido. */
  function montar() {
    const lista = speciesByBiome[biomaAtual()] || [];
    for (const fichario of ficharios) {
      const tipos = fichario.dataset.fichario.split(' ');
      preencherFichario(fichario, lista.filter(([tipo]) => tipos.includes(tipo)).map(cartao));
    }
  }
  document.addEventListener('sitio-ambiente', montar);
  montar();
}
