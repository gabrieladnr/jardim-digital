/**
 * Datas do calendário: feriados nacionais e fases da lua
 * ------------------------------------------------------
 * Funções auxiliares do calendário do Mural (js/lugares/agenda.js), sem serviço externo.
 *
 * - Feriados nacionais e pontos facultativos federais, como no calendário oficial do
 *   Ministério da Gestão (Portaria MGI nº 11.460/2025, para 2026). As datas móveis
 *   (Carnaval, Paixão de Cristo, Corpus Christi) são calculadas a partir da Páscoa.
 *   As "emendas" que o governo decide a cada ano (como uma sexta depois de um feriado)
 *   não entram, porque mudam de um ano para o outro.
 * - Fases principais da lua (nova, quarto crescente, cheia e quarto minguante),
 *   calculadas com o método de Jean Meeus ("Astronomical Algorithms", cap. 49), que
 *   acerta o horário com erro de poucos minutos. O dia é o de Brasília (UTC−3).
 */

/** "AAAA-MM-DD" de uma data em UTC. */
const iso = (data) => data.toISOString().slice(0, 10);
const dia = (ano, mes, d) => new Date(Date.UTC(ano, mes, d));

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function pascoa(ano) {
  const a = ano % 19,
    b = Math.floor(ano / 100),
    c = ano % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31),
    diaDoMes = ((h + l - 7 * m + 114) % 31) + 1;
  return dia(ano, mes - 1, diaDoMes);
}

/** Feriados nacionais e pontos facultativos federais de um ano: [data, tipo, nome]. */
export function feriadosDoAno(ano) {
  const p = pascoa(ano);
  const desdeAPascoa = (n) => iso(new Date(p.getTime() + n * 86400000));
  const feriado = 'Feriado nacional',
    facultativo = 'Ponto facultativo';
  return [
    [`${ano}-01-01`, feriado, 'Confraternização Universal'],
    [desdeAPascoa(-48), facultativo, 'Carnaval'],
    [desdeAPascoa(-47), facultativo, 'Carnaval'],
    [desdeAPascoa(-46), facultativo, 'Quarta-feira de Cinzas (até as 14h)'],
    [desdeAPascoa(-2), feriado, 'Paixão de Cristo'],
    [`${ano}-04-21`, feriado, 'Tiradentes'],
    [`${ano}-05-01`, feriado, 'Dia Mundial do Trabalho'],
    [desdeAPascoa(60), facultativo, 'Corpus Christi'],
    [`${ano}-09-07`, feriado, 'Independência do Brasil'],
    [`${ano}-10-12`, feriado, 'Nossa Senhora Aparecida'],
    [`${ano}-10-28`, facultativo, 'Dia do Servidor Público federal'],
    [`${ano}-11-02`, feriado, 'Finados'],
    [`${ano}-11-15`, feriado, 'Proclamação da República'],
    [`${ano}-11-20`, feriado, 'Dia Nacional de Zumbi e da Consciência Negra'],
    [`${ano}-12-24`, facultativo, 'Véspera de Natal (depois das 13h)'],
    [`${ano}-12-25`, feriado, 'Natal'],
    [`${ano}-12-31`, facultativo, 'Véspera de Ano-Novo (depois das 13h)'],
  ];
}

const NOMES_DAS_FASES = ['Lua nova', 'Quarto crescente', 'Lua cheia', 'Quarto minguante'];
const rad = (graus) => (graus * Math.PI) / 180;

