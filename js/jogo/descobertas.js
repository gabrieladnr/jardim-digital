/**
 * Banho de Mangueira: descobertas, avisos e descrição em texto
 * -------------------------------------------------------------
 * A parte do jogo que conta o que já foi achado no Quintal: monta o painel "Descobertas",
 * mostra o aviso curto de cada achado, guarda os achados no registro do navegador
 * (js/especies/achados.js, um por bioma) e escreve a descrição da cena e da mira para
 * quem usa leitor de tela (#100). Separada de js/jogo/banho-de-mangueira.js (#267) para o
 * arquivo do jogo ficar abaixo de 600 linhas.
 *
 * `criarDescobertas(estado)` recebe o estado do jogo (para saber o bioma atual) e devolve
 * `discover(id)`, `restaurarDescobertas()` e `anunciarMira(id)`.
 */

import { spots, FOUND } from './paisagens.js';
import { registrarAchado, foiAchado } from '../especies/achados.js';

export function criarDescobertas(estado) {
  const found = new Set(),
    // O total é o tamanho da lista de descobertas (antes era 14 fixo, com 13 itens na lista).
    TOTAL = Object.keys(FOUND).length;
  const foundList = document.getElementById('found-list');
  document.getElementById('found-bar').max = TOTAL;
  for (const [id, [e, n]] of Object.entries(FOUND)) {
    const li = document.createElement('li');
    li.id = 'found-' + id;
    const label = document.createElement('span');
    label.className = 'found-name';
    label.textContent = e + ' ' + n + ' ';
    li.append(label);
    const s = document.createElement('span');
    s.className = 'sr';
    s.textContent = '(ainda não descoberto)';
    li.append(s);
    foundList.append(li);
  }
  let toastT = 0;
  // ===== DESCOBERTAS E AVISOS =====
  /** Mostra um aviso curto que some sozinho. */
  function toast(m) {
    const el = document.getElementById('found-toast');
    el.textContent = m;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }
  /**
   * A chave da descoberta no registro de achados: o nome científico, quando é uma espécie
   * do mapa (árvore, cacto, orquídea, semente, florífera, bichos, Matilde), ou
   * "jogo:<id>" para o resto (fruto, flores do canteiro, arco-íris, rede, café).
   */
  const chaveDoAchado = (id) => estado.landscape.especies[id] || 'jogo:' + id;
  // ===== DESCRIÇÃO EM TEXTO (#100) =====
  // Quem não enxerga o desenho ouve, ao chegar nele, o que há no quintal e onde,
  // e, ao mirar com as setas, em que ponto a mira está.
  const cena = document.getElementById('jogo-cena'),
    mira = document.getElementById('jogo-mira');
  let ultimaMira = '';
  /** Nome de um ponto do quintal para ler em voz alta. */
  const nomeDoPonto = (id) => (id === 'tap' ? 'Torneira' : FOUND[id][1]);
  /** Escreve a descrição da cena: cada ponto, da esquerda para a direita, e se já foi achado. */
  function descreverCena() {
    const lado = (x) => (x < 0.33 ? 'à esquerda' : x < 0.66 ? 'no meio' : 'à direita');
    const pontos = Object.entries(spots)
      .sort(([, a], [, b]) => a[0] - b[0])
      .map(
        ([id, [x]]) => `${nomeDoPonto(id)} (${lado(x)}${found.has(id) ? ', já descoberto' : ''})`
      );
    cena.textContent =
      'No quintal: torneira (no canto de baixo, à esquerda); ' + pontos.join('; ') + '.';
  }
  /** Diz onde a mira está, só quando ela muda de ponto (para não repetir a cada tecla). */
  function anunciarMira(id) {
    const chave = id || 'nada';
    if (chave === ultimaMira) return;
    ultimaMira = chave;
    mira.textContent = id
      ? `Mira: ${nomeDoPonto(id)}. Enter para interagir.`
      : 'Mira: nenhum ponto aqui.';
  }
  /** Pinta um item do painel como descoberto e atualiza a contagem (sem aviso). */
  function marcar(id) {
    found.add(id);
    const li = document.getElementById('found-' + id);
    li.classList.add('on');
    li.querySelector('.sr').textContent = '(descoberto)';
    document.getElementById('found-count').textContent =
      'Descobertas: ' + found.size + ' de ' + TOTAL;
    document.getElementById('found-bar').value = found.size;
    descreverCena();
  }
  /**
   * Monta o painel com o que já foi achado neste bioma (#76): cada bioma tem as próprias
   * descobertas, guardadas no navegador, e o painel muda quando o bioma muda.
   */
  function restaurarDescobertas() {
    found.clear();
    for (const li of foundList.children) {
      li.classList.remove('on');
      li.querySelector('.sr').textContent = '(ainda não descoberto)';
    }
    for (const id of Object.keys(FOUND)) if (foiAchado(chaveDoAchado(id))) marcar(id);
    descreverCena();
    document.getElementById('found-count').textContent =
      'Descobertas: ' + found.size + ' de ' + TOTAL;
    document.getElementById('found-bar').value = found.size;
  }
  /** Marca uma descoberta no painel, guarda no registro de achados e anuncia o total. */
  function discover(id) {
    if (!id || found.has(id)) return;
    marcar(id);
    registrarAchado(chaveDoAchado(id));
    toast(
      found.size === TOTAL
        ? '🎉 Quintal completo! Você descobriu tudo.'
        : '✨ Descoberta: ' + FOUND[id][1] + '!'
    );
  }
  restaurarDescobertas();
  return { discover, restaurarDescobertas, anunciarMira };
}
