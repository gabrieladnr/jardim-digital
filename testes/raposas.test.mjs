/**
 * Testes da Cruzeiro-do-Sul, a raposa da noite
 * --------------------------------------------
 * Confere, sem abrir o navegador, os dados de js/dados/raposas.js: há uma raposa em cada
 * bioma, todas com o mesmo nome próprio, ficha completa (nome, nome científico,
 * curiosidade, fonte com endereço), espécies diferentes e desenho de 16 × 16 pixels que
 * só usa as cores que declara.
 *
 * Rode na pasta do repositório:
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raposas, desenhosDasRaposas } from '../js/dados/raposas.js';

const BIOMAS = ['caatinga', 'cerrado', 'mata'];

test('cada bioma tem a sua Cruzeiro-do-Sul, de uma espécie diferente', () => {
  const especies = new Set();
  for (const bioma of BIOMAS) {
    const r = raposas[bioma];
    assert.ok(r, `falta a raposa de ${bioma}`);
    assert.equal(r.apelido, 'Cruzeiro-do-Sul');
    for (const campo of ['nome', 'cientifico', 'curiosidade', 'fonte']) {
      assert.ok(r[campo], `${bioma}: falta ${campo}`);
    }
    assert.match(r.link, /^https:\/\//, `${bioma}: a fonte precisa de endereço`);
    especies.add(r.cientifico);
  }
  assert.equal(especies.size, 3);
});

test('os desenhos das raposas têm 16 × 16 e só usam cores declaradas', () => {
  for (const bioma of BIOMAS) {
    const { desenho } = raposas[bioma];
    assert.equal(desenho.linhas.length, 16, `${bioma}: 16 linhas`);
    for (const linha of desenho.linhas) {
      assert.equal(linha.length, 16, `${bioma}: linha com 16 letras ("${linha}")`);
      for (const letra of linha.replaceAll('.', '')) {
        assert.ok(desenho.cores[letra], `${bioma}: a letra ${letra} não tem cor`);
      }
    }
    assert.equal(desenhosDasRaposas[raposas[bioma].cientifico], desenho);
  }
});
