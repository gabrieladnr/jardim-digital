/**
 * Cintilar ao abrir o mapa
 * ------------------------
 * Logo que o mapa abre, tudo o que dá para tocar (placas, construções, plantas, bichos,
 * a pena do Poleiro, a toca, a mangueira e as galinhas) brilha junto uma vez, por um
 * instante, para mostrar onde clicar (#162). Depois disso, só o brilho ao passar o mouse.
 * O brilho é a animação "cintilar" de css/componentes/pontos-clicaveis.css, que só existe
 * sem "reduzir movimento"; aqui só se liga e desliga a classe no mapa.
 */

const DURACAO = 1800; // milissegundos: um pouco mais que a animação, com o atraso dela

export function iniciarCintilar() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  mapa.classList.add('cintilando');
  setTimeout(() => mapa.classList.remove('cintilando'), DURACAO);
}
