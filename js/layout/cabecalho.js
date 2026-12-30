/**
 * Cabeçalho e navegação
 * ---------------------
 * Mede a altura do cabeçalho, mostra o botão de voltar ao mapa, troca o
 * título da aba e cria o atalho "/" para a busca.
 */

export function iniciarCabecalho() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header'),
    base = document.title;
  const setH = () =>
    document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
  setH();
  new ResizeObserver(setH).observe(header);
  document.querySelectorAll('section.card').forEach((s) => {
    if (s.id === 'welcome') return;
    const a = document.createElement('a');
    a.className = 'back-link';
    a.href = '#entrada';
    a.textContent = '← Voltar ao mapa';
    s.prepend(a);
  });
  function after() {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    const sec = target && target.closest('section.card');
    document.title =
      sec && sec.id !== 'welcome'
        ? (sec.querySelector('h2')?.textContent || '') + ' · ' + base
        : base;
    const current = sec && sec.id !== 'welcome' ? sec.id : 'entrada';
    document.querySelectorAll('.site-bottom a').forEach((a) => {
      if (a.hash === '#' + current) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!sec || sec.id === 'welcome') {
      if (!id || id === 'entrada') scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    requestAnimationFrame(() =>
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    );
  }
  addEventListener('hashchange', after);
  after();
  addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      !e.ctrlKey &&
      !e.metaKey &&
      !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)
    ) {
      e.preventDefault();
      document.getElementById('query').focus();
    }
  });
}
