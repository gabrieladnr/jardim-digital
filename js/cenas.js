/**
 * Cenas em SVG
 * ------------
 * Os desenhos grandes (mapa, Estufa, Casinha, Toca) ficam em
 * assets/cenas/. No HTML, cada um tem um marcador vazio:
 *   <div class="cena" data-cena="mapa"></div>
 * Esta função busca o arquivo e troca o marcador pelo desenho. O SVG entra
 * "inline" (dentro da página, e não como <img>) para continuar respondendo
 * ao CSS (modo noturno, animações) e ao JavaScript (cliques, calendário).
 * As cenas pequenas dos lugares (data-cena-quando="aparecer") só chegam quando aparecem.
 */

import { raizDoSitio } from './enderecos.js';

// A pasta das cenas, a partir deste arquivo: vale para a página inicial e para /estufa/.
const CENAS = new URL('../assets/cenas/', import.meta.url);

/**
 * Busca o arquivo de uma cena e troca o marcador pelo desenho. Depois avisa o resto do
 * site com o evento "sitio-cena" (com o nome e o desenho), para quem enche a cena de botões.
 */
async function buscarCena(marcador) {
  const nome = marcador.dataset.cena;
  try {
    // cache: 'no-cache' faz o navegador perguntar ao servidor se o desenho mudou.
    // Sem isso, ele pode mostrar uma versão antiga da cena guardada no cache,
    // mesmo depois de a página ser atualizada. Se nada mudou, a resposta é rápida (304).
    const resposta = await fetch(new URL(`${nome}.svg`, CENAS), { cache: 'no-cache' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    // <template> lê o texto com as mesmas regras do HTML, como se o SVG
    // estivesse escrito direto na página.
    const molde = document.createElement('template');
    // Os desenhos citam arquivos a partir da raiz (assets/…, biblioteca-da-matilde/…). Numa página
    // própria, como /casinha/, o caminho ganha "../" na frente. Os links com # ficam como estão.
    const desenho = await resposta.text();
    molde.innerHTML = desenho.replace(/ href="(?=[a-z-]+\/)/g, ` href="${raizDoSitio}`);
    const svg = molde.content.querySelector('svg');
    marcador.replaceWith(svg);
    document.dispatchEvent(new CustomEvent('sitio-cena', { detail: { nome, svg } }));
  } catch (erro) {
    console.error(`Não foi possível carregar a cena "${nome}":`, erro);
  }
}

/**
 * Cenas marcadas com data-cena-quando="aparecer" (as cenas pequenas dos lugares, como a da
 * Praça central) só são buscadas quando estão para aparecer na tela, como o jogo do Quintal
 * (js/main.js). Assim a página inicial não baixa desenhos de lugares que a pessoa nem abriu.
 */
function buscarQuandoAparecer(marcador) {
  if (!('IntersectionObserver' in window)) return buscarCena(marcador);
  // rootMargin: começa a buscar um pouco antes, quando a cena está a 300 px de aparecer.
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      buscarCena(marcador);
    },
    { rootMargin: '300px' }
  );
  observador.observe(marcador);
}

/** Busca as cenas de agora ao mesmo tempo e deixa as outras para quando aparecerem. */
export async function carregarCenas() {
  const marcadores = [...document.querySelectorAll('[data-cena]')];
  const depois = marcadores.filter((m) => m.dataset.cenaQuando === 'aparecer');
  depois.forEach(buscarQuandoAparecer);
  await Promise.all(marcadores.filter((m) => !depois.includes(m)).map(buscarCena));
}
