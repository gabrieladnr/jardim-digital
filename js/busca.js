/**
 * Busca
 * -----
 * A busca lê o texto dos lugares; não consulta outros sites. No Live Server, todos estão nesta
 * página. Na versão publicada, cada lugar tem a sua, e os textos vêm do busca.json, montado por
 * scripts/paginas_dos_lugares.py e baixado só na primeira busca. Nas páginas dos lugares, o
 * formulário manda a palavra para a inicial (/?busca=palavra), e os resultados aparecem aqui.
 *
 * Usa show() de navegacao.js para abrir a página de resultados.
 */

import { show } from './navegacao.js';
import { temPaginasProprias } from './enderecos.js';

export function iniciarBusca() {
  let entries;
  /** Os textos onde procurar: [{ endereco, titulo, texto }]. Lê uma vez e guarda. */
  async function lerTextos() {
    if (temPaginasProprias) {
      const resposta = await fetch(new URL('../busca.json', import.meta.url));
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return resposta.json();
    }
    return [...document.querySelectorAll('section.card[id]')]
      .filter((el) => !['welcome', 'search-results', 'apoie'].includes(el.id))
      .map((el) => ({
        endereco: '#' + el.id,
        titulo: el.querySelector('h2')?.textContent || el.id,
        texto: el.textContent.replace(/\s+/g, ' ').trim(),
      }));
  }
  // Tira acentos e maiúsculas para "orquidea" achar "Orquídea".
  const normalize = (value) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const campo = document.getElementById('query');
  /** Procura as palavras do campo e abre a página de resultados. */
  async function buscar() {
    const query = campo.value.trim();
    const contagem = document.getElementById('search-count');
    try {
      entries ??= await lerTextos();
    } catch {
      entries = undefined;
      contagem.textContent = 'A busca não carregou agora. Veja a lista no Guia dos lugares.';
      document.getElementById('search-list').replaceChildren();
      location.hash = 'search-results';
      show();
      return;
    }
    const words = normalize(query).split(/\s+/).filter(Boolean);
    const found = words.length
      ? entries.filter((entry) => words.every((word) => normalize(entry.texto).includes(word)))
      : [];
    const list = document.getElementById('search-list');
    list.replaceChildren();
    for (const entry of found) {
      const li = document.createElement('li'),
        a = document.createElement('a');
      a.href = entry.endereco;
      a.textContent = entry.titulo;
      li.append(a);
      list.append(li);
    }
    contagem.textContent = words.length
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
