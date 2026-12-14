/**
 * Mural
 * -----
 * Preenche a folha de calendário com o mês atual (horário de Brasília), o
 * dia de hoje e as datas com evento, na folha pendurada na parede da
 * Casinha (.mural-mini, em assets/cenas/casinha.svg).
 */

export function iniciarMural() {
  const meses = [
    'JANEIRO',
    'FEVEREIRO',
    'MARÇO',
    'ABRIL',
    'MAIO',
    'JUNHO',
    'JULHO',
    'AGOSTO',
    'SETEMBRO',
    'OUTUBRO',
    'NOVEMBRO',
    'DEZEMBRO',
  ];
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value])
  );
  const ano = +p.year,
    mes = +p.month - 1,
    hoje = +p.day;
  const eventos = [
    '2026-12-21',
    '2027-03-20',
    '2027-06-21',
    '2027-09-22',
    '2027-12-21',
    '2026-03-20',
    '2026-06-21',
    '2026-09-22',
  ];
  // Título do mês na folha da Casinha.
  const titulos = document.querySelectorAll('[data-mural-mes]');
  if (!titulos.length) return;
  for (const titulo of titulos) titulo.textContent = meses[mes] + ' ' + ano;
  const primeiro = new Date(Date.UTC(ano, mes, 1)).getUTCDay(),
    total = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  for (const g of document.querySelectorAll('.mural-mini .dia')) {
    const n = +g.dataset.celula - primeiro + 1,
      t = g.querySelector('text');
    if (n < 1 || n > total) {
      g.classList.add('vazio');
      t.textContent = '';
      continue;
    }
    t.textContent = n;
    const iso = ano + '-' + String(mes + 1).padStart(2, '0') + '-' + String(n).padStart(2, '0');
    if (n === hoje) g.classList.add('hoje');
    if (eventos.includes(iso)) g.classList.add('evento');
  }
}
