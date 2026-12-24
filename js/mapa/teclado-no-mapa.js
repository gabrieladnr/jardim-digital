/**
 * Mapa pelo teclado: uma parada do Tab e as setas (#89)
 * ------------------------------------------------------
 * O mapa tem dezenas de pontos clicáveis (placas, plantas, bichos, galinhas, lago…). Sem
 * este módulo, quem navega com Tab passava por todos antes de chegar ao resto da página.
 *
 * Agora o mapa vale uma parada só do Tab (técnica do "tabindex móvel"): só um ponto por vez
 * fica com tabindex="0", e os outros com tabindex="-1". Dentro do mapa:
 * - as setas levam ao ponto mais perto naquela direção, na tela;
 * - Home e End levam ao primeiro e ao último ponto (de cima para baixo, da esquerda para
 *   a direita);
 * - Tab e Shift+Tab saem do mapa.
 * O ponto escolhido por último (pelo teclado, pelo mouse ou pelo toque) é onde o Tab
 * volta a entrar. Pontos escondidos (de outro bioma, placas escondidas) são pulados.
 *
 * Os pontos mudam com o bioma e são criados por outros módulos, então a lista é refeita
 * sempre que algo muda dentro do mapa (MutationObserver).
 */

const FOCAVEIS = 'a[href], button, [tabindex], area[href], input, select, textarea, summary';

/** Os pontos do mapa que dá para focar agora, de cima para baixo e da esquerda para a direita. */
function pontosVisiveis(mapa) {
  return (
    [...mapa.querySelectorAll(FOCAVEIS)]
      // aria-hidden: o ponto é só desenho naquele tamanho de tela (fileiras de ervas pequenas).
      .filter(
        (el) =>
          !el.closest('[hidden], [inert], [aria-hidden="true"]') &&
          !el.disabled &&
          el.getClientRects().length
      )
      .map((el) => ({ el, caixa: el.getBoundingClientRect() }))
      .filter(({ caixa }) => caixa.width > 0 && caixa.height > 0)
      .sort((a, b) => a.caixa.top - b.caixa.top || a.caixa.left - b.caixa.left)
      .map(({ el }) => el)
  );
}

const centro = (el) => {
  const c = el.getBoundingClientRect();
  return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
};

/**
 * O ponto mais perto do atual na direção da seta. A distância na direção principal conta
 * uma vez; o desvio para o lado conta em dobro, para a seta "andar reto".
 */
function vizinho(atual, pontos, tecla) {
  const de = centro(atual);
  const [dx, dy] = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[
    tecla
  ];
  let melhor = null,
    menor = Infinity;
  for (const el of pontos) {
    if (el === atual) continue;
    const p = centro(el),
      frente = (p.x - de.x) * dx + (p.y - de.y) * dy,
      lado = Math.abs((p.x - de.x) * dy + (p.y - de.y) * dx);
    if (frente <= 1) continue; // atrás ou do lado: não conta
    const custo = frente + 2 * lado;
    if (custo < menor) {
      menor = custo;
      melhor = el;
    }
  }
  return melhor;
}

export function iniciarTecladoNoMapa() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  let atual = null;

  /** Deixa só o ponto atual na ordem do Tab. */
  function organizar() {
    const pontos = pontosVisiveis(mapa);
    if (!pontos.includes(atual)) atual = pontos[0] || null;
    for (const el of mapa.querySelectorAll(FOCAVEIS)) {
      if (el.closest('[aria-hidden="true"]')) continue; // quem é só desenho cuida do próprio tabindex
      const valor = el === atual ? '0' : '-1';
      if (el.getAttribute('tabindex') !== valor) el.setAttribute('tabindex', valor);
    }
  }

  function irPara(el) {
    if (!el) return;
    atual = el;
    organizar();
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  mapa.addEventListener('focusin', (e) => {
    const ponto = e.target.closest(FOCAVEIS);
    if (ponto && mapa.contains(ponto) && ponto !== atual) {
      atual = ponto;
      organizar();
    }
  });

  mapa.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !atual || !atual.contains(e.target)) return;
    const pontos = pontosVisiveis(mapa);
    let destino = null;
    if (e.key.startsWith('Arrow')) destino = vizinho(atual, pontos, e.key);
    else if (e.key === 'Home') destino = pontos[0];
    else if (e.key === 'End') destino = pontos[pontos.length - 1];
    else return;
    e.preventDefault(); // a seta não rola a página: anda no mapa
    irPara(destino);
  });

  // Os pontos mudam com o bioma e chegam aos poucos: refaz a lista quando algo muda.
  let pendente = false;
  new MutationObserver(() => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(() => {
      pendente = false;
      organizar();
    });
  }).observe(mapa, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden', 'class', 'aria-hidden'],
  });
  document.addEventListener('sitio-ambiente', () => requestAnimationFrame(organizar));
  organizar();
}
