/**
 * Meu Quintal: as contas
 * ----------------------
 * Datas, estações, crescimento das plantas e soma dos resultados. Só funções puras: recebem
 * os dados e devolvem um resultado, sem mexer na página nem guardar nada. Por isso dá para
 * testar sem abrir o navegador (testes/meu-quintal.test.mjs).
 *
 * Um dia é sempre um texto "2026-12-30", no horário do aparelho da pessoa.
 */

/** Minutos de um bloco de estudo: as sessões com as pausas. Cada bloco cresce uma árvore. */
export const BLOCO = 120;
/** Quantos minutos de pausa cada sessão ganha: assim 4 × 25, 2 × 50, 6 × 15 ou 1 × 90 fecham 2 h. */
export const PAUSAS = { 15: 5, 25: 5, 50: 10, 90: 30 };
/** Um cacto só cresce com sessão curta (até 25 minutos). */
export const SESSAO_CURTA = 25;

const dois = (n) => String(n).padStart(2, '0');

/** "2026-12-30" de uma data do JavaScript. */
export function diaDe(data = new Date()) {
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

/** O dia, tantos dias depois (ou antes, com número negativo). */
export function somarDias(dia, quantos) {
  const [a, m, d] = dia.split('-').map(Number);
  return diaDe(new Date(a, m - 1, d + quantos, 12));
}

/** A segunda-feira da semana de um dia: é como cada semana é identificada. */
export function semanaDe(dia) {
  const [a, m, d] = dia.split('-').map(Number);
  const daSemana = (new Date(a, m - 1, d, 12).getDay() + 6) % 7; // segunda = 0
  return somarDias(dia, -daSemana);
}

/** Os dias de um período, do primeiro ao último, contando os dois. */
export function diasEntre(inicio, fim) {
  const dias = [];
  for (let d = inicio; d <= fim; d = somarDias(d, 1)) dias.push(d);
  return dias;
}

/** "30/12" ou, com o ano, "30/12/2026". */
export function diaCurto(dia, comAno = false) {
  const [a, m, d] = dia.split('-');
  return comAno ? `${d}/${m}/${a}` : `${d}/${m}`;
}

// ---------------------------------------------------------------- estações do ano (Hemisfério Sul)
const COMECOS = [
  ['Verão', '12-21'],
  ['Outono', '03-20'],
  ['Inverno', '06-21'],
  ['Primavera', '09-22'],
];

/**
 * A estação de um dia: { id, nome, inicio, fim }. O verão começa em dezembro e leva o ano
 * seguinte no nome (o de 21/12/2026 é o Verão 2027). As datas são aproximadas: o começo
 * exato muda um dia para mais ou para menos conforme o ano.
 */
export function estacaoDe(dia) {
  const ano = Number(dia.slice(0, 4));
  const todas = [ano - 1, ano].flatMap((a) => estacoesQueComecamEm(a));
  return todas.findLast((e) => e.inicio <= dia);
}

function estacoesQueComecamEm(ano) {
  const inicios = [
    ['Outono', `${ano}-${COMECOS[1][1]}`, ano],
    ['Inverno', `${ano}-${COMECOS[2][1]}`, ano],
    ['Primavera', `${ano}-${COMECOS[3][1]}`, ano],
    ['Verão', `${ano}-${COMECOS[0][1]}`, ano + 1],
  ];
  const fins = [...inicios.slice(1).map(([, d]) => d), `${ano + 1}-${COMECOS[1][1]}`];
  return inicios.map(([nome, inicio, a], i) => ({
    id: inicio,
    nome: `${nome} ${a}`,
    inicio,
    fim: somarDias(fins[i], -1),
  }));
}

/** As estações que cruzam um período, da mais antiga à mais nova. */
export function estacoesEntre(inicio, fim) {
  const lista = [];
  for (let e = estacaoDe(inicio); e.inicio <= fim; e = estacaoDe(somarDias(e.fim, 1)))
    lista.push(e);
  return lista;
}

// ---------------------------------------------------------------- canteiros (hábitos)

/** As fases de uma planta: [regas que precisa, nome]. Esquecer um dia nunca volta uma fase. */
export const FASES = [
  [0, 'semente'],
  [1, 'broto'],
  [5, 'folhas'],
  [12, 'florindo'],
  [30, 'dando fruto'],
];

/** A fase pelo total de regas: { indice, nome, proxima } (proxima = regas para a seguinte). */
export function faseDaPlanta(regas) {
  const indice = FASES.findLastIndex(([minimo]) => regas >= minimo);
  return { indice, nome: FASES[indice][1], proxima: FASES[indice + 1]?.[0] ?? null };
}

/**
 * Como foi uma semana de um canteiro: { regas, meta, cumpriu }. O pousio não conta como falta:
 * a meta diminui quando os dias que sobram na semana não bastam para ela.
 */
export function semanaDoCanteiro(canteiro, semana) {
  const dias = diasEntre(semana, somarDias(semana, 6));
  const regas = dias.filter((d) => canteiro.regas.includes(d)).length;
  const pousios = dias.filter((d) => canteiro.pousios.includes(d)).length;
  const meta = Math.min(canteiro.vezes, 7 - pousios);
  return { regas, meta, pousios, cumpriu: regas >= meta };
}

/**
 * Semanas cumpridas rumo ao mês (quatro semanas). Só contam semanas que já terminaram, e a
 * semana de agora se já foi cumprida. Com `falha: 'recomeca'`, uma semana falha zera a conta;
 * com 'segue', ela só não conta. A semana em que o hábito foi plantado nunca conta como falha.
 */
export function mesDoCanteiro(canteiro, hoje) {
  const primeira = semanaDe(canteiro.criado);
  const atual = semanaDe(hoje);
  let semanas = 0;
  let meses = 0;
  for (let s = primeira; s <= atual; s = somarDias(s, 7)) {
    const { cumpriu, meta } = semanaDoCanteiro(canteiro, s);
    if (meta === 0) continue; // semana toda em pousio: não soma nem tira
    if (cumpriu) semanas++;
    else if (s !== atual && s !== primeira && canteiro.falha === 'recomeca') semanas = 0;
    if (semanas === 4) {
      meses++;
      semanas = 0;
    }
  }
  return { semanas, meses };
}

/** Ainda dá para marcar pousio hoje? O limite é por semana (null = sem limite). */
export function podePousio(canteiro, hoje) {
  if (canteiro.pousioMax === null) return true;
  return semanaDoCanteiro(canteiro, semanaDe(hoje)).pousios < canteiro.pousioMax;
}

/** O canteiro vale neste dia? Um hábito de uma estação só some da lista quando ela acaba. */
export function canteiroVale(canteiro, dia) {
  return !canteiro.arquivado && (!canteiro.ate || dia <= canteiro.ate);
}

// ---------------------------------------------------------------- pomar, cactos e metas

/** As fases de uma árvore do pomar: um bloco de 2 horas para cada uma. */
const FASES_DA_ARVORE = ['semente', 'broto', 'folhas', 'florindo', 'dando fruto'];

/** A árvore pelos minutos cultivados: { blocos, resto, indice, nome }. */
export function faseDaArvore(minutos) {
  const blocos = Math.floor(minutos / BLOCO);
  const indice = Math.min(blocos, FASES_DA_ARVORE.length - 1);
  return { blocos, resto: minutos % BLOCO, indice, nome: FASES_DA_ARVORE[indice] };
}

/** As fases de um cacto: cresce devagar, com sessões curtas. */
const FASES_DO_CACTO = [
  [0, 'semente'],
  [1, 'brotinho'],
  [5, 'espinhos'],
  [12, 'florindo'],
];

export function faseDoCacto(sessoes) {
  const indice = FASES_DO_CACTO.findLastIndex(([minimo]) => sessoes >= minimo);
  return {
    indice,
    nome: FASES_DO_CACTO[indice][1],
    proxima: FASES_DO_CACTO[indice + 1]?.[0] ?? null,
  };
}

/** Uma medida para mostrar: "3 h 20 min", "45 min" ou "2 h". */
export function emHoras(minutos) {
  const inteiros = Math.round(minutos);
  const h = Math.floor(inteiros / 60);
  const m = inteiros % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Quanto falta de um cronômetro, em segundos, pela hora de início (não depende da aba aberta). */
export function restante(cronometro, agora) {
  const passou = (cronometro.pausadoEm ?? agora) - cronometro.inicio - (cronometro.parado || 0);
  return cronometro.minutos ? cronometro.minutos * 60 - passou / 1000 : passou / 1000;
}

/** "24:59", ou "1:02:03" quando passa de uma hora. */
export function relogio(segundos) {
  const s = Math.max(0, Math.ceil(segundos - 0.001));
  const h = Math.floor(s / 3600);
  return `${h ? `${h}:` : ''}${dois(Math.floor((s % 3600) / 60))}:${dois(s % 60)}`;
}

// ---------------------------------------------------------------- resumo de um período

/** Os resultados entre dois dias, para a Cesta da Estação e o Projeto do ano. */
export function resumoDoPeriodo(dados, inicio, fim) {
  const dentro = (dia) => dia >= inicio && dia <= fim;
  const porDia = {};
  const canteiros = dados.canteiros
    .map((c) => {
      const regas = c.regas.filter(dentro);
      for (const d of regas) porDia[d] = (porDia[d] || 0) + 1;
      return { canteiro: c, regas: regas.length, pousios: c.pousios.filter(dentro).length };
    })
    .filter((c) => c.regas || c.pousios);
  const sessoes = dados.sessoes.filter((s) => dentro(s.dia));
  const soma = (lista, campo) => lista.reduce((total, x) => total + (x[campo] || 0), 0);
  const doPomar = sessoes.filter((s) => s.tipo === 'pomar');
  return {
    porDia,
    canteiros,
    regas: canteiros.reduce((t, c) => t + c.regas, 0),
    pousios: canteiros.reduce((t, c) => t + c.pousios, 0),
    sessoes: sessoes.length,
    minutos: soma(sessoes, 'minutos'),
    blocos: Math.floor((soma(doPomar, 'minutos') + soma(doPomar, 'pausa')) / BLOCO),
    cactos: sessoes.filter((s) => s.tipo === 'cacto').length,
    metas: dados.metas.filter((m) => m.concluida && dentro(m.concluida)),
  };
}
