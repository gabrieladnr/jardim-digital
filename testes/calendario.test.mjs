// Testes dos feriados e das fases da lua do calendário do Mural (js/lugares/datas-do-calendario.js, #43).
// Rodar: node --test "testes/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pascoa, feriadosDoAno, fasesDaLua } from '../js/lugares/datas-do-calendario.js';

test('a Páscoa cai nas datas conhecidas', () => {
  const datas = [2024, 2025, 2026, 2027, 2028].map((ano) => pascoa(ano).toISOString().slice(0, 10));
  assert.deepEqual(datas, ['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2028-04-16']);
});

test('os feriados de 2026 batem com o calendário oficial (Portaria MGI nº 11.460/2025)', () => {
  const feriados = feriadosDoAno(2026)
    .filter(([, tipo]) => tipo === 'Feriado nacional')
    .map(([dia]) => dia);
  assert.deepEqual(feriados, [
    '2026-01-01',
    '2026-04-03',
    '2026-04-21',
    '2026-05-01',
    '2026-09-07',
    '2026-10-12',
    '2026-11-02',
    '2026-11-15',
    '2026-11-20',
    '2026-12-25',
  ]);
  const carnaval = feriadosDoAno(2026)
    .filter(([, , nome]) => nome === 'Carnaval')
    .map(([dia]) => dia);
  assert.deepEqual(carnaval, ['2026-02-16', '2026-02-17']);
  const corpus = feriadosDoAno(2026).find(([, , nome]) => nome === 'Corpus Christi');
  assert.equal(corpus[0], '2026-06-04');
});

test('as fases da lua de dezembro de 2026 batem com o Inmet, com erro de até 2 minutos', () => {
  const fases = fasesDaLua(new Date(Date.UTC(2026, 11, 1)), new Date(Date.UTC(2027, 0, 1)));
  const esperado = [
    ['2026-12-01', 'Quarto minguante', 3 * 60 + 10],
    ['2026-12-08', 'Lua nova', 21 * 60 + 52],
    ['2026-12-17', 'Quarto crescente', 2 * 60 + 43],
    ['2026-12-23', 'Lua cheia', 22 * 60 + 29],
    ['2026-12-30', 'Quarto minguante', 16 * 60],
  ];
  assert.equal(fases.length, esperado.length);
  fases.forEach(([dia, tipo, texto], i) => {
    const [d, nome, minutos] = esperado[i];
    assert.equal(dia, d);
    assert.equal(tipo, 'Lua');
    assert.ok(texto.startsWith(nome), texto);
    const [, h, m] = texto.match(/(\d\d)h(\d\d)/);
    assert.ok(Math.abs(Number(h) * 60 + Number(m) - minutos) <= 2, `${nome}: ${texto}`);
  });
});
