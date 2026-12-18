/**
 * Legendas do mapa
 * ----------------
 * Quando o mouse passa por um ponto clicável do mapa (planta, árvore, fileira, bicho,
 * ave, pena, carta, galinha, toca) ou quando ele recebe o foco do teclado, aparece
 * embaixo dele uma plaquinha com o nome: a mesma legenda para todos.
 * Ela substitui a dica do navegador (o atributo `title`), que demora a aparecer e
 * não aparece no foco do teclado. As placas dos lugares (.pin) já são legendas e ficam de fora.
 *
 * O texto vem de `data-legenda`, se o ponto tiver; senão, do `title` ou do `aria-label`.
 * A legenda é só visual (`aria-hidden`): o leitor de tela continua lendo o `aria-label`.
 */

const PONTOS =
  '.map .especie-marca, #poleiro-ave-mapa, #poleiro-mapa, #poleiro-carta, ' +
  '.map svg a.galinha-link, #matilde-burrow';

/** Texto curto da legenda: tira o "· abrir a ficha" e o "Abrir a ficha." do fim. */
function textoDaLegenda(ponto) {
  const texto =
    ponto.dataset.legenda || ponto.getAttribute('title') || ponto.getAttribute('aria-label') || '';
  return texto
    .replace(/\s*·\s*abrir a ficha$/i, '')
    .replace(/\.?\s*Abrir a ficha\.?$/i, '')
    .trim();
}

export function iniciarLegendasDoMapa() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  const legenda = document.createElement('div');
  legenda.className = 'mapa-legenda';
  legenda.setAttribute('aria-hidden', 'true');
  legenda.hidden = true;
  mapa.append(legenda);

  /** Mostra a legenda embaixo do ponto, centralizada, sem sair das bordas do mapa. */
  function mostrar(ponto) {
    // A dica do navegador sairia junto com a legenda: o texto passa para data-legenda.
    if (ponto.hasAttribute('title')) {
      ponto.dataset.legenda = ponto.dataset.legenda || ponto.getAttribute('title');
      ponto.removeAttribute('title');
    }
    const texto = textoDaLegenda(ponto);
    if (!texto) return;
    legenda.textContent = texto;
    legenda.hidden = false;
    const caixa = mapa.getBoundingClientRect();
    const alvo = ponto.getBoundingClientRect();
    const largura = legenda.offsetWidth;
    const centro = alvo.left + alvo.width / 2 - caixa.left;
    const esquerda = Math.min(Math.max(centro - largura / 2, 2), caixa.width - largura - 2);
    const embaixo = alvo.bottom - caixa.top + 2;
    // Perto da borda de baixo, a legenda vai para cima do ponto.
    const topo =
      embaixo + legenda.offsetHeight > caixa.height - 2
        ? alvo.top - caixa.top - legenda.offsetHeight - 2
        : embaixo;
    legenda.style.left = `${esquerda}px`;
    legenda.style.top = `${topo}px`;
  }
  const esconder = () => {
    legenda.hidden = true;
  };

  mapa.addEventListener('pointerover', (e) => {
    const ponto = e.target.closest(PONTOS);
    if (ponto) mostrar(ponto);
  });
  mapa.addEventListener('pointerout', (e) => {
    const ponto = e.target.closest(PONTOS);
    if (ponto && !ponto.contains(e.relatedTarget)) esconder();
  });
  mapa.addEventListener('focusin', (e) => {
    const ponto = e.target.closest(PONTOS);
    if (ponto) mostrar(ponto);
    else esconder();
  });
  mapa.addEventListener('focusout', esconder);
  // O mapa muda quando troca o bioma ou se arrasta no celular: a legenda velha some.
  document.addEventListener('sitio-ambiente', esconder);
  mapa.closest('.map-scroll')?.addEventListener('scroll', esconder, { passive: true });
}
