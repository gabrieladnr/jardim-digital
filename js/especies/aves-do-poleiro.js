/**
 * As aves do Poleiro
 * ------------------
 * O texto das seis aves fica num lugar só: os cartões do Poleiro, no index.html. Este módulo
 * acha os cartões e tira deles o que a ficha mostra. É usado pela ave pousada no mapa
 * (js/mapa/ave-do-mapa.js), pelo Guia (js/lugares/moradores.js) e pelo Caderno de achados.
 *
 * Na versão publicada, o Poleiro tem página própria. As páginas que precisam das aves levam
 * uma cópia escondida dos cartões, num <template> (scripts/paginas_dos_lugares.py).
 */

/** Os cartões das aves: os do Poleiro, se ele estiver nesta página, ou os do <template>. */
export function cartoesDasAves() {
  const seletor = '[data-ave-bioma]';
  const daPagina = [...document.querySelectorAll(seletor)];
  if (daPagina.length) return daPagina;
  const copia = document.getElementById('aves-do-poleiro');
  return copia ? [...copia.content.querySelectorAll(seletor)] : [];
}

/** Lê do cartão o que a ficha mostra: nome, nome científico, curiosidade e links. */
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
