/**
 * Pintar a morada
 * ---------------
 * O quadriculado da página "Comece aqui": escolhe uma cor e pinta os bloquinhos da morada, com
 * o mouse, o dedo ou o teclado (setas e barra de espaço). O resultado são as mesmas letras de
 * js/dados/moradas.js, então vai direto para o arquivo da pessoa.
 */
import { COLUNAS, LINHAS, paleta } from '../dados/moradas.js';

/** `ler()` devolve as linhas de agora e `mudou(linhas)` recebe o desenho novo. */
export function iniciarEditorDaMorada({ ler, mudou, desfazer }) {
  const tela = document.getElementById('tela-da-morada');
  const cores = document.getElementById('cores-da-morada');
  const posicao = document.getElementById('posicao-na-morada');
  const p = tela.getContext('2d');
  const lado = tela.width / COLUNAS;
  let pincel = 'g';
  let cursor = [20, 6];
  let pintando = false;

  function mostrar() {
    p.fillStyle = '#88ab69'; // a grama do mapa
    p.fillRect(0, 0, tela.width, tela.height);
    ler().forEach((linha, y) =>
      [...linha].forEach((letra, x) => {
        if (!paleta[letra]) return;
        p.fillStyle = paleta[letra][0];
        p.fillRect(x * lado, y * lado, lado, lado);
      })
    );
    p.strokeStyle = '#00000022';
    p.lineWidth = 1;
    for (let x = 1; x < COLUNAS; x++) p.strokeRect(x * lado, -1, 0, tela.height + 2);
    for (let y = 1; y < LINHAS; y++) p.strokeRect(-1, y * lado, tela.width + 2, 0);
    if (document.activeElement !== tela) return;
    const [x, y] = cursor;
    for (const [cor, folga] of [
      ['#ffffff', 1],
      ['#1f1a17', 4],
    ]) {
      p.strokeStyle = cor;
      p.lineWidth = 3;
      p.strokeRect(x * lado + folga, y * lado + folga, lado - folga * 2, lado - folga * 2);
    }
  }

  function pintar(x, y) {
    const linhas = [...ler()];
    if (x < 0 || y < 0 || x >= COLUNAS || y >= LINHAS || linhas[y][x] === pincel) return;
    linhas[y] = linhas[y].slice(0, x) + pincel + linhas[y].slice(x + 1);
    mudou(linhas);
    mostrar();
  }

  /** O quadradinho debaixo do mouse ou do dedo. */
  function onde(e) {
    const caixa = tela.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - caixa.left) / caixa.width) * COLUNAS),
      Math.floor(((e.clientY - caixa.top) / caixa.height) * LINHAS),
    ];
  }

  for (const [letra, [cor, nome]] of [['.', ['', 'Apagar']], ...Object.entries(paleta)]) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'cor-da-morada';
    botao.title = nome;
    botao.setAttribute('aria-label', nome);
    botao.setAttribute('aria-pressed', String(letra === pincel));
    if (cor) botao.style.setProperty('--cor-do-pincel', cor);
    else botao.textContent = '⌫';
    botao.addEventListener('click', () => {
      pincel = letra;
      for (const b of cores.children) b.setAttribute('aria-pressed', String(b === botao));
    });
    cores.append(botao);
  }

  tela.addEventListener('pointerdown', (e) => {
    pintando = true;
    tela.setPointerCapture(e.pointerId);
    cursor = onde(e);
    pintar(...cursor);
  });
  tela.addEventListener('pointermove', (e) => pintando && pintar(...onde(e)));
  for (const fim of ['pointerup', 'pointercancel'])
    tela.addEventListener(fim, () => {
      pintando = false;
    });
  tela.addEventListener('keydown', (e) => {
    const passo = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (!passo && e.key !== ' ') return;
    e.preventDefault();
    if (passo)
      cursor = [
        Math.min(COLUNAS - 1, Math.max(0, cursor[0] + passo[0])),
        Math.min(LINHAS - 1, Math.max(0, cursor[1] + passo[1])),
      ];
    else pintar(...cursor);
    const [x, y] = cursor;
    posicao.textContent = `Coluna ${x + 1}, linha ${y + 1}: ${paleta[ler()[y][x]]?.[1] || 'grama'}`;
    mostrar();
  });
  tela.addEventListener('focus', mostrar);
  tela.addEventListener('blur', mostrar);
  document.getElementById('desfazer-morada').addEventListener('click', () => {
    desfazer();
    mostrar();
  });
  mostrar();
  return mostrar;
}
