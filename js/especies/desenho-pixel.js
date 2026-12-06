/**
 * Desenho em pixel art
 * --------------------
 * Funções auxiliares usadas pelo mapa e pela Estufa: `desenharPlanta()` transforma um
 * desenho de 16 × 16 letras (js/dados/plantas-pixel.js) em SVG, e `botaoSvg()` cria um
 * botão dentro de uma cena SVG (Orquidário, borboletas, Banco de Sementes).
 * Este arquivo só exporta funções: não tem `iniciar…()`, porque não age sozinho na página.
 */

const SVG = 'http://www.w3.org/2000/svg';

/**
 * Desenha uma planta em pixel art (16 × 16) como SVG: cada sequência de letras iguais
 * numa linha vira um retângulo. Os dados ficam em js/dados/plantas-pixel.js.
 */
export function desenharPlanta({ cores, linhas }) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  // Os blocos ficam dentro de um <g>: o CSS do mapa pinta o primeiro <rect> solto de cada SVG com a cor do chão.
  const grupo = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  svg.append(grupo);
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length;) {
      const letra = linha[x];
      let fim = x + 1;
      while (linha[fim] === letra) fim++;
      if (letra !== '.') {
        const bloco = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bloco.setAttribute('x', x);
        bloco.setAttribute('y', y);
        bloco.setAttribute('width', fim - x);
        bloco.setAttribute('height', 1);
        bloco.setAttribute('fill', cores[letra]);
        grupo.append(bloco);
      }
      x = fim;
    }
  });
  return svg;
}

/**
 * Cria um botão numa cena SVG: um <g role="button"> com título, área de clique de 16 × 16
 * e o desenho. Funciona com clique, Enter e Espaço, como um <button>.
 */
export function botaoSvg({ classe, x, y, rotulo, titulo, conteudo, abrir }) {
  const botao = document.createElementNS(SVG, 'g');
  botao.setAttribute('class', classe);
  botao.setAttribute('transform', `translate(${x} ${y})`);
  botao.setAttribute('role', 'button');
  botao.setAttribute('tabindex', '0');
  botao.setAttribute('aria-label', rotulo);
  const dica = document.createElementNS(SVG, 'title');
  dica.textContent = titulo;
  botao.append(dica, ...conteudo);
  botao.addEventListener('click', () => abrir(botao));
  botao.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrir(botao);
    }
  });
  return botao;
}

/** Retângulo transparente de 16 × 16: a área de clique do desenho inteiro. */
export function fundoDeClique() {
  const fundo = document.createElementNS(SVG, 'rect');
  fundo.setAttribute('class', 'orquidario-fundo');
  fundo.setAttribute('width', 16);
  fundo.setAttribute('height', 16);
  return fundo;
}

/** Um grupo <g> com os blocos de um desenho em pixel art (e uma classe, se pedida). */
export function grupoDoDesenho(desenho, classe) {
  const grupo = document.createElementNS(SVG, 'g');
  if (classe) grupo.setAttribute('class', classe);
  grupo.append(...desenharPlanta(desenho).childNodes);
  return grupo;
}
