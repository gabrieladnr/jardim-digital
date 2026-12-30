/**
 * Lugar aberto
 * ------------
 * Compacta o topo quando um lugar está aberto.
 */

export function iniciarLugarAberto() {
  const mark = () => {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const s = t && t.closest('section.card');
    document.body.classList.toggle('in-place', Boolean(s && s.id !== 'welcome'));
  };
  addEventListener('hashchange', mark);
  mark();
}
