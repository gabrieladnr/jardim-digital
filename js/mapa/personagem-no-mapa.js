/**
 * O personagem no mapa
 * --------------------
 * Põe no quintal do mapa (o link #personagem-no-mapa, em assets/cenas/mapa.svg) o desenho
 * do personagem escolhido, na versão do mapa (assets/personagens/mapa/), feita com blocos
 * grandes como o resto do mapa. Se ela não existir, usa o desenho grande. Clicar nele leva à apresentação, na página do Quintal.
 */
import { personagemAtual } from '../meu-sitio.js';

export function iniciarPersonagemNoMapa() {
  const link = document.getElementById('personagem-no-mapa');
  if (!link) return;
  const imagem = link.querySelector('image');
  imagem.addEventListener('error', () => {
    const { desenho } = personagemAtual();
    if (imagem.getAttribute('href') !== desenho) imagem.setAttribute('href', desenho);
  });
  const mostrar = () => {
    const p = personagemAtual();
    imagem.setAttribute('href', p.desenhoNoMapa);
    link.setAttribute('aria-label', `Conhecer ${p.completo}`);
    link.dataset.legenda = p.curto;
  };
  mostrar();
  document.addEventListener('sitio-personagem', mostrar);
}
