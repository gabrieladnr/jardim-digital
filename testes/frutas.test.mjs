/**
 * Testes das miniaturas das frutas do Pomar
 * -----------------------------------------
 * Confere, sem abrir o navegador, que cada frutífera de js/dados/especies.js tem a sua
 * fruta em js/dados/pomar-e-horta.js (#306): um desenho de 16 × 16, que só usa as cores
 * que declara, e diferente das outras frutas.
 *
 * Rode na pasta do repositório:
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speciesByBiome } from '../js/dados/especies.js';
import { frutasPixel } from '../js/dados/pomar-e-horta.js';

const frutiferas = Object.values(speciesByBiome)
  .flat()
  .filter((r) => r[0] === 'frutifera')
  .map((r) => r[2]);

test('cada frutífera tem a sua fruta em 16 × 16, com cores declaradas', () => {
  for (const cientifico of frutiferas) {
    const desenho = frutasPixel[cientifico];
    assert.ok(desenho, `${cientifico}: falta a fruta em frutasPixel`);
    assert.equal(desenho.linhas.length, 16, `${cientifico}: 16 linhas`);
    for (const linha of desenho.linhas) {
      assert.equal(linha.length, 16, `${cientifico}: linha com 16 letras ("${linha}")`);
      for (const letra of linha.replaceAll('.', '')) {
        assert.ok(desenho.cores[letra], `${cientifico}: a letra ${letra} não tem cor`);
      }
    }
  }
});

test('não há duas frutas com o mesmo desenho', () => {
  const vistos = new Map();
  for (const cientifico of frutiferas) {
    const chave = JSON.stringify(frutasPixel[cientifico]);
    assert.ok(!vistos.has(chave), `${cientifico} repete o desenho de ${vistos.get(chave)}`);
    vistos.set(chave, cientifico);
  }
});
