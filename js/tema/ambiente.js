/**
 * Bioma e modo
 * ------------
 * Liga os seletores de bioma e de modo, salva a escolha neste navegador e
 * avisa o resto do site com o evento "sitio-ambiente".
 */

import { feriadosDoAno, fasesDaLua } from '../lugares/datas-do-calendario.js';

export function iniciarAmbiente() {
  const root = document.documentElement;
  const biome = document.getElementById('bioma-sitio');
  const mode = document.getElementById('modo-sitio');
  const descriptions = {
    caatinga:
      'Caatinga · Um cenário de tons de areia e verde seco, inspirado nas paisagens de pedra e cactos.',
    cerrado: 'Cerrado · Uma versão de verdes dourados, com clima visual de campo aberto.',
    mata: 'Mata Atlântica · Uma versão de verdes mais fechados, inspirada na sombra da floresta.',
  };
  try {
    const savedBiome = localStorage.getItem('sitio-bioma');
    const savedMode = localStorage.getItem('sitio-modo');
    if (Object.hasOwn(descriptions, savedBiome)) biome.value = savedBiome;
    mode.value = ['system', 'day', 'night'].includes(savedMode) ? savedMode : 'system';
  } catch {
    mode.value = 'system';
  }
  // "Sistema" segue o tema claro/escuro do aparelho e acompanha mudanças feitas lá.
  const systemDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const effectiveMode = () =>
    mode.value === 'system' ? (systemDark?.matches ? 'night' : 'day') : mode.value;
  /** Aplica bioma e modo no <html> (data-biome, data-mode), salva a escolha e avisa o site. */
  function setScene() {
    root.dataset.biome = biome.value;
    root.dataset.modePref = mode.value;
    root.dataset.mode = effectiveMode();
    document.getElementById('ambiente-descricao').textContent = descriptions[biome.value];
    try {
      localStorage.setItem('sitio-bioma', biome.value);
      localStorage.setItem('sitio-modo', mode.value);
    } catch {}
    document.dispatchEvent(new Event('sitio-ambiente'));
  }
  biome.addEventListener('change', setScene);
  mode.addEventListener('change', setScene);
  systemDark?.addEventListener?.('change', () => {
    if (mode.value === 'system') setScene();
  });
  setScene();

  const zone = 'America/Sao_Paulo';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const formatMonth = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const date = (year, month, day) => new Date(Date.UTC(year, month, day));
  const key = (value) => value.toISOString().slice(0, 10);
  const todayInBrazil = () => {
    const values = Object.fromEntries(
      parts.formatToParts(new Date()).map(({ type, value }) => [type, value])
    );
    return date(+values.year, +values.month - 1, +values.day);
  };
  const events = [
    ['2026-12-21', 'Abertura do Sítio · prevista'],
    ['2027-03-20', 'Cesta de Verão · prevista'],
    ['2027-06-21', 'Cesta de Outono · prevista'],
    ['2027-09-22', 'Cesta de Inverno · prevista'],
    ['2027-12-21', 'Cesta de Primavera · prevista'],
  ];
  const seasons = (year) => [
    [`${year}-03-20`, 'Outono', year === 2026 ? '11:45' : '00:00'],
    [`${year}-06-21`, 'Inverno', year === 2026 ? '05:25' : '00:00'],
    [`${year}-09-22`, 'Primavera', year === 2026 ? '21:05' : '00:00'],
    [`${year}-12-21`, 'Verão', year === 2026 ? '18:50' : '00:00'],
  ];
  /** Mostra a estação do ano de hoje, no horário de Brasília. */
  function markSeason() {
    const now = new Date();
    const year = todayInBrazil().getUTCFullYear();
    const last = seasons(year)
      .filter(([day, , hour]) => new Date(`${day}T${hour}:00-03:00`) <= now)
      .at(-1);
    document.getElementById('estacao-agora').textContent =
      `${last?.[1] || 'Verão'} no Hemisfério Sul`;
  }
  markSeason();
  setInterval(markSeason, 60000);

  const today = todayInBrazil();
  let active = date(today.getUTCFullYear(), today.getUTCMonth(), 1);
  function render() {
    const year = active.getUTCFullYear(),
      month = active.getUTCMonth(),
      first = active.getUTCDay();
    const length = date(year, month + 1, 0).getUTCDate(),
      todayKey = key(todayInBrazil());
    const period = key(active).slice(0, 7);
    const entries = events
      .concat(
        seasons(year).map(([day, name]) => [
          day,
          `Início de ${name.toLowerCase()}${year === 2026 ? '' : ' · data aproximada'}`,
        ])
      )
      // Feriados nacionais, pontos facultativos e fases da lua do mês (#43), sempre por escrito.
      .concat(
        feriadosDoAno(year).map(([day, tipo, nome]) => [day, `${nome} · ${tipo.toLowerCase()}`])
      )
      .concat(fasesDaLua(active, date(year, month + 1, 1)).map(([day, , texto]) => [day, texto]))
      .filter(([day]) => day.startsWith(period))
      .sort(([a], [b]) => a.localeCompare(b));
    document.getElementById('agenda-periodo').textContent = formatMonth.format(active);
    const rows = [];
    for (let start = 0; start < first + length; start += 7) {
      const row = document.createElement('tr');
      for (let col = 0; col < 7; col++) {
        const cell = document.createElement('td'),
          day = start + col - first + 1;
        if (day > 0 && day <= length) {
          const iso = key(date(year, month, day));
          cell.textContent = day;
          if (iso === todayKey) cell.setAttribute('aria-current', 'date');
          if (entries.some(([when]) => when === iso)) {
            cell.classList.add('dia-com-evento');
            cell.setAttribute('aria-label', `${day}, com evento`);
          }
        }
        row.append(cell);
      }
      rows.push(row);
    }
    document.getElementById('agenda-dias').replaceChildren(...rows);
    const list = document.createElement(entries.length ? 'ul' : 'p');
    if (!entries.length) list.textContent = 'Nenhum evento anunciado para este mês.';
    for (const [iso, title] of entries) {
      const item = document.createElement('li'),
        time = document.createElement('time');
      time.dateTime = iso;
      time.textContent = iso.slice(-2) + '/' + iso.slice(5, 7);
      item.append(time, ' · ', title);
      list.append(item);
    }
    document.getElementById('agenda-eventos').replaceChildren(list);
  }
  for (const [id, step] of [
    ['agenda-anterior', -1],
    ['agenda-proximo', 1],
  ]) {
    document.getElementById(id).addEventListener('click', () => {
      active = date(active.getUTCFullYear(), active.getUTCMonth() + step, 1);
      render();
    });
  }
  document.getElementById('agenda-hoje').addEventListener('click', () => {
    const now = todayInBrazil();
    active = date(now.getUTCFullYear(), now.getUTCMonth(), 1);
    render();
  });
  render();
}
