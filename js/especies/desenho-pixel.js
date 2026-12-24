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
 * Desenha uma planta em pixel art (16 × 16) como SVG. Os blocos de cada cor viram um só
 * <path> (cada sequência de letras iguais numa linha é um trecho "M x y h… v1 h… z"), em vez
 * de um <rect> por sequência: a página fica com muito menos elementos (#88). Os blocos não
 * se sobrepõem, então juntar por cor não muda o desenho. Os dados ficam em
 * js/dados/plantas-pixel.js.
 */
export function desenharPlanta({ cores, linhas }) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  // Os blocos ficam dentro de um <g>: o CSS do mapa pinta o primeiro <rect> solto de cada SVG com a cor do chão.
  const grupo = document.createElementNS(SVG, 'g');
  svg.append(grupo);
  const trechos = new Map(); // letra → trechos do path, na ordem em que a cor aparece
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length;) {
      const letra = linha[x];
      let fim = x + 1;
      while (linha[fim] === letra) fim++;
      if (letra !== '.') {
        if (!trechos.has(letra)) trechos.set(letra, []);
        trechos.get(letra).push(`M${x} ${y}h${fim - x}v1h${x - fim}z`);
      }
      x = fim;
    }
  });
  for (const [letra, partes] of trechos) {
    const cor = document.createElementNS(SVG, 'path');
    cor.setAttribute('d', partes.join(''));
    cor.setAttribute('fill', cores[letra]);
    grupo.append(cor);
  }
  return svg;
}

/** Os números de um <rect> simples, ou null se ele tiver algo além de x, y, largura, altura, cor e classe. */
function blocoSimples(el) {
  if (el.localName !== 'rect') return null;
  for (const { name } of el.attributes) {
    if (!['x', 'y', 'width', 'height', 'fill', 'class'].includes(name)) return null;
  }
  const n = (nome) => Number(el.getAttribute(nome) || 0);
  return { x: n('x'), y: n('y'), w: n('width'), h: n('height') };
}

const seEncostam = (a, b) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Junta os <rect> filhos de um grupo em um <path> por cor (e classe), sem mudar o desenho
 * (#88). Quando blocos se sobrepõem, a ordem importa: um bloco só entra num path anterior
 * da mesma cor se nenhum bloco de outra cor, desenhado entre os dois, encostar nele.
 * Senão, começa um path novo naquele ponto. Elementos que não são blocos simples ficam
 * como estão e também contam como "desenhados entre".
 */
export function juntarBlocos(grupo) {
  const camadas = []; // { chave, blocos: [], el? } na ordem de desenho
  for (const filho of [...grupo.children]) {
    const bloco = blocoSimples(filho);
    if (!bloco) {
      camadas.push({ chave: null, blocos: [], el: filho, todoEspaco: true });
      continue;
    }
    const chave = `${filho.getAttribute('fill')}|${filho.getAttribute('class') || ''}`;
    let destino = null;
    for (let i = camadas.length - 1; i >= 0; i--) {
      const camada = camadas[i];
      if (camada.chave === chave) {
        destino = camada;
        break;
      }
      if (camada.todoEspaco || camada.blocos.some((b) => seEncostam(b, bloco))) break;
    }
    if (!destino) {
      destino = {
        chave,
        blocos: [],
        fill: filho.getAttribute('fill'),
        classe: filho.getAttribute('class'),
      };
      camadas.push(destino);
    }
    destino.blocos.push(bloco);
  }
  grupo.replaceChildren(
    ...camadas.map((camada) => {
      if (camada.el) return camada.el;
      const caminho = document.createElementNS(SVG, 'path');
      caminho.setAttribute(
        'd',
        camada.blocos.map((b) => `M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}z`).join('')
      );
      caminho.setAttribute('fill', camada.fill);
      if (camada.classe) caminho.setAttribute('class', camada.classe);
      return caminho;
    })
  );
  return grupo;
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
