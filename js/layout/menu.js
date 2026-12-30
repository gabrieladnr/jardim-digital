/**
 * Menu lateral
 * ------------
 * Abre e fecha o menu, dá a cada link a cor do lugar e marca o lugar que está aberto.
 * Serve à página inicial (js/main.js) e às páginas dos lugares (js/lugar.js).
 */

import { lugarDoLink } from '../enderecos.js';

export function iniciarMenu() {
  const menu = document.getElementById('site-menu'),
    toggle = document.getElementById('toggle-menu');
  const menuLinks = [...menu.querySelectorAll('a')];
  for (const link of menuLinks) {
    // Links para fora do Sítio (como o Almanaque e o Carta Animada) não têm seção nem cor de lugar.
    const section = document.getElementById(lugarDoLink(link));
    if (!section) continue;
    link.style.setProperty(
      '--place-color',
      getComputedStyle(section).getPropertyValue('--place-color')
    );
  }
  /** Destaca no menu o lugar que está aberto. */
  function markMenu() {
    const id = location.hash.slice(1) || 'entrada';
    const section = document.getElementById(id)?.closest('section.card');
    for (const link of menuLinks) {
      const targetId = lugarDoLink(link);
      if (targetId === id) link.setAttribute('aria-current', 'location');
      else if (targetId === section?.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  // Na página de um lugar, a marca já vem pronta no HTML (scripts/paginas_dos_lugares.py).
  if (!menu.querySelector('[aria-current="page"]')) {
    addEventListener('hashchange', markMenu);
    markMenu();
  }
  toggle.onclick = () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      menu.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  });
}
