/**
 * Cenas em SVG
 * ------------
 * Os desenhos grandes (mapa, Estufa, Casinha, Toca, Mural) ficam em
 * assets/cenas/. No HTML, cada um tem um marcador vazio:
 *   <div class="cena" data-cena="mapa"></div>
 * Esta função busca o arquivo e troca o marcador pelo desenho. O SVG entra
 * "inline" (dentro da página, e não como <img>) para continuar respondendo
 * ao CSS (modo noturno, animações) e ao JavaScript (cliques, calendário).
 */

/** Busca todas as cenas ao mesmo tempo e coloca cada uma no seu lugar. */
export async function carregarCenas() {
  const marcadores = [...document.querySelectorAll('[data-cena]')];
  await Promise.all(
    marcadores.map(async (marcador) => {
      const nome = marcador.dataset.cena;
      try {
        // cache: 'no-cache' faz o navegador perguntar ao servidor se o desenho mudou.
        // Sem isso, ele pode mostrar uma versão antiga da cena guardada no cache,
        // mesmo depois de a página ser atualizada. Se nada mudou, a resposta é rápida (304).
        const resposta = await fetch(`assets/cenas/${nome}.svg`, { cache: 'no-cache' });
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        // <template> lê o texto com as mesmas regras do HTML, como se o SVG
        // estivesse escrito direto na página.
        const molde = document.createElement('template');
        molde.innerHTML = await resposta.text();
        const svg = molde.content.querySelector('svg');
        marcador.replaceWith(svg);
      } catch (erro) {
        console.error(`Não foi possível carregar a cena "${nome}":`, erro);
      }
    })
  );
}
