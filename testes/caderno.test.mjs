/**
 * Testes do Caderno de achados (dados)
 * ------------------------------------
 * Toda espécie que o Caderno mostra e que não é planta precisa de uma miniatura de 16 × 16:
 * os bichos do mapa, as abelhas, os cogumelos da toca, o gato, a tapiti, as aves do
 * Galinheiro e a paisagem com nome científico próprio. As aves do Poleiro vêm do HTML e são
 * conferidas no teste do navegador.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { desenhosDoCaderno } from '../js/dados/caderno-pixel.js';
import { speciesByBiome } from '../js/dados/especies.js';
import { notas } from '../js/dados/notas.js';
import { paisagemClicavel } from '../js/dados/paisagem-clicavel.js';
import { desenhosDePlantas } from '../js/dados/plantas-pixel.js';
import { abelhasDoBioma } from '../js/especies/apiario.js';

const AVES_DO_POLEIRO = [
  'Caracara plancus',
  'Heterospizias meridionalis',
  'Harpia harpyja',
  'Glaucidium brasilianum',
  'Athene cunicularia',
  'Pulsatrix koeniswaldiana',
];

test('os desenhos do Caderno têm 16 linhas de 16 letras, todas com cor', () => {
  for (const [nome, { cores, linhas }] of Object.entries(desenhosDoCaderno)) {
    assert.equal(linhas.length, 16, `${nome}: 16 linhas`);
    linhas.forEach((linha, i) => {
      assert.equal(linha.length, 16, `${nome}: a linha ${i + 1} deve ter 16 letras`);
      for (const letra of linha)
        assert.ok(letra === '.' || letra in cores, `${nome}: "${letra}" sem cor`);
    });
  }
});

test('todo bicho, cogumelo e ponto de paisagem do Caderno tem miniatura', () => {
  const precisam = [
    ...AVES_DO_POLEIRO,
    'Leopardus tigrinus',
    'Sylvilagus brasiliensis',
    'Numida meleagris',
    'Gallus gallus domesticus',
    ...Object.entries(notas)
      .filter(([, nota]) => nota.grupo === 'fungo')
      .map(([cientifico]) => cientifico),
  ];
  for (const bioma of ['caatinga', 'cerrado', 'mata']) {
    precisam.push(...speciesByBiome[bioma].filter(([t]) => t === 'animal').map((r) => r[2]));
    precisam.push(...abelhasDoBioma[bioma].map((r) => r[1]));
    precisam.push(...paisagemClicavel[bioma].filter((p) => p.cientifico).map((p) => p.cientifico));
  }
  const faltam = precisam.filter((c) => !desenhosDoCaderno[c] && !desenhosDePlantas[c]);
  const doPomar = new Set(
    Object.values(speciesByBiome)
      .flat()
      .filter(([t]) => t === 'frutifera')
      .map((r) => r[2])
  );
  // Ponto de paisagem que já é árvore do Pomar (o buriti) usa o desenho da árvore.
  assert.deepEqual(
    faltam.filter((c) => !doPomar.has(c)),
    []
  );
});

test('o Galão da Massa tem desenho de galo, diferente do das galinhas', async () => {
  const { desenhoDoGalo, desenhosDoCaderno } = await import('../js/dados/caderno-pixel.js');
  assert.equal(desenhoDoGalo.linhas.length, 16);
  for (const linha of desenhoDoGalo.linhas) {
    assert.equal(linha.length, 16);
    for (const letra of linha.replaceAll('.', '')) assert.ok(desenhoDoGalo.cores[letra]);
  }
  assert.notDeepEqual(desenhoDoGalo, desenhosDoCaderno['Gallus gallus domesticus']);
});
