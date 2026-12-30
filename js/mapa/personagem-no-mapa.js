/**
 * O personagem e a morada no mapa
 * -------------------------------
 * Põe no quintal do mapa (o link #personagem-no-mapa, em assets/cenas/mapa.svg) a morada e o
 * personagem escolhidos. O personagem usa a versão do mapa (assets/personagens/mapa/), feita
 * com blocos grandes como o resto; se ela não existir, usa o desenho grande. Clicar leva à
 * apresentação, na página do Quintal, que mostra os dois juntos outra vez (#cena-da-morada).
 */
import { personagemAtual, moradaAtual } from '../meu-sitio.js';
import { paleta } from '../dados/moradas.js';

const SVG = 'http://www.w3.org/2000/svg';
/** O tamanho de cada bloquinho da morada, em unidades do mapa: o mesmo do personagem. */
const BLOCO = 3;

/** O quadriculado de letras como um <path> para cada cor. */
export function desenharMorada(linhas) {
  const trechos = new Map();
  linhas.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x++) {
      if (!paleta[linha[x]]) continue;
      const parte = `M${x * BLOCO} ${y * BLOCO}h${BLOCO}v${BLOCO}h-${BLOCO}z`;
      trechos.set(linha[x], (trechos.get(linha[x]) || '') + parte);
    }
  });
  return [...trechos].map(([letra, d]) => {
    const cor = document.createElementNS(SVG, 'path');
    cor.setAttribute('d', d);
    cor.setAttribute('fill', paleta[letra][0]);
    return cor;
  });
}

export function iniciarPersonagemNoMapa() {
  const link = document.getElementById('personagem-no-mapa');
  if (!link) return;
  const cena = document.getElementById('cena-da-morada');
  const imagens = [link, cena].filter(Boolean).map((lugar) => lugar.querySelector('image'));
  for (const imagem of imagens)
    imagem.addEventListener('error', () => {
      const { desenho } = personagemAtual();
      if (imagem.getAttribute('href') !== desenho) imagem.setAttribute('href', desenho);
    });
  const mostrar = () => {
    const p = personagemAtual();
    const { linhas } = moradaAtual();
    for (const imagem of imagens) imagem.setAttribute('href', p.desenhoNoMapa);
    for (const lugar of [link, cena])
      lugar?.querySelector('.morada').replaceChildren(...desenharMorada(linhas));
    link.setAttribute('aria-label', `Conhecer ${p.completo}`);
    link.dataset.legenda = p.curto;
  };
  mostrar();
  document.addEventListener('sitio-personagem', mostrar);
}
