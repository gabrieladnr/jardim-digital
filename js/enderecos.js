/**
 * Endereços dos lugares
 * ---------------------
 * Na versão publicada, alguns lugares têm página própria (/estufa/), recortada do index.html
 * por scripts/paginas_dos_lugares.py. O script deixa em cada página um bloco de dados
 * (id="paginas-do-sitio") com os ids que mudaram de endereço. Este módulo lê esse bloco para:
 * - levar os links antigos (#estufa) à página nova;
 * - acertar os links de dentro dos desenhos, que chegam depois da página (js/cenas.js);
 * - montar os links escritos pelo JavaScript, com enderecoDoLugar().
 *
 * No computador, com o Live Server, o bloco não existe: todos os lugares estão no index.html,
 * e nada disto age.
 */

/** Lê o bloco de dados; sem ele, devolve listas vazias. */
function lerDados() {
  const vazio = { raiz: './', ancoras: {} };
  try {
    const bloco = document.getElementById('paginas-do-sitio');
    return bloco ? { ...vazio, ...JSON.parse(bloco.textContent) } : vazio;
  } catch {
    return vazio;
  }
}

const dados = lerDados();

/** O caminho desta página até a raiz do site ("./" na inicial, "../" em /estufa/). */
export const raizDoSitio = dados.raiz;

/** Se há lugares em páginas próprias (na versão publicada, sim; no Live Server, não). */
export const temPaginasProprias = Object.keys(dados.ancoras).length > 0;

/** O link certo para um lugar a partir desta página: "#guia", "guia/" ou "../guia/". */
export function enderecoDoLugar(id) {
  if (document.getElementById(id)) return `#${id}`;
  if (Object.hasOwn(dados.ancoras, id)) return dados.raiz + dados.ancoras[id];
  return dados.raiz === './' ? `#${id}` : `${dados.raiz}#${id}`;
}

/** O id do lugar para onde um link leva, seja "#estufa" ou o endereço novo dele. */
export function lugarDoLink(link) {
  return link.dataset.ancora || decodeURIComponent(link.hash.slice(1));
}

/** Se o endereço pede um lugar que mudou de página (#estufa), vai para a página nova. */
function seguirEnderecoAntigo() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id || document.getElementById(id) || !Object.hasOwn(dados.ancoras, id)) return;
  // replace() não deixa o endereço antigo no histórico: o botão Voltar funciona como se espera.
  location.replace(dados.raiz + dados.ancoras[id]);
}

/** Acerta os links "#lugar" que apontam para algo que não está nesta página. */
function acertarLinks(raiz) {
  for (const link of raiz.querySelectorAll('a[href^="#"]'))
    link.setAttribute('href', enderecoDoLugar(link.getAttribute('href').slice(1)));
}

export function iniciarEnderecos() {
  if (!document.getElementById('paginas-do-sitio')) return;
  seguirEnderecoAntigo();
  addEventListener('hashchange', seguirEnderecoAntigo);
  document.addEventListener('sitio-cena', (e) => {
    if (e.detail.svg) acertarLinks(e.detail.svg);
  });
}
