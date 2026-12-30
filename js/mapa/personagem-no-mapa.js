/**
 * O personagem no mapa
 * --------------------
 * Põe no quintal do mapa (o link #personagem-no-mapa, em assets/cenas/mapa.svg) o desenho
 * do personagem escolhido. Clicar nele leva à apresentação, na página do Quintal.
 */
import { personagemAtual } from '../meu-sitio.js';

export function iniciarPersonagemNoMapa() {
  const link = document.getElementById('personagem-no-mapa');
  if (!link) return;
  const mostrar = () => {
    const p = personagemAtual();
    link.querySelector('image').setAttribute('href', p.desenho);
    link.setAttribute('aria-label', `Conhecer ${p.completo}`);
    link.dataset.legenda = p.curto;
  };
  mostrar();
  document.addEventListener('sitio-personagem', mostrar);
}
