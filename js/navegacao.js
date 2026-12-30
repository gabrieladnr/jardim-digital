/**
 * Navegação entre lugares
 * -----------------------
 * O trecho depois de # no endereço (por exemplo, #casinha) escolhe qual
 * lugar aparece. Só um <section class="card"> fica visível por vez.
 */

import { estaFora } from './fora-do-sitio.js';

// Elementos lidos quando a página começa (veja iniciarNavegacao).
let pins = [],
  welcome,
  transcript;

/** Mostra o lugar indicado no endereço e esconde os outros. Usada também pela busca. */
export function show() {
  const pedido = document.getElementById(location.hash.slice(1));
  // Um lugar que ficou fora do sítio não abre: o endereço dele mostra o mapa.
  const secao = pedido && pedido.closest('section.card');
  const target = pedido && (estaFora(pedido.id) || estaFora(secao?.id)) ? null : pedido;
  const selected = target && target.closest('section.card');
  const persistent = new Set(['welcome']);
  document.querySelectorAll('section.card').forEach((section) => {
    if (!persistent.has(section.id)) section.hidden = section !== selected;
  });
  for (const pin of pins) {
    if (selected && pin.hash === '#' + selected.id) pin.setAttribute('aria-current', 'location');
    else pin.removeAttribute('aria-current');
  }
  welcome.hidden = Boolean(selected && selected !== welcome);
  // Se o alvo está dentro de um <details> fechado (por exemplo, #moradores),
  // abre o details para o link levar direto ao conteúdo.
  let abriu = null;
  for (let d = target && target.closest('details'); d; d = d.parentElement.closest('details')) {
    if (!d.open) {
      d.open = true;
      abriu = d;
    }
  }
  // Rola até o details aberto, para o título dele aparecer abaixo do topo fixo.
  if (abriu) abriu.scrollIntoView({ block: 'start' });
  if (selected) {
    const focusTarget = target || selected;
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
  }
}

/** Começa a navegação: guarda as placas e escuta mudanças no endereço. */
export function iniciarNavegacao() {
  pins = [...document.querySelectorAll('.pin')];
  welcome = document.getElementById('welcome') || document.createElement('section');
  transcript = document.getElementById('transcricoes');
  addEventListener('hashchange', show);
  show();
}
