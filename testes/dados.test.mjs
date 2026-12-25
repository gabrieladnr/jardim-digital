/**
 * Testes dos dados de espécies e desenhos
 * ---------------------------------------
 * Confere, sem abrir o navegador, os dados que o site mostra nas fichas e no mapa:
 * cada espécie tem nome científico, fonte com endereço e o tipo certo; cada desenho
 * em pixel art tem 16 × 16 pixels e só usa as cores que declara; e nenhuma planta
 * clicável do mapa fica em cima de outra.
 *
 * Usa o executor de testes que já vem com o Node (node:test), sem instalar nada.
 * Rode na pasta do repositório:
 *     node --test "testes/*.test.mjs"
 * Um erro aqui aparece antes de alguém abrir o site e encontrar uma ficha quebrada.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  speciesByBiome,
  conservacao,
  listasOficiais,
  wikipedia,
  especiesDoOrquidario,
  orquidario,
  galinhasDoGalinheiro,
  borboletasDaEstufa,
} from '../js/dados/especies.js';
import { desenhosDePlantas, desenhosDeBorboletas } from '../js/dados/plantas-pixel.js';
import { formasDasFrutas, miniaturasDaHorta } from '../js/dados/pomar-e-horta.js';
import { miniaturasDasErvas, ervasCultivadas } from '../js/dados/canteiro-de-ervas.js';
import { posicoesNoMapa, tiposForaDoMapa } from '../js/dados/posicoes-do-mapa.js';

const BIOMAS = ['caatinga', 'cerrado', 'mata'];
const TIPOS = [
  'animal',
  'orquidea',
  'cacto',
  'florifera',
  'frutifera',
  'semente',
  'lagoa',
  'suculenta',
  'hortalica',
  'erva',
  'arbusto',
  'flor',
];
// Gênero com maiúscula e epíteto em minúsculas; aceita subespécie, hífen (ex.: Paubrasilia echinata)
// e o "×" dos híbridos (ex.: Mentha × piperita).
const NOME_CIENTIFICO = /^[A-Z][a-z]+ (× )?[a-z-]+( [a-z-]+)?$/;
const COR = /^#[0-9a-f]{6}$/i;
// Distância mínima entre duas plantas clicáveis, em unidades do mapa (viewBox de 900 × 650).
// Abaixo disso, as áreas de toque de 24 px se sobrepõem em telas pequenas.
const DISTANCIA_MINIMA = 30;
// As fileiras deitadas do Canteiro de Ervas ficam coladas umas nas outras (23 unidades),
// como as leiras de um canteiro: cada uma é larga (64 unidades) e não cobre a vizinha.
const DISTANCIA_ENTRE_ERVAS = 22;

/** Confere um registro no formato [tipo, nome, científico, curiosidade, fonte, link, pista ou cor]. */
function conferirRegistro(registro, onde) {
  assert.equal(registro.length, 7, `${onde}: o registro deve ter 7 campos`);
  const [tipo, nome, cientifico, curiosidade, fonte, link, extra] = registro;
  assert.ok(TIPOS.includes(tipo), `${onde}: tipo desconhecido "${tipo}"`);
  assert.ok(nome.trim(), `${onde}: falta o nome popular`);
  assert.match(cientifico, NOME_CIENTIFICO, `${onde}: nome científico estranho "${cientifico}"`);
  assert.ok(curiosidade.length >= 20, `${onde} (${cientifico}): curiosidade curta demais`);
  assert.ok(fonte.trim(), `${onde} (${cientifico}): falta a fonte`);
  assert.match(
    link,
    /^https:\/\//,
    `${onde} (${cientifico}): o link da fonte deve começar com https://`
  );
  if (tipo === 'animal') {
    assert.ok(extra.trim(), `${onde} (${cientifico}): falta a pista do animal`);
  } else {
    assert.match(extra, COR, `${onde} (${cientifico}): a cor deve ser #rrggbb`);
  }
}

