/**
 * Busca e menu
 * ------------
 * A busca lê o texto das seções desta página; não consulta outros sites.
 *
 * Usa show() de navegacao.js para abrir a página de resultados.
 */

import { show } from './navegacao.js';
import { estaFora } from './fora-do-sitio.js';

export function iniciarBusca() {
  const menu = document.getElementById('site-menu'),
    toggle = document.getElementById('toggle-menu');
  const pages = [...document.querySelectorAll('section.card[id]')].filter(
    (el) => !['welcome', 'search-results', 'apoie'].includes(el.id)
  );
  const entries = pages.map((el) => ({
    id: el.id,
    title: el.querySelector('h2')?.textContent || el.id,
    text: el.textContent.replace(/\s+/g, ' ').trim(),
  }));
  const menuLinks = [...menu.querySelectorAll('a')];
  for (const link of menuLinks) {
    // Links para fora do sítio não têm seção nem cor de lugar.
    const section = link.hash && document.getElementById(link.hash.slice(1));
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
      const targetId = link.hash.slice(1);
      if (targetId === id) link.setAttribute('aria-current', 'location');
      else if (targetId === section?.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }
  addEventListener('hashchange', markMenu);
  markMenu();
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
  // Tira acentos e maiúsculas para "orquidea" achar "Orquídea".
  const normalize = (value) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  document.getElementById('site-search').addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('query').value.trim();
    const words = normalize(query).split(/\s+/).filter(Boolean);
    const found = words.length
      ? entries.filter(
          (entry) =>
            !estaFora(entry.id) && words.every((word) => normalize(entry.text).includes(word))
        )
      : [];
    const list = document.getElementById('search-list');
    list.replaceChildren();
    for (const entry of found) {
      const li = document.createElement('li'),
        a = document.createElement('a');
      a.href = '#' + entry.id;
      a.textContent = entry.title;
      li.append(a);
      list.append(li);
    }
    document.getElementById('search-count').textContent = words.length
      ? found.length + ' lugar(es) encontrado(s) para “' + query + '”.'
      : 'Digite uma palavra para começar.';
    location.hash = 'search-results';
    show();
    document.getElementById('search-results').scrollIntoView({ block: 'start' });
  });
}
