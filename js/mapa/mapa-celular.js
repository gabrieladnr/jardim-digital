/**
 * Mapa no celular
 * ---------------
 * No celular em pé, o mapa começa centralizado e mostra a dica de arrastar.
 * Para sobrar espaço para o mapa, os controles do cabeçalho (Bioma, Modo, o olho e
 * as placas) vão para o alto do menu lateral; no computador, voltam para o cabeçalho.
 */

export function iniciarMapaCelular() {
  const box = document.getElementById('mapa'),
    mq = matchMedia('(max-width:600px),(orientation:portrait) and (max-width:1100px)');
  const topo = document.querySelector('.ambiente-topo'),
    opcoes = document.querySelector('.mapa-opcoes'),
    header = document.querySelector('.site-header'),
    menu = document.getElementById('site-menu');
  const dica = document.createElement('p');
  dica.className = 'arraste-dica';
  dica.textContent = '↔ arraste para explorar o mapa';
  dica.setAttribute('aria-hidden', 'true');
  box.after(dica);
  function arrumar() {
    if (mq.matches) {
      if (topo.parentElement !== menu) menu.prepend(topo);
      if (opcoes.parentElement !== menu) topo.after(opcoes);
      box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    } else if (topo.parentElement !== header) {
      header.append(topo);
      header.append(opcoes);
    }
  }
  mq.addEventListener('change', arrumar);
  addEventListener('load', arrumar);
  arrumar();
  setTimeout(
    () =>
      box.addEventListener('scroll', () => dica.classList.add('some'), {
        once: true,
        passive: true,
      }),
    900
  );
}
