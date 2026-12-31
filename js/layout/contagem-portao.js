/**
 * Contagem para a abertura
 * ------------------------
 * Mostra, no Guia, quantos dias faltam para 21 de dezembro ou que o portão já abriu.
 */

export function iniciarContagemPortao() {
  const el = document.getElementById('portao');
  const d = new Date(),
    today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((Date.UTC(2026, 11, 21) - today) / 86400000);
  el.textContent =
    days > 1
      ? '🚪 O portão abre em ' + days + ' dias · 21 de dezembro, no solstício'
      : days === 1
        ? '🚪 O portão abre amanhã · 21 de dezembro, no solstício'
        : days === 0
          ? '🚪 O portão abre hoje!'
          : '🌿 O portão está aberto · entre e fique à vontade';
}
