/**
 * Poleiro
 * -------
 * A pena no mapa leva às aves do bioma; à noite aparecem as corujas.
 */

import { apelidos } from '../dados/especies.js';

export function iniciarPoleiro() {
  const marker = document.getElementById('poleiro-mapa');
  const cards = [...document.querySelectorAll('[data-ave-bioma]')];
  const discovered = new Set();
  const audio = document.getElementById('harpia-audio');
  const recording = document.getElementById('poleiro-gravacao-extra');
  const feedback = document.getElementById('harpia-status');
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
  const isPoleiro = () => ['#poleiro', '#harpia'].includes(location.hash);

  function updatePerch() {
    const biome = document.documentElement.dataset.biome || 'mata';
    const turno = document.documentElement.dataset.mode === 'night' ? 'noite' : 'dia';
    const card = cards.find(
      (item) => item.dataset.aveBioma === biome && item.dataset.aveTurno === turno
    );
    if (isPoleiro()) discovered.add(biome + turno);
    for (const item of cards) item.hidden = item !== card;
    document.getElementById('poleiro-turno').textContent =
      turno === 'noite'
        ? 'À noite, quem pousa no Poleiro é uma coruja do bioma. Troque para o modo Diurno para ver a ave de rapina do dia.'
        : 'De dia, o Poleiro recebe uma ave de rapina do bioma. No modo Noturno, ela dá lugar a uma coruja.';
    const revealed = discovered.has(biome + turno);
    const label = revealed
      ? card.querySelector('h3').textContent + ' · abrir a ficha'
      : 'Investigar a pena no poleiro';
    marker.classList.toggle('encontrada', revealed);
    marker.setAttribute('aria-label', label);
    marker.title = label;
    if (biome !== 'mata' || turno === 'noite' || !isPoleiro()) {
      audio.pause();
      recording.open = false;
    }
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
  document.addEventListener('sitio-ambiente', updatePerch);
  addEventListener('hashchange', updatePerch);
  updatePerch();
}
