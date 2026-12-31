/**
 * Poleiro
 * -------
 * A página das seis aves: põe em cada cartão a miniatura e o apelido e cuida da gravação da
 * harpia. A ave pousada no mapa fica em js/mapa/ave-do-mapa.js.
 */

import { apelidos } from '../dados/especies.js';
import { miniaturaDaEspecie } from '../especies/miniatura.js';

export function iniciarPoleiro() {
  const cards = [...document.querySelectorAll('[data-ave-bioma]')];
  const audio = document.getElementById('harpia-audio');
  const recording = document.getElementById('poleiro-gravacao-extra');
  const feedback = document.getElementById('harpia-status');
  // Cada cartão ganha a miniatura em pixel art da ave, a mesma do Caderno de achados e da
  // ficha, no canto de cima à direita. É enfeite: o nome já está escrito no cartão.
  for (const card of cards) {
    const desenho = miniaturaDaEspecie(card.querySelector('h3 + p i')?.textContent.trim());
    if (!desenho) continue;
    const canto = document.createElement('span');
    canto.className = 'ave-miniatura';
    canto.setAttribute('aria-hidden', 'true');
    canto.append(desenho);
    card.prepend(canto);
  }
  // Cada ave tem um apelido no Sítio; ele entra no cartão logo abaixo do nome científico.
  for (const card of cards) {
    const apelido = apelidos[card.querySelector('h3').textContent];
    if (!apelido) continue;
    const linha = document.createElement('p');
    linha.className = 'ave-apelido';
    linha.append(
      'No Sítio, atende por ',
      Object.assign(document.createElement('strong'), { textContent: apelido[0] }),
      '.'
    );
    card.querySelector('h3 + p').after(linha);
  }

  /** Pausa a gravação quando a pessoa sai do Poleiro. */
  function pausarFora() {
    if (!document.getElementById('poleiro').hidden) return;
    audio.pause();
    recording.open = false;
  }

  audio.addEventListener('playing', () => {
    feedback.textContent = '';
  });
  audio.querySelector('source').addEventListener('error', () => {
    feedback.textContent =
      'O áudio externo não carregou. Use o link da gravação ou o chamado no WikiAves.';
  });
  recording.addEventListener('toggle', () => {
    if (!recording.open) audio.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
  });
  addEventListener('hashchange', pausarFora);
}