/** Confere um desenho de 16 × 16 pixels: linhas do tamanho certo e só letras com cor. */
function conferirDesenho(desenho, nome) {
  assert.ok(desenho.cores && desenho.linhas, `${nome}: o desenho precisa de "cores" e "linhas"`);
  for (const [letra, cor] of Object.entries(desenho.cores)) {
    assert.equal(letra.length, 1, `${nome}: cada cor usa uma letra só ("${letra}")`);
    assert.notEqual(letra, '.', `${nome}: o ponto é reservado para o transparente`);
    assert.match(cor, COR, `${nome}: cor estranha "${cor}" na letra "${letra}"`);
  }
  assert.equal(desenho.linhas.length, 16, `${nome}: o desenho deve ter 16 linhas`);
  desenho.linhas.forEach((linha, i) => {
    assert.equal(linha.length, 16, `${nome}: a linha ${i + 1} deve ter 16 letras`);
    for (const letra of linha) {
      assert.ok(
        letra === '.' || letra in desenho.cores,
        `${nome}: a letra "${letra}" da linha ${i + 1} não tem cor`
      );
    }
  });
}

test('cada bioma tem espécies com todos os campos', () => {
  for (const bioma of BIOMAS) {
    assert.ok(speciesByBiome[bioma]?.length, `falta a lista do bioma ${bioma}`);
    speciesByBiome[bioma].forEach((registro, i) => conferirRegistro(registro, `${bioma}[${i}]`));
  }
});

test('nenhuma espécie aparece duas vezes no mesmo bioma com o mesmo tipo', () => {
  // A mesma espécie pode morar em dois lugares com tipos diferentes: o baru e o jatobá
  // são sementes no Banco de Sementes e árvores no Pomar.
  for (const bioma of BIOMAS) {
    const nomes = speciesByBiome[bioma].map(([tipo, , cientifico]) => `${tipo} ${cientifico}`);
    const repetidos = nomes.filter((nome, i) => nomes.indexOf(nome) !== i);
    assert.deepEqual(repetidos, [], `${bioma}: espécies repetidas`);
  }
});

test('os três biomas têm os tipos na mesma ordem (as posições do mapa valem pela ordem)', () => {
  // Arbustos e flores moram na grama, em posições que servem às duas coisas: por isso
  // podem trocar de lugar entre si (a Mata Atlântica tem mais flores do que arbustos).
  const lugar = (tipo) => (tipo === 'arbusto' || tipo === 'flor' ? 'grama' : tipo);
  const ordem = (bioma) => speciesByBiome[bioma].map(([tipo]) => lugar(tipo));
  assert.deepEqual(ordem('cerrado'), ordem('caatinga'));
  assert.deepEqual(ordem('mata'), ordem('caatinga'));
});

test('toda espécie tem uma posição no mapa, dentro dos limites', () => {
  for (const bioma of BIOMAS) {
    assert.ok(
      posicoesNoMapa.length >= speciesByBiome[bioma].length,
      `${bioma}: há ${speciesByBiome[bioma].length} espécies e só ${posicoesNoMapa.length} posições`
    );
  }
  posicoesNoMapa.forEach(([x, y], i) => {
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, `a posição ${i} sai do mapa: ${x}, ${y}`);
  });
});

test('nenhuma planta clicável do mapa fica em cima de outra', () => {
  for (const bioma of BIOMAS) {
    const visiveis = speciesByBiome[bioma]
      .map(([tipo, , cientifico], i) => ({ tipo, cientifico, i }))
      .filter(({ tipo }) => !tiposForaDoMapa.includes(tipo));
    for (const a of visiveis) {
      for (const b of visiveis) {
        if (a.i >= b.i) continue;
        const [xa, ya] = posicoesNoMapa[a.i];
        const [xb, yb] = posicoesNoMapa[b.i];
        const distancia = Math.hypot((xa - xb) * 9, (ya - yb) * 6.5);
        const minimo =
          a.tipo === 'erva' && b.tipo === 'erva' ? DISTANCIA_ENTRE_ERVAS : DISTANCIA_MINIMA;
        assert.ok(
          distancia >= minimo,
          `${bioma}: ${a.cientifico} e ${b.cientifico} estão a ${distancia.toFixed(1)} unidades (mínimo ${minimo})`
        );
      }
    }
  }
});

test('toda planta (do mapa e do Orquidário) tem um desenho em pixel art', () => {
  // Frutíferas, hortaliças e ervas têm desenhos próprios (árvore do Pomar, fileira da Horta e
  // fileira do Canteiro de Ervas), conferidos nos testes seguintes.
  const plantas = [
    ...BIOMAS.flatMap((bioma) => speciesByBiome[bioma]),
    ...especiesDoOrquidario,
  ].filter(([tipo]) => !['animal', 'frutifera', 'hortalica', 'erva'].includes(tipo));
  const semDesenho = plantas
    .map(([, , cientifico]) => cientifico)
    .filter((nome) => !desenhosDePlantas[nome]);
  assert.deepEqual(semDesenho, [], 'plantas sem desenho em js/dados/plantas-pixel.js');
});

