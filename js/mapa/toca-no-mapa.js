/**
 * Toca no mapa
 * ------------
 * Chama a Matilde para fora da toca sem sair do mapa. Enter e Espaço também
 * funcionam.
 */

export function iniciarTocaNoMapa() {
  const hole = document.getElementById('matilde-burrow');
  function toggleMatilde() {
    const out = hole.classList.toggle('is-out');
    hole.setAttribute('aria-expanded', String(out));
    hole.setAttribute(
      'aria-label',
      out ? 'Deixar Matilde voltar para a toca' : 'Chamar Matilde para fora da toca'
    );
    document.getElementById('matilde-sprite').setAttribute('aria-hidden', String(!out));
    document.getElementById('matilde-read').setAttribute('visibility', out ? 'visible' : 'hidden');
  }
  hole.addEventListener('click', toggleMatilde);
  hole.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMatilde();
    }
  });
}
