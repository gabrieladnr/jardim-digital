/**
 * Testes do ábaco da Matilde (js/lugares/abaco-da-matilde.js): quantas sementes
 * ficam do lado "lido" para cada porcentagem de leitura.
 * Rodar: node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sementesLidas } from '../js/lugares/abaco-da-matilde.js';

test('nenhuma semente antes de começar a ler', () => {
  assert.equal(sementesLidas(0), 0);
});

test('pelo menos uma semente assim que ela começa', () => {
  assert.equal(sementesLidas(1), 1);
  assert.equal(sementesLidas(4), 1);
});

test('uma semente a cada 10% e no máximo 10', () => {
  assert.equal(sementesLidas(42), 4);
  assert.equal(sementesLidas(100), 10);
});
