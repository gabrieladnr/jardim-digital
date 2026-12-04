/**
 * Biblioteca da Matilde
 * ---------------------
 * Os dez livros da toca são links para as páginas de biblioteca-da-matilde/.
 * Este módulo só cuida da etiqueta: ao passar o mouse ou focar um livro (ou um dos
 * cogumelos do tronco) com o teclado, ela mostra o número e o nome (o nome também está no aria-label do link,
 * então a etiqueta é só visual e fica com aria-hidden).
 */

export function iniciarBibliotecaDaMatilde() {
  const cena = document.querySelector('.toca-cena');
  const etiqueta = cena && cena.querySelector('.toca-etiqueta');
  if (!etiqueta) return;
  const fundo = etiqueta.querySelector('.toca-etiqueta-fundo');
  const texto = etiqueta.querySelector('.toca-etiqueta-texto');

  /** Mostra a etiqueta com o nome do livro e ajusta a largura do fundo ao texto. */
  function mostrar(livro) {
    texto.textContent = livro.dataset.rotulo;
    const largura = texto.getComputedTextLength() + 8;
    const centro = Number(texto.getAttribute('x'));
    fundo.setAttribute('x', String(centro - largura / 2));
    fundo.setAttribute('width', String(largura));
    etiqueta.classList.add('visivel');
  }
  const esconder = () => etiqueta.classList.remove('visivel');

  for (const livro of cena.querySelectorAll('.toca-livro, .toca-cogumelo')) {
    livro.addEventListener('pointerenter', () => mostrar(livro));
    livro.addEventListener('focus', () => mostrar(livro));
    livro.addEventListener('pointerleave', esconder);
    livro.addEventListener('blur', esconder);
  }
}
