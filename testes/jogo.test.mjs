/**
 * Testes do Banho de Mangueira (dados)
 * ------------------------------------
 * O jogo usa as mesmas espécies do mapa (#74): os nomes e os nomes científicos de cada
 * paisagem vêm de js/dados/especies.js, e não de uma lista repetida.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { landscapes } from '../js/jogo/paisagens.js';
import { speciesByBiome } from '../js/dados/especies.js';

test('cada paisagem do jogo usa espécies do mapa do mesmo bioma', () => {
  for (const [bioma, paisagem] of Object.entries(landscapes)) {
    const doMapa = new Map(speciesByBiome[bioma].map(([, nome, cientifico]) => [cientifico, nome]));
    for (const [id, cientifico] of Object.entries(paisagem.especies)) {
      if (id === 'matilde') continue;
      assert.ok(doMapa.has(cientifico), `${bioma}: ${id} (${cientifico}) não está no mapa`);
    }
    assert.equal(doMapa.get(paisagem.especies.tree), paisagem.tree);
    assert.equal(doMapa.get(paisagem.especies.desert), paisagem.cactus);
    assert.equal(doMapa.get(paisagem.especies.orquidea), paisagem.orquidea);
    assert.equal(doMapa.get(paisagem.especies.semente), paisagem.semente);
    assert.equal(doMapa.get(paisagem.especies.florifera), paisagem.florifera);
    paisagem.bichos.forEach((bicho, i) =>
      assert.equal(doMapa.get(paisagem.especies['bicho' + i]), bicho.nome)
    );
  }
});
