/**
 * Mapa no celular
 * ---------------
 * No celular em pé, o mapa começa com a Casinha no meio da tela (#164) e mostra a dica de
 * arrastar e o atalho "Ver como lista", que leva ao Guia com todos os lugares.
 * Para sobrar espaço para o mapa, os controles do cabeçalho (Bioma, Modo, o olho e
 * as placas) vão para uma faixa presa no alto do menu lateral (.menu-faixa), que não
 * rola junto com as categorias; no computador, voltam para o cabeçalho.
 */

import { enderecoDoLugar, lugarDoLink } from '../enderecos.js';

const mq = matchMedia('(max-width:600px),(orientation:portrait) and (max-width:1100px)');

/** Leva os controles do cabeçalho para a faixa do menu no celular (e de volta, no computador). */
export function iniciarFaixaDoMenu() {
  const header = document.querySelector('.site-header'),
    menu = document.getElementById('site-menu');
  // Nas páginas dos lugares não há os botões do mapa (.mapa-opcoes): vão só Bioma e Modo.
  const controles = [...document.querySelectorAll('.ambiente-topo, .mapa-opcoes')];
  const faixa = document.createElement('div');
  faixa.className = 'menu-faixa';
  function arrumar() {
    if (mq.matches) {
      if (faixa.parentElement !== menu) menu.prepend(faixa);
      if (controles[0].parentElement !== faixa) faixa.append(...controles);
    } else if (controles[0].parentElement !== header) {
      header.append(...controles);
      faixa.remove();
    }
  }
  mq.addEventListener('change', arrumar);
  arrumar();
}

export function iniciarMapaCelular() {
  const box = document.getElementById('mapa');
  iniciarFaixaDoMenu();
  const dica = document.createElement('p');
  dica.className = 'arraste-dica';
  dica.textContent = '↔ arraste para explorar o mapa';
  dica.setAttribute('aria-hidden', 'true');
  const lista = Object.assign(document.createElement('a'), {
    className: 'mapa-ver-lista',
    href: enderecoDoLugar('guia'),
    textContent: 'Ver como lista',
  });
  box.after(dica, lista);
  /** Rola o mapa para deixar a Casinha (a porta de entrada do Sítio) no meio da tela. */
  function centrarNaCasinha() {
    const casinha = [...box.querySelectorAll('.pin')].find(
      (placa) => lugarDoLink(placa) === 'casinha'
    );
    if (!casinha) return;
    const centro = casinha.offsetLeft + casinha.offsetWidth / 2;
    box.scrollLeft = Math.max(0, centro - box.clientWidth / 2);
  }
  const arrumar = () => mq.matches && centrarNaCasinha();
  mq.addEventListener('change', arrumar);
  addEventListener('load', arrumar);
  arrumar();
  setTimeout(
    () =>
      box.addEventListener('scroll', () => dica.classList.add('some'), {
        once: true,
        passive: true,
      }),
    900
  );
}
