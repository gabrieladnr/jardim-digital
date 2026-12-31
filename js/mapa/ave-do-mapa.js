/**
 * A ave do mapa
 * -------------
 * No mapa, a ave do bioma fica sempre pousada no galho de cima (à noite, a coruja) e abre a
 * mesma ficha das plantas. A pena, no galho de baixo, leva à página do Poleiro, que lista as
 * seis aves; a carta, na base, leva ao Carta Animada.
 */

import { abrirFicha } from '../especies/ficha.js';
import { cartoesDasAves, fichaDoCartao } from '../especies/aves-do-poleiro.js';

export function iniciarAveDoMapa() {
  const ave = document.getElementById('poleiro-ave-mapa');
  if (!ave) return;
  const cards = cartoesDasAves();

  /** O cartão da ave que está pousada agora: a do bioma e do turno (dia ou noite) da tela. */
  function cartaoDaVez() {
    const biome = document.documentElement.dataset.biome || 'mata';
    const turno = document.documentElement.dataset.mode === 'night' ? 'noite' : 'dia';
    return cards.find((item) => item.dataset.aveBioma === biome && item.dataset.aveTurno === turno);
  }

  /** Atualiza o nome da ave pousada, para leitores de tela e para a legenda. */
  function atualizar() {
    const label = cartaoDaVez().querySelector('h3').textContent + ' · abrir a ficha';
    ave.setAttribute('aria-label', label);
    ave.title = label;
  }

  ave.addEventListener('click', () => abrirFicha({ ...fichaDoCartao(cartaoDaVez()), button: ave }));
  document.addEventListener('sitio-ambiente', atualizar);
  atualizar();
}
