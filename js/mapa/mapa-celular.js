/**
 * Mapa no celular
 * ---------------
 * No celular em pé, o mapa começa centralizado e mostra a dica de arrastar.
 * Para sobrar espaço para o mapa, os controles do cabeçalho (Bioma, Modo, o olho e
 * as placas) vão para uma faixa presa no alto do menu lateral (.menu-faixa), que não
 * rola junto com as categorias; no computador, voltam para o cabeçalho.
 */

export function iniciarMapaCelular() {
  const box = document.getElementById('mapa'),
    mq = matchMedia('(max-width:600px),(orientation:portrait) and (max-width:1100px)');
  const topo = document.querySelector('.ambiente-topo'),
    opcoes = document.querySelector('.mapa-opcoes'),
    header = document.querySelector('.site-header'),
    menu = document.getElementById('site-menu');
  const faixa = document.createElement('div');
  faixa.className = 'menu-faixa';
  const dica = document.createElement('p');
  dica.className = 'arraste-dica';
  dica.textContent = '↔ arraste para explorar o mapa';
  dica.setAttribute('aria-hidden', 'true');
  box.after(dica);
  function arrumar() {
    if (mq.matches) {
      if (faixa.parentElement !== menu) menu.prepend(faixa);
      if (topo.parentElement !== faixa) faixa.append(topo, opcoes);
      box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    } else if (topo.parentElement !== header) {
      header.append(topo, opcoes);
      faixa.remove();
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
