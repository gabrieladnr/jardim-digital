/**
 * Testes das contas do Meu Quintal
 * --------------------------------
 * Datas, estações, crescimento, pousio, blocos de 2 horas, cronômetro e cópia de segurança.
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as c from '../js/meu-quintal/contas.js';

const canteiro = (extra) => ({
  vezes: 3,
  falha: 'segue',
  pousioMax: 2,
  criado: '2026-11-30',
  regas: [],
  pousios: [],
  ...extra,
});

test('as estações seguem o Hemisfério Sul e não deixam nenhum dia de fora', () => {
  assert.equal(c.estacaoDe('2026-12-30').nome, 'Verão 2027');
  assert.equal(c.estacaoDe('2027-02-10').nome, 'Verão 2027');
  assert.equal(c.estacaoDe('2027-02-10').fim, '2027-03-19');
  assert.equal(c.estacaoDe('2027-03-20').nome, 'Outono 2027');
  assert.equal(c.estacaoDe('2027-07-01').nome, 'Inverno 2027');
  assert.equal(c.estacaoDe('2026-12-20').nome, 'Primavera 2026');
  const ano = c.estacoesEntre('2026-12-21', '2027-12-20');
  assert.deepEqual(
    ano.map((e) => e.nome),
    ['Verão 2027', 'Outono 2027', 'Inverno 2027', 'Primavera 2027']
  );
  for (let i = 1; i < ano.length; i++) assert.equal(c.somarDias(ano[i - 1].fim, 1), ano[i].inicio);
});

test('a semana começa na segunda-feira, também na virada do ano', () => {
  assert.equal(c.semanaDe('2026-12-30'), '2026-12-28');
  assert.equal(c.semanaDe('2027-01-03'), '2026-12-28');
  assert.equal(c.semanaDe('2027-01-04'), '2027-01-04');
});

test('mudar a frequência não mexe nas semanas que já passaram', () => {
  const q = canteiro({ criado: '2026-12-07', vezes: 2, regas: ['2026-12-08', '2026-12-09'] });
  c.mudarVezes(q, 5, '2026-12-16');
  assert.equal(c.semanaDoCanteiro(q, '2026-12-07').cumpriu, true);
  assert.equal(c.semanaDoCanteiro(q, '2026-12-14').meta, 5);
  c.mudarVezes(q, 4, '2026-12-17'); // de novo na mesma semana: só a última vale
  assert.deepEqual([q.vezes, q.vezesAntes], [4, [{ ate: '2026-12-13', vezes: 2 }]]);
  // Plantado nesta semana: não há passado para guardar.
  const novo = canteiro({ criado: '2026-12-15' });
  c.mudarVezes(novo, 1, '2026-12-16');
  assert.equal(novo.vezesAntes, undefined);
});

test('a planta cresce pelo total de dias feitos e nunca volta atrás', () => {
  assert.deepEqual(
    [0, 1, 4, 5, 12, 30, 99].map((n) => c.faseDaPlanta(n).nome),
    ['semente', 'broto', 'broto', 'folhas', 'florindo', 'dando fruto', 'dando fruto']
  );
  assert.equal(c.faseDaPlanta(30).proxima, null);
  // Planta maior demora mais. Sem porte (canteiro antigo), nada muda.
  assert.deepEqual(
    ['pequena', 'media', undefined, 'grande'].map((porte) => c.faseDaPlanta(15, porte).nome),
    ['dando fruto', 'florindo', 'florindo', 'folhas']
  );
  assert.equal(c.faseDaPlanta(59, 'grande').proxima, 60);
});

test('o pousio não conta como falta', () => {
  const todoDia = canteiro({
    vezes: 7,
    regas: ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'],
    pousios: ['2026-12-12', '2026-12-13'],
  });
  assert.equal(c.semanaDoCanteiro(todoDia, '2026-12-07').cumpriu, true);
  assert.equal(c.semanaDoCanteiro({ ...todoDia, pousios: [] }, '2026-12-07').cumpriu, false);
  assert.equal(c.podePousio(todoDia, '2026-12-13'), false);
  assert.equal(c.podePousio({ ...todoDia, pousioMax: null }, '2026-12-13'), true);
});

test('uma semana falha só recomeça o mês se a pessoa escolheu assim', () => {
  const tres = (s) => [s, c.somarDias(s, 1), c.somarDias(s, 2)];
  // Duas semanas cumpridas, uma falha e mais uma cumprida.
  const regas = [...tres('2026-11-30'), ...tres('2026-12-07'), ...tres('2026-12-21')];
  assert.equal(c.mesDoCanteiro(canteiro({ regas }), '2026-12-30').semanas, 3);
  assert.equal(c.mesDoCanteiro(canteiro({ regas, falha: 'recomeca' }), '2026-12-30').semanas, 1);
  const mes = [...regas, ...tres('2026-12-14')];
  assert.deepEqual(c.mesDoCanteiro(canteiro({ regas: mes }), '2026-12-30'), {
    semanas: 0,
    meses: 1,
  });
});

test('todas as combinações de sessão fecham um bloco de 2 horas com as pausas', () => {
  for (const [minutos, vezes] of [
    [15, 6],
    [25, 4],
    [50, 2],
    [90, 1],
  ])
    assert.equal((minutos + c.PAUSAS[minutos]) * vezes, c.BLOCO);
  assert.equal(c.faseDaArvore(0).nome, 'semente');
  assert.equal(c.faseDaArvore(240).nome, 'folhas');
  assert.equal(c.faseDaArvore(250).resto, 10);
});

test('o cronômetro conta pela hora, mesmo com a aba fechada ou pausada', () => {
  const inicio = 1_000_000;
  const cr = { minutos: 25, inicio, parado: 0, pausadoEm: null };
  assert.equal(c.restante(cr, inicio + 10 * 60_000), 15 * 60);
  // Pausou aos 10 minutos e voltou 5 minutos depois.
  assert.equal(c.restante({ ...cr, pausadoEm: inicio + 600_000 }, inicio + 900_000), 15 * 60);
  assert.equal(c.restante({ ...cr, parado: 300_000 }, inicio + 900_000), 15 * 60);
  assert.equal(c.relogio(1500), '25:00');
  assert.equal(c.relogio(3723), '1:02:03');
  assert.equal(c.relogio(-5), '00:00');
});

test('o resumo soma só o que é do período', () => {
  const dados = {
    canteiros: [
      canteiro({ regas: ['2026-12-20', '2026-12-21', '2026-12-22'], pousios: ['2026-12-23'] }),
    ],
    metas: [{ nome: 'Inglês', concluida: '2026-12-25' }],
    sessoes: [
      { dia: '2026-12-22', minutos: 90, pausa: 30, tipo: 'pomar' },
      { dia: '2026-12-22', minutos: 15, pausa: 5, tipo: 'cacto' },
      { dia: '2026-12-01', minutos: 50, pausa: 10, tipo: 'pomar' },
    ],
  };
  const r = c.resumoDoPeriodo(dados, '2026-12-21', '2027-03-19');
  assert.deepEqual(
    [r.regas, r.pousios, r.sessoes, r.minutos, r.blocos, r.cactos, r.metas.length],
    [2, 1, 2, 105, 1, 1, 1]
  );
});

test('uma cópia estragada não entra, e uma boa volta completa', async () => {
  const { conferir, vazio } = await import('../js/meu-quintal/dados.js');
  assert.equal(conferir(null), null);
  assert.equal(conferir({ versao: 99 }), null);
  assert.equal(conferir({ ...vazio(), canteiros: [{ nome: 'Ler' }] }), null);
  assert.equal(
    conferir({ ...vazio(), sessoes: [{ dia: 'ontem', minutos: 5, tipo: 'meta' }] }),
    null
  );
  const { som: _som, ...semSom } = vazio();
  assert.equal(conferir(semSom).som, false);
});
