// Testes dos dados de Genealogias (js/dados/genealogias.js): 95 capítulos em 15 partes.
// Rodar: node --test "testes/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partesDeGenealogias, primeiroCapitulo } from '../js/dados/genealogias.js';

test('Genealogias tem 15 partes e 95 capítulos, numerados em sequência', () => {
  assert.equal(partesDeGenealogias.length, 15);
  assert.deepEqual(
    partesDeGenealogias.map((p) => p.numero),
    Array.from({ length: 15 }, (_, i) => i + 1)
  );
  const total = partesDeGenealogias.reduce((soma, p) => soma + p.capitulos.length, 0);
  assert.equal(total, 95);
  assert.equal(primeiroCapitulo(1), 1);
  assert.equal(primeiroCapitulo(12), 74);
  assert.equal(primeiroCapitulo(15), 95);
});

test('cada parte tem título, cor e capítulos sem repetição', () => {
  for (const parte of partesDeGenealogias) {
    assert.ok(parte.titulo, `parte ${parte.numero} sem título`);
    assert.match(parte.cor, /^#[0-9a-f]{6}$/);
    assert.equal(new Set(parte.capitulos).size, parte.capitulos.length);
  }
});
