/**
 * Agenda do Sítio
 * ---------------
 * Datas públicas e a navegação por mês do calendário. Junto com as datas do Sítio
 * aparecem os feriados nacionais e as fases da lua (js/lugares/datas-do-calendario.js).
 */
import { feriadosDoAno, fasesDaLua } from './datas-do-calendario.js';

export function iniciarAgenda() {
  const view = document.querySelector('#visao-cal'),
    input = document.querySelector('#data-cal'),
    result = document.querySelector('#resultado-cal');
  // Registre aqui as datas públicas. Para uma entrega, use a data real e o tipo "Concluída".
  const events = [
    ['2026-12-21', 'Data fixa', 'O portão abriu · abertura no solstício'],
    ['2027-03-20', 'Prevista', 'Cesta de Verão · atualização do site e carta'],
    ['2027-06-21', 'Prevista', 'Cesta de Outono · atualização do site e carta'],
    ['2027-09-22', 'Prevista', 'Cesta de Inverno · atualização do site e carta'],
    ['2027-12-21', 'Prevista', 'Cesta de Primavera · balanço do primeiro ano'],
  ];
  const fmt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
  const date = (y, m, d) => new Date(Date.UTC(y, m, d));
  const iso = (d) => d.toISOString().slice(0, 10);
  function range() {
    const d = new Date(input.value + 'T00:00:00Z'),
      y = d.getUTCFullYear(),
      m = d.getUTCMonth(),
      day = d.getUTCDate();
    if (view.value === 'week') {
      const start = day - ((d.getUTCDay() + 6) % 7);
      return [date(y, m, start), date(y, m, start + 7), 'Semana'];
    }
    if (view.value === 'month') return [date(y, m, 1), date(y, m + 1, 1), 'Mês'];
    if (view.value === 'year') return [date(y, 0, 1), date(y + 1, 0, 1), 'Ano'];
    // Marcos do calendário editorial do hemisfério sul.
    const seasons = [
      [-1, 11, 21, 'Verão'],
      [0, 2, 20, 'Outono'],
      [0, 5, 21, 'Inverno'],
      [0, 8, 22, 'Primavera'],
      [0, 11, 21, 'Verão'],
      [1, 2, 20, 'Outono'],
    ];
    const i = seasons.findIndex(([dy, mo, da]) => date(y + dy, mo, da) > d);
    const [dy, mo, da, label] = seasons[i - 1],
      [ny, nm, nd] = seasons[i];
    return [date(y + dy, mo, da), date(y + ny, nm, nd), label];
  }
  function render() {
    if (!input.value) return;
    const [start, end, label] = range();
    const heading = document.createElement('h3');
    heading.textContent =
      label + ' · ' + fmt.format(start) + ' a ' + fmt.format(new Date(end - 86400000));
    const list = document.createElement('ul');
    // Feriados dos anos que o período toca e, fora da visão anual (que ficaria longa
    // demais), as fases da lua. Cada marca tem texto: o tipo vem escrito antes do nome.
    const anos = [start.getUTCFullYear(), new Date(end - 86400000).getUTCFullYear()];
    const doPeriodo = [
      ...events,
      ...[...new Set(anos)].flatMap(feriadosDoAno),
      ...(view.value === 'year' ? [] : fasesDaLua(start, end)),
    ];
    for (const [day, type, title] of doPeriodo
      .filter(([day]) => day >= iso(start) && day < iso(end))
      .sort((a, b) => a[0].localeCompare(b[0]))) {
      const row = document.createElement('li'),
        time = document.createElement('time');
      time.dateTime = day;
      time.textContent = fmt.format(new Date(day + 'T00:00:00Z'));
      row.dataset.tipo = type;
      row.append(time, ' · ' + type + ' · ' + title);
      list.append(row);
    }
    const empty = document.createElement('p');
    empty.textContent = 'Nenhum evento registrado neste período.';
    result.replaceChildren(heading, list.children.length ? list : empty);
  }
  view.addEventListener('change', render);
  input.addEventListener('change', render);
  for (const [id, step] of [
    ['prev-cal', -1],
    ['next-cal', 1],
  ]) {
    document.querySelector('#' + id).addEventListener('click', () => {
      if (!input.value) return;
      const [start, end] = range();
      input.value = iso(step < 0 ? new Date(start - 86400000) : end);
      render();
    });
  }
  render();
}
