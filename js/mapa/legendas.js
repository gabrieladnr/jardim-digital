/**
 * Legendas do mapa
 * ----------------
 * Quando o mouse passa por um ponto clicável do mapa (planta, árvore, fileira, bicho,
 * ave, pena, carta, galinha, personagem, mangueira) ou quando ele recebe o foco do teclado, aparece
 * embaixo dele uma plaquinha com o nome: a mesma legenda para todos.
 * Ela substitui a dica do navegador (o atributo `title`), que demora a aparecer e
 * não aparece no foco do teclado. As placas dos lugares (.pin) já são legendas e ficam de fora.
 *
 * O texto vem de `data-legenda`, se o ponto tiver; senão, do `title` ou do `aria-label`.
 * A legenda é só visual (`aria-hidden`): o leitor de tela continua lendo o `aria-label`.
 *
 * As placas dos lugares seguem a mesma ideia: em telas com mouse, ficam escondidas e
 * aparecem quando o mouse passa pelo desenho do lugar (ou pela placa) e no foco do
 * teclado. Clicar no desenho leva ao lugar, como a placa. As áreas de cada desenho
 * ficam em js/dados/areas-dos-lugares.js. Em telas de toque, sem mouse, as placas
 * continuam sempre à vista (css/componentes/pontos-clicaveis.css), a não ser que a
 * pessoa esconda pelo botão da placa no cabeçalho (js/mapa/placas.js).
 */

import { areasDosLugares } from '../dados/areas-dos-lugares.js';
import { estaFora } from '../fora-do-sitio.js';
import { placasEscondidas } from './placas.js';
import { toqueAbreCartao } from './cartao-do-lugar.js';

const PONTOS =
  '.map .especie-marca, .map .paisagem-ponto, #poleiro-ave-mapa, #poleiro-mapa, #poleiro-carta, ' +
  '.map svg a.galinha-link, .map svg a.mangueira-link, #personagem-no-mapa';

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
  iniciarPlacasEscondidas(mapa);
}

/** Pontos que já têm clique próprio: sobre eles, o desenho do lugar não responde. */
const INTERATIVOS = 'a, button, [role="button"], input, select, textarea';

/**
 * Placas escondidas: acha o lugar sob o mouse (pela área do desenho), mostra a placa
 * dele, ilumina o desenho e, no clique, leva ao lugar. Não cria nada por cima do mapa:
 * a conta é feita com a posição do mouse, então os botões do desenho continuam funcionando.
 */
function iniciarPlacasEscondidas(mapa) {
  const svg = mapa.querySelector('svg[viewBox="0 0 900 650"]');
  if (!svg) return;
  const placas = new Map(
    [...mapa.querySelectorAll('.pin')].map((placa) => [
      decodeURIComponent(placa.getAttribute('href').slice(1)),
      placa,
    ])
  );
  let areas = [];
  let ativo = null;

  /** Calcula, em pixels da tela relativos ao mapa, a área de cada lugar. */
  function medir() {
    const caixa = svg.getBoundingClientRect();
    const escala = caixa.width / 900;
    areas = [];
    for (const [id, { desenho, area }] of Object.entries(areasDosLugares)) {
      if (!placas.has(id) || estaFora(id)) continue;
      if (area) {
        const [x, y, w, h] = area;
        areas.push({ id, x: x * escala, y: y * escala, w: w * escala, h: h * escala });
        continue;
      }
      const partes = [...svg.querySelectorAll(desenho)].map((el) => el.getBoundingClientRect());
      const visiveis = partes.filter((r) => r.width && r.height);
      if (!visiveis.length) continue;
      const esquerda = Math.min(...visiveis.map((r) => r.left));
      const topo = Math.min(...visiveis.map((r) => r.top));
      const direita = Math.max(...visiveis.map((r) => r.right));
      const baixo = Math.max(...visiveis.map((r) => r.bottom));
      areas.push({
        id,
        desenho,
        x: esquerda - caixa.left,
        y: topo - caixa.top,
        w: direita - esquerda,
        h: baixo - topo,
      });
    }
  }

  /** O lugar sob o ponto (x, y) do mapa; se dois se sobrepõem, vale o último da lista. */
  function lugarEm(x, y) {
    let achado = null;
    for (const a of areas) if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) achado = a;
    return achado;
  }

  /** Mostra a placa e ilumina o desenho do lugar (ou apaga tudo, com null). */
  function ativar(area) {
    if (ativo?.id === area?.id) return;
    if (ativo) {
      placas.get(ativo.id)?.classList.remove('pin-ativa');
      if (ativo.desenho)
        svg.querySelectorAll(ativo.desenho).forEach((el) => el.classList.remove('lugar-iluminado'));
    }
    ativo = area;
    mapa.classList.toggle('sobre-lugar', Boolean(area));
    if (!area) return;
    placas.get(area.id)?.classList.add('pin-ativa');
    if (area.desenho)
      svg.querySelectorAll(area.desenho).forEach((el) => el.classList.add('lugar-iluminado'));
  }

  mapa.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.target.closest(INTERATIVOS)) return ativar(null);
    const caixa = svg.getBoundingClientRect();
    ativar(lugarEm(e.clientX - caixa.left, e.clientY - caixa.top));
  });
  mapa.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') ativar(null);
  });
  let tipoDoToque = 'mouse';
  mapa.addEventListener('pointerdown', (e) => {
    tipoDoToque = e.pointerType;
  });
  // Clique no desenho: vai para o lugar, como se a placa tivesse sido clicada.
  // No toque, com as placas escondidas (js/mapa/placas.js), o primeiro toque mostra
  // a placa com o nome e o segundo, no mesmo lugar, entra. No celular, quem faz esse papel
  // é o balão do lugar (js/mapa/cartao-do-lugar.js): o toque vai direto para a placa.
  mapa.addEventListener('click', (e) => {
    if (e.target.closest(INTERATIVOS)) return;
    const caixa = svg.getBoundingClientRect();
    const area = lugarEm(e.clientX - caixa.left, e.clientY - caixa.top);
    if (!area) return ativar(null);
    if (
      tipoDoToque !== 'mouse' &&
      placasEscondidas() &&
      !toqueAbreCartao() &&
      ativo?.id !== area.id
    )
      return ativar(area);
    placas.get(area.id)?.click();
  });
  medir();
  addEventListener('resize', medir);
  document.addEventListener('sitio-ambiente', medir);
  // As cenas entram depois (js/cenas.js) e o mapa pode mudar de tamanho: mede de novo.
  new ResizeObserver(medir).observe(svg);
}
