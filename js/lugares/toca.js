/**
 * A toca da Matilde
 * -----------------
 * Botão "Chegar mais perto": a Matilde esconde o livro secreto.
 */

export function iniciarToca() {
  const b = document.getElementById('toca-chegar'),
    cena = document.querySelector('.toca-cena'),
    st = document.getElementById('toca-status');
  b.addEventListener('click', () => {
    const perto = cena.classList.toggle('perto');
    b.setAttribute('aria-pressed', String(perto));
    b.textContent = perto ? 'Deixar Matilde ler em paz' : 'Chegar mais perto';
    st.textContent = perto
      ? 'Matilde fecha o livro e o esconde junto da almofada: “Psiu! Segredo.”'
      : 'Matilde volta a ler em silêncio, à luz da lamparina.';
  });
}
