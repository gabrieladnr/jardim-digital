/**
 * Busca
 * -----
 * A busca lê o texto das seções da página inicial e o dos lugares que têm página própria
 * (js/enderecos.js); não consulta outros sites. Nas páginas dos lugares, o formulário manda a
 * palavra para a inicial (/?busca=palavra), e os resultados aparecem aqui.
 *
 * Usa show() de navegacao.js para abrir a página de resultados.
 */

import { show } from './navegacao.js';
import { paginasNaBusca } from './enderecos.js';

export function iniciarBusca() {
  const pages = [...document.querySelectorAll('section.card[id]')].filter(
    (el) => !['welcome', 'search-results', 'apoie'].includes(el.id)
  );
  const entries = pages.map((el) => ({
    href: '#' + el.id,
    title: el.querySelector('h2')?.textContent || el.id,
    text: el.textContent.replace(/\s+/g, ' ').trim(),
  }));
  for (const { endereco, titulo, texto } of paginasNaBusca)
    entries.push({ href: endereco, title: titulo, text: texto });
  // Tira acentos e maiúsculas para "orquidea" achar "Orquídea".
  const normalize = (value) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const campo = document.getElementById('query');
  /** Procura as palavras do campo e abre a página de resultados. */
  function buscar() {
    const query = campo.value.trim();
    const words = normalize(query).split(/\s+/).filter(Boolean);
    const found = words.length
      ? entries.filter((entry) => words.every((word) => normalize(entry.text).includes(word)))
      : [];
    const list = document.getElementById('search-list');
    list.replaceChildren();
    for (const entry of found) {
      const li = document.createElement('li'),
        a = document.createElement('a');
      a.href = entry.href;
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
  }
  document.getElementById('site-search').addEventListener('submit', (e) => {
    e.preventDefault();
    buscar();
  });
  // Busca feita na página de um lugar: chega no endereço, e a palavra sai dele em seguida.
  const pedido = new URLSearchParams(location.search).get('busca');
  if (pedido !== null) {
    history.replaceState(null, '', location.pathname + location.hash);
    campo.value = pedido;
    buscar();
  }
}
