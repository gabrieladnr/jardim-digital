/**
 * Testes da paisagem clicável (#219)
 * ----------------------------------
 * Confere, sem abrir o navegador, os pontos de js/dados/paisagem-clicavel.js: cada um tem
 * nome, fica dentro do mapa, e abre uma ficha que existe (a de uma espécie do mesmo bioma,
 * ou uma própria, com fonte e endereço). Os pontos da Mata Atlântica têm desenho.
 *
 * Rode na pasta do repositório:
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paisagemClicavel } from '../js/dados/paisagem-clicavel.js';
import { speciesByBiome } from '../js/dados/especies.js';
import { desenhosDePlantas } from '../js/dados/plantas-pixel.js';

const NOME_CIENTIFICO = /^[A-Z][a-z]+ [a-z-]+$/;

test('cada bioma tem paisagem clicável, dentro do mapa', () => {
  for (const bioma of ['caatinga', 'cerrado', 'mata']) {
    const pontos = paisagemClicavel[bioma];
    assert.ok(pontos.length >= 2, `${bioma}: faltam pontos`);
    for (const p of pontos) {
      assert.ok(p.nome, 'todo ponto tem nome');
      assert.ok(p.x - p.largura / 2 >= 0 && p.x + p.largura / 2 <= 900, `${p.nome}: fora do mapa`);
      assert.ok(p.y - p.altura / 2 >= 0 && p.y + p.altura / 2 <= 650, `${p.nome}: fora do mapa`);
    }
  }
});

test('cada ponto abre uma ficha que existe', () => {
  for (const [bioma, pontos] of Object.entries(paisagemClicavel)) {
    for (const p of pontos) {
      if (p.especie) {
        const achou = speciesByBiome[bioma].some(([, , cientifico]) => cientifico === p.especie);
        assert.ok(achou, `${p.nome}: ${p.especie} não está entre as espécies de ${bioma}`);
        continue;
      }
      assert.ok(p.curiosidade, `${p.nome}: falta a curiosidade`);
      assert.ok(p.fonte, `${p.nome}: falta a fonte`);
      assert.match(p.link, /^https:\/\//, `${p.nome}: a fonte precisa de endereço https`);
      // Só o barro do açude não é espécie; ele troca o rótulo da ficha.
      if (p.cientifico) assert.match(p.cientifico, NOME_CIENTIFICO, p.nome);
      else assert.ok(p.rotulo, `${p.nome}: sem nome científico, precisa de rótulo`);
      if (p.desenho) assert.ok(desenhosDePlantas[p.cientifico], `${p.nome}: falta o desenho`);
    }
  }
});

test('a Mata Atlântica traz desenhos próprios', () => {
  assert.ok(paisagemClicavel.mata.every((p) => p.desenho));
});
