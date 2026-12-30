/**
 * Testes dos moradores do lago
 * ----------------------------
 * Confere, sem abrir o navegador, os dados de js/dados/lago.js (#47 e #217): cada
 * morador tem ficha completa (nome, nome científico, curiosidade, fonte com endereço),
 * cada bioma tem peixe, cágado de dia e anfíbio de noite, o jacaré é dos três, e cada desenho tem 16 × 16
 * pixels e só usa as cores que declara.
 *
 * Rode na pasta do repositório:
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  nhana,
  nomeDoMorador,
  irere,
  jacare,
  ondinha,
  porBioma,
  moradoresDoLago,
  desenhosDoLago,
} from '../js/dados/lago.js';

const BIOMAS = ['caatinga', 'cerrado', 'mata'];

/** Um desenho de 16 × 16 que só usa letras com cor declarada (o ponto é transparente). */
function confereDesenho(desenho, quem) {
  assert.equal(desenho.linhas.length, 16, `${quem}: o desenho precisa de 16 linhas`);
  for (const linha of desenho.linhas) {
    assert.equal(linha.length, 16, `${quem}: cada linha tem 16 letras ("${linha}")`);
    for (const letra of linha)
      if (letra !== '.') assert.ok(desenho.cores[letra], `${quem}: a letra "${letra}" não tem cor`);
  }
}

test('a Nhanã é uma jaçanã, com apelido, e fica dentro do mapa', () => {
  assert.equal(nhana.cientifico, 'Jacana jacana');
  assert.equal(nhana.apelido, 'Nhanã');
  for (const m of [nhana, irere, jacare, ondinha]) {
    assert.ok(m.x > 0 && m.x < 900 && m.y > 0 && m.y < 650, 'fora do mapa (900 × 650)');
  }
});

test('cada bioma tem peixe, cágado de dia e anfíbio de noite, com ficha completa', () => {
  for (const bioma of BIOMAS) {
    const { peixe, dia, noite } = porBioma[bioma];
    assert.ok(peixe && dia && noite, `${bioma}: falta um morador`);
    for (const m of moradoresDoLago(bioma)) {
      assert.ok(
        m.nome && m.cientifico && m.curiosidade && m.fonte,
        `${bioma}: ficha incompleta (${m.nome})`
      );
      assert.match(m.link, /^https:\/\//, `${m.nome}: a fonte precisa de endereço https`);
      assert.match(
        m.cientifico,
        /^[A-Z][a-z]+ [a-z]+$/,
        `${m.nome}: nome científico com gênero e espécie`
      );
    }
    assert.match(dia.nome, /^Cágado/, `${bioma}: de dia, quem fica na margem é um cágado`);
    assert.ok(moradoresDoLago(bioma).includes(jacare), `${bioma}: falta o jacaré`);
    // O cágado e o anfíbio ficam na margem: têm posição própria.
    for (const m of [dia, noite]) assert.ok(m.x && m.y, `${m.nome}: falta a posição na margem`);
  }
});

test('os desenhos do lago têm 16 × 16 e cores declaradas', () => {
  confereDesenho(ondinha.desenho, 'ondinha');
  for (const [cientifico, desenho] of Object.entries(desenhosDoLago))
    confereDesenho(desenho, cientifico);
  // Um desenho por morador: 3 que moram nos três biomas + 3 por bioma.
  assert.equal(Object.keys(desenhosDoLago).length, 3 + 3 * BIOMAS.length);
});

test('todos os bichos do lago têm nome próprio, para a lista de Moradores', () => {
  const todos = [
    irere,
    jacare,
    ...Object.values(porBioma).flatMap((b) => [b.peixe, b.dia, b.noite]),
  ];
  for (const m of todos) {
    assert.ok(m.apelido, `${m.nome} sem nome próprio`);
    assert.match(nomeDoMorador(m), /^.+, (o|a) .+$/);
  }
  assert.equal(nomeDoMorador(porBioma.caatinga.peixe), 'Gonzagão, o curimatã');
});