/** Instante (em milissegundos, UTC) da fase `fase` (0, 1, 2 ou 3) da lunação `k`. */
function instanteDaFase(k, fase) {
  k += fase / 4;
  const T = k / 1236.85;
  let jde =
    2451550.09766 +
    29.530588861 * k +
    0.00015437 * T ** 2 -
    0.00000015 * T ** 3 +
    0.00000000073 * T ** 4;
  const E = 1 - 0.002516 * T - 0.0000074 * T ** 2;
  const M = rad(2.5534 + 29.1053567 * k - 0.0000014 * T ** 2 - 0.00000011 * T ** 3);
  const Ml = rad(
    201.5643 + 385.81693528 * k + 0.0107582 * T ** 2 + 0.00001238 * T ** 3 - 0.000000058 * T ** 4
  );
  const F = rad(
    160.7108 + 390.67050284 * k - 0.0016118 * T ** 2 - 0.00000227 * T ** 3 + 0.000000011 * T ** 4
  );
  const O = rad(124.7746 - 1.56375588 * k + 0.0020672 * T ** 2 + 0.00000215 * T ** 3);
  const s = Math.sin;
  if (fase === 0 || fase === 2) {
    // Lua nova e cheia: os mesmos termos, com coeficientes um pouco diferentes.
    const [a, b, c, d] =
      fase === 0 ? [0.4072, 0.17241, 0.01608, 0.01039] : [0.40614, 0.17302, 0.01614, 0.01043];
    const [e, f, g] = fase === 0 ? [0.00739, 0.00514, 0.00208] : [0.00734, 0.00515, 0.00209];
    jde +=
      -a * s(Ml) +
      b * E * s(M) +
      c * s(2 * Ml) +
      d * s(2 * F) +
      e * E * s(Ml - M) -
      f * E * s(Ml + M) +
      g * E * E * s(2 * M) -
      0.00111 * s(Ml - 2 * F) -
      0.00057 * s(Ml + 2 * F) +
      0.00056 * E * s(2 * Ml + M) -
      0.00042 * s(3 * Ml) +
      0.00042 * E * s(M + 2 * F) +
      0.00038 * E * s(M - 2 * F) -
      0.00024 * E * s(2 * Ml - M) -
      0.00017 * s(O);
  } else {
    // Quartos crescente e minguante, com a correção W (soma no crescente, tira no minguante).
    jde +=
      -0.62801 * s(Ml) +
      0.17172 * E * s(M) -
      0.01183 * E * s(Ml + M) +
      0.00862 * s(2 * Ml) +
      0.00804 * s(2 * F) +
      0.00454 * E * s(Ml - M) +
      0.00204 * E * E * s(2 * M) -
      0.0018 * s(Ml - 2 * F) -
      0.0007 * s(Ml + 2 * F) -
      0.0004 * s(3 * Ml) -
      0.00034 * E * s(2 * Ml - M) +
      0.00032 * E * s(M + 2 * F) +
      0.00032 * E * s(M - 2 * F) -
      0.00028 * E * E * s(Ml + 2 * M) +
      0.00027 * E * s(2 * Ml + M) -
      0.00017 * s(O);
    const c = Math.cos;
    const W =
      0.00306 -
      0.00038 * E * c(M) +
      0.00026 * c(Ml) -
      0.00002 * c(Ml - M) +
      0.00002 * c(Ml + M) +
      0.00002 * c(2 * F);
    jde += fase === 1 ? W : -W;
  }
  // Dia juliano para milissegundos desde 1970 (o dia juliano 2440587,5 é 1º/1/1970).
  return (jde - 2440587.5) * 86400000;
}

/** Fases da lua entre duas datas (Date em UTC, fim exclusivo): [data, tipo, nome]. */
export function fasesDaLua(inicio, fim) {
  const BRASILIA = -3 * 3600000;
  const fases = [];
  // A lunação 0 é a lua nova de 6/1/2000; começa uma antes, para não perder a primeira.
  let k = Math.floor((inicio.getTime() - Date.UTC(2000, 0, 6)) / 86400000 / 29.530588861 - 1);
  for (; ; k++) {
    for (let fase = 0; fase < 4; fase++) {
      const instante = instanteDaFase(k, fase);
      const data = iso(new Date(instante + BRASILIA));
      if (data >= iso(fim)) return fases;
      if (data >= iso(inicio)) {
        const hora = new Date(instante + BRASILIA).toISOString().slice(11, 16).replace(':', 'h');
        fases.push([data, 'Lua', `${NOMES_DAS_FASES[fase]} (${hora}, horário de Brasília)`]);
      }
    }
  }
}
