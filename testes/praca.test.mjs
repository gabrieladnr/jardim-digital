/**
 * Testes dos passarinhos da praça (dados)
 * ---------------------------------------
 * Confere os passarinhos do chafariz (js/dados/praca.js): três por bioma, cada um com apelido,
 * ficha completa (nome científico, curiosidade e fonte com endereço), um desenho de 16 × 16 que
 * só usa as cores que declara e um lugar dentro da cena, que mede 240 × 120.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { passarinhosDaPraca, desenhosDaPraca } from '../js/dados/praca.js';

test('cada bioma tem três passarinhos diferentes, com ficha completa', () => {
  for (const bioma of ['caatinga', 'cerrado', 'mata']) {
    const lista = passarinhosDaPraca[bioma];
    assert.equal(lista.length, 3, `${bioma}: três passarinhos`);
    assert.equal(new Set(lista.map((p) => p.cientifico)).size, 3, `${bioma}: sem repetir`);
    for (const p of lista) {
      for (const campo of ['nome', 'apelido', 'cientifico', 'curiosidade', 'fonte'])
        assert.ok(p[campo], `${p.nome}: falta ${campo}`);
      assert.match(p.link, /^https:\/\//, `${p.nome}: a fonte precisa de endereço`);
      assert.ok(
        p.x >= 0 && p.x + 16 <= 240 && p.y >= 0 && p.y + 16 <= 120,
        `${p.nome}: fora da cena`
      );
    }
  }
});

test('os desenhos dos passarinhos têm 16 × 16 e só usam cores declaradas', () => {
  assert.equal(Object.keys(desenhosDaPraca).length, 9);
  for (const [nome, { cores, linhas }] of Object.entries(desenhosDaPraca)) {
    assert.equal(linhas.length, 16, `${nome}: 16 linhas`);
    for (const linha of linhas) {
      assert.equal(linha.length, 16, `${nome}: linhas de 16 letras`);
      for (const letra of linha)
        assert.ok(letra === '.' || letra in cores, `${nome}: "${letra}" sem cor`);
    }
  }
});
