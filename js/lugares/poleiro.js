/**
 * Poleiro
 * -------
 * No mapa, a ave do bioma fica sempre pousada no galho de cima (à noite, a coruja)
 * e abre a mesma ficha das plantas. A pena, no galho de baixo, leva à página do
 * Poleiro, que lista as seis aves; a carta, na base, leva ao Carta Animada.
 *
 * As fichas das aves são lidas dos cartões do próprio HTML (#poleiro), para o
 * texto ficar num lugar só.
 */

import { apelidos } from '../dados/especies.js';
import { abrirFicha } from '../especies/ficha.js';
import { miniaturaDaEspecie } from '../especies/miniatura.js';

/**
 * Lê do cartão o que a ficha mostra: nome, nome científico, curiosidade e links. Também é
 * usado pelo Caderno de achados (js/lugares/caderno-de-achados.js).
 */
export function fichaDoCartao(card) {
  const links = [...card.querySelectorAll(':scope > p a')];
  const [ouvir, fonte = ouvir] = links;
  const curiosidade = [...card.querySelectorAll('p')].find((p) =>
    p.textContent.startsWith('Curiosidade:')
  );
  return {
    name: card.querySelector('h3').textContent,
    scientific: card.querySelector('i').textContent,
    fact: curiosidade ? curiosidade.textContent.replace('Curiosidade:', '').trim() : '',
    source: fonte.textContent,
    url: fonte.href,
    extra: fonte === ouvir ? undefined : [ouvir.textContent, ouvir.href],
    category: card.dataset.aveTurno === 'noite' ? 'Coruja do Poleiro' : 'Ave de rapina do Poleiro',
  };
}

export function iniciarPoleiro() {
  const ave = document.getElementById('poleiro-ave-mapa');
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

  /** O cartão da ave que está pousada agora: a do bioma e do turno (dia ou noite) da tela. */
  function cartaoDaVez() {
    const biome = document.documentElement.dataset.biome || 'mata';
    const turno = document.documentElement.dataset.mode === 'night' ? 'noite' : 'dia';
    return cards.find((item) => item.dataset.aveBioma === biome && item.dataset.aveTurno === turno);
  }

  /** Atualiza o nome da ave pousada (para leitores de tela) e pausa o áudio fora do Poleiro. */
  function updatePerch() {
    const label = cartaoDaVez().querySelector('h3').textContent + ' · abrir a ficha';
    ave.setAttribute('aria-label', label);
    ave.title = label;
    if (!['#poleiro', '#harpia'].includes(location.hash)) {
      audio.pause();
      recording.open = false;
    }
  }

  ave.addEventListener('click', () => abrirFicha({ ...fichaDoCartao(cartaoDaVez()), button: ave }));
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
