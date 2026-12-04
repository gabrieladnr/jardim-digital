/**
 * Biblioteca da Matilde
 * ---------------------
 * Os dez livros da toca são links para as páginas de biblioteca-da-matilde/.
 * Este módulo só cuida da etiqueta: ao passar o mouse ou focar um livro (ou um dos
 * cogumelos do tronco) com o teclado, ela aparece logo acima dele e mostra o número e o nome (o nome também está no aria-label do link,
 * então a etiqueta é só visual e fica com aria-hidden).
 */

export function iniciarBibliotecaDaMatilde() {
  const cena = document.querySelector('.toca-cena');
  const etiqueta = cena && cena.querySelector('.toca-etiqueta');
  if (!etiqueta) return;
  const fundo = etiqueta.querySelector('.toca-etiqueta-fundo');
  const texto = etiqueta.querySelector('.toca-etiqueta-texto');
  const svg = etiqueta.ownerSVGElement;
  // A etiqueta vai para o fim do desenho: assim fica por cima de tudo, até do balão "Psiu! Segredo.".
  svg.append(etiqueta);

  /** Posição do objeto (livro ou cogumelo) nas coordenadas do desenho inteiro. */
  function caixaNoDesenho(objeto) {
    const caixa = objeto.getBBox();
    const matriz = svg.getScreenCTM().inverse().multiply(objeto.getScreenCTM());
    const ponto = (x, y) => new DOMPoint(x, y).matrixTransform(matriz);
    const a = ponto(caixa.x, caixa.y);
    const b = ponto(caixa.x + caixa.width, caixa.y + caixa.height);
    return { centro: (a.x + b.x) / 2, topo: Math.min(a.y, b.y), base: Math.max(a.y, b.y) };
  }

  /** Mostra a etiqueta logo acima do livro apontado, com a largura do fundo ajustada ao texto. */
  function mostrar(livro) {
    texto.textContent = livro.dataset.rotulo;
    const largura = texto.getComputedTextLength() + 8;
    const { centro, topo, base } = caixaNoDesenho(livro);
    const vista = svg.viewBox.baseVal;
    // Não deixa a etiqueta sair pelas bordas do desenho.
    const x = Math.min(
      Math.max(centro, vista.x + largura / 2 + 2),
      vista.x + vista.width - largura / 2 - 2
    );
    // Em cima do objeto; com data-etiqueta="abaixo" (o livro nas mãos da Matilde), embaixo, para não cobrir o rosto dela.
    const y = livro.dataset.etiqueta === 'abaixo' ? base + 3 : Math.max(topo - 14, vista.y + 2);
    fundo.setAttribute('x', String(x - largura / 2));
    fundo.setAttribute('y', String(y));
    fundo.setAttribute('width', String(largura));
    texto.setAttribute('x', String(x));
    texto.setAttribute('y', String(y + 8));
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