test('o Pomar e a Horta têm 7 frutíferas e 6 hortaliças por bioma, com desenho', () => {
  const FORMAS = ['redonda', 'cacho', 'tronco', 'vagem', 'pendente'];
  for (const [nome, forma] of Object.entries(formasDasFrutas))
    assert.ok(FORMAS.includes(forma), `${nome}: forma de fruta desconhecida "${forma}"`);
  for (const bioma of BIOMAS) {
    const doTipo = (tipo) => speciesByBiome[bioma].filter(([t]) => t === tipo);
    assert.equal(doTipo('frutifera').length, 7, `${bioma}: o Pomar tem 7 frutíferas`);
    assert.equal(doTipo('hortalica').length, 6, `${bioma}: a Horta tem 6 hortaliças`);
    for (const [, , cientifico] of doTipo('hortalica')) {
      const mini = miniaturasDaHorta[cientifico];
      assert.ok(mini, `${cientifico}: falta a miniatura em js/dados/pomar-e-horta.js`);
      assert.equal(mini.linhas.length, 12, `${cientifico}: a miniatura tem 12 linhas`);
      mini.linhas.forEach((linha, i) => {
        assert.equal(linha.length, 8, `${cientifico}: a linha ${i + 1} deve ter 8 letras`);
        for (const letra of linha)
          assert.ok(letra === '.' || letra in mini.cores, `${cientifico}: "${letra}" sem cor`);
      });
      for (const cor of Object.values(mini.cores)) assert.match(cor, COR);
    }
  }
});

test('o Canteiro de Ervas tem 6 ervas cultivadas e 2 nativas por bioma, com desenho', () => {
  for (const bioma of BIOMAS) {
    const ervas = speciesByBiome[bioma].filter(([t]) => t === 'erva');
    assert.equal(ervas.length, 8, `${bioma}: o Canteiro de Ervas tem 8 ervas`);
    const cultivadas = ervas.filter(([, , cientifico]) => cientifico in ervasCultivadas);
    assert.equal(cultivadas.length, 6, `${bioma}: 6 ervas cultivadas (as mesmas nos três biomas)`);
    for (const [, , cientifico] of ervas) {
      const mini = miniaturasDasErvas[cientifico];
      assert.ok(mini, `${cientifico}: falta a miniatura em js/dados/canteiro-de-ervas.js`);
      assert.equal(mini.linhas.length, 12, `${cientifico}: a miniatura tem 12 linhas`);
      mini.linhas.forEach((linha, i) => {
        assert.equal(linha.length, 8, `${cientifico}: a linha ${i + 1} deve ter 8 letras`);
        for (const letra of linha)
          assert.ok(letra === '.' || letra in mini.cores, `${cientifico}: "${letra}" sem cor`);
      });
      for (const cor of Object.values(mini.cores)) assert.match(cor, COR);
    }
  }
});

test('todos os desenhos de plantas e borboletas têm 16 × 16 pixels e cores válidas', () => {
  for (const [nome, desenho] of Object.entries(desenhosDePlantas)) conferirDesenho(desenho, nome);
  for (const [nome, desenho] of Object.entries(desenhosDeBorboletas))
    conferirDesenho(desenho, nome);
});

test('o Orquidário tem 13 orquídeas diferentes, todas com ficha', () => {
  assert.equal(orquidario.length, 13);
  especiesDoOrquidario.forEach((registro, i) =>
    conferirRegistro(registro, `especiesDoOrquidario[${i}]`)
  );
  const nomes = orquidario.map(([, cientifico]) => cientifico);
  assert.equal(new Set(nomes).size, nomes.length, 'orquídeas repetidas no Orquidário');
  for (const [bioma, cientifico] of orquidario) {
    const doMapa = speciesByBiome[bioma]?.some(
      ([tipo, , nome]) => tipo === 'orquidea' && nome === cientifico
    );
    const extra = especiesDoOrquidario.some(([, , nome]) => nome === cientifico);
    assert.ok(doMapa || extra, `${cientifico} (${bioma}) está no Orquidário mas não tem ficha`);
  }
});

