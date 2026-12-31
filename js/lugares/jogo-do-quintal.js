/**
 * O jogo do Quintal, só quando aparece
 * ------------------------------------
 * O Banho de Mangueira é o maior arquivo de JavaScript do site. Em vez de baixá-lo para todo
 * mundo, ele só é buscado quando o desenho do jogo está para aparecer na tela (#90). O
 * IntersectionObserver avisa quando um elemento entra na área visível.
 */

import { iniciarFichasDoJogo } from '../especies/registro.js';

export function iniciarJogoQuandoAparecer() {
  const desenho = document.getElementById('water-canvas');
  iniciarFichasDoJogo();
  const carregar = () =>
    import('../jogo/banho-de-mangueira.js')
      .then((jogo) => {
        jogo.iniciarBanhoDeMangueira();
        // Marca no desenho que o jogo já está pronto (os testes esperam por isso).
        desenho.dataset.jogo = 'pronto';
      })
      .catch((erro) => console.error('Não foi possível carregar o jogo:', erro));
  if (!('IntersectionObserver' in window)) {
    carregar();
    return;
  }
  // rootMargin: começa a buscar um pouco antes, quando o jogo está a 300 px de aparecer.
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      carregar();
    },
    { rootMargin: '300px' }
  );
  observador.observe(desenho);
}