test('a Estufa tem duas borboletas por bioma, todas com desenho', () => {
  for (const bioma of BIOMAS) {
    assert.equal(borboletasDaEstufa[bioma]?.length, 2, `${bioma}: deve ter 2 borboletas`);
    for (const [tipo, nome, cientifico, curiosidade, fonte, link, cor] of borboletasDaEstufa[
      bioma
    ]) {
      assert.equal(tipo, 'borboleta');
      assert.ok(
        nome.trim() && curiosidade.length >= 20 && fonte.trim(),
        `${cientifico}: faltam dados`
      );
      assert.match(cientifico, NOME_CIENTIFICO);
      assert.match(link, /^https:\/\//);
      assert.match(cor, COR);
      assert.ok(desenhosDeBorboletas[cientifico], `${cientifico}: falta o desenho da borboleta`);
    }
  }
});

test('as galinhas do Galinheiro têm apelido, curiosidade e fonte', () => {
  // 3 galinhas-d'angola, 3 galinhas comuns (Mary, Jane e Pipeta) e o Galão da Massa.
  assert.equal(galinhasDoGalinheiro.length, 7);
  for (const galinha of galinhasDoGalinheiro) {
    assert.ok(
      galinha.apelido && galinha.fact && galinha.source,
      `galinha sem dados: ${galinha.apelido}`
    );
    assert.match(galinha.url, /^https:\/\//);
    // Quem não é galinha-d'angola diz o próprio nome, nome científico e rótulo da ficha.
    if (galinha.nome)
      assert.ok(galinha.cientifico && galinha.rotulo && galinha.descricao, galinha.apelido);
  }
});

test('a situação de ameaça usa as categorias e as listas oficiais', () => {
  for (const [nome, [categoria, lista]] of Object.entries(conservacao)) {
    assert.ok(['VU', 'EN', 'CR'].includes(categoria), `${nome}: categoria "${categoria}"`);
    assert.ok(lista in listasOficiais, `${nome}: lista "${lista}" desconhecida`);
    assert.match(nome, NOME_CIENTIFICO, `${nome}: nome científico estranho`);
  }
});

test('os links da Wikipédia apontam para verbetes', () => {
  for (const [nome, link] of Object.entries(wikipedia)) {
    assert.match(link, /^https:\/\/[a-z]{2}\.wikipedia\.org\/wiki\//, `${nome}: link estranho`);
  }
});

test('nenhum desenho de planta aparece duas vezes em js/dados/plantas-pixel.js', async () => {
  // Num objeto do JavaScript, a chave repetida apaga a primeira sem avisar: o teste lê o texto.
  const { readFile } = await import('node:fs/promises');
  const texto = await readFile(new URL('../js/dados/plantas-pixel.js', import.meta.url), 'utf8');
  const chaves = [...texto.matchAll(/^ {2}'([^']+)': \{/gm)].map(([, chave]) => chave);
  const repetidas = chaves.filter((chave, i) => chaves.indexOf(chave) !== i);
  assert.deepEqual(repetidas, [], 'desenhos repetidos (o segundo apaga o primeiro)');
});

test('as plantas da grama não repetem espécies que já estão no mapa do mesmo bioma', async () => {
  // Arbustos e flores enchem os espaços vazios: não devem repetir uma planta da paisagem
  // clicável nem uma espécie que já mora em outro lugar do mapa (Jardim Seco, Pomar…).
  const { paisagemClicavel } = await import('../js/dados/paisagem-clicavel.js');
  for (const bioma of BIOMAS) {
    const daPaisagem = (paisagemClicavel[bioma] || [])
      .map((p) => p.cientifico || p.especie)
      .filter(Boolean);
    const grama = speciesByBiome[bioma].filter(([tipo]) => tipo === 'arbusto' || tipo === 'flor');
    const outros = speciesByBiome[bioma]
      .filter(([tipo]) => tipo !== 'arbusto' && tipo !== 'flor' && !tiposForaDoMapa.includes(tipo))
      .map(([, , cientifico]) => cientifico);
    const repetidas = grama
      .map(([, , cientifico]) => cientifico)
      .filter((cientifico) => daPaisagem.includes(cientifico) || outros.includes(cientifico));
    assert.deepEqual(repetidas, [], `${bioma}: plantas da grama que já estão no mapa`);
  }
});
