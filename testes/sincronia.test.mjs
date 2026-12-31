/**
 * Testes da ligação do Meu Quintal com a planilha
 * -----------------------------------------------
 * As contas da sincronia (js/meu-quintal/sincronia.js) e o código da planilha
 * (assets/modelos/meu-quintal-planilha.gs), conversando de verdade um com o outro.
 *     node --test "testes/*.test.mjs"
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aba, ligarPlanilha, CHECKBOX } from './google-de-mentira.mjs';
import * as s from '../js/meu-quintal/sincronia.js';

const HOJE = '2027-01-20';
const LISTA = ['Feito', 'Pousio'];

/** Uma planilha como o modelo: Comece aqui com 3 vagas, janeiro e fevereiro de 2027, Sessões e Projetos. */
function modelo(nomes = ['Ler'], regra = LISTA, sessoes = 'Sessões') {
  const comece = aba('Comece aqui', [
    ['Meu Quintal'],
    ['Nº', 'Nome', 'Tipo', 'Vezes por semana'],
    ...[0, 1, 2].map((i) => [i + 1, nomes[i] || '', nomes[i] ? 'Hábito' : '', nomes[i] ? 3 : '']),
    ['Como usar'],
  ]);
  const vaga = (i) => () => comece.linhas[2 + i][1];
  const mes = (nome, m) =>
    aba(
      nome,
      [
        [`${nome} 2027`],
        ['Data', 'Dia', vaga(0), vaga(1), vaga(2), 'Observação', '', 'Nome'],
        ...Array.from({ length: 28 }, (_, d) => [new Date(2027, m, d + 1), 'dia', '', '', '', '']),
      ],
      regra
    );
  const abas = [
    comece,
    mes('Janeiro', 0),
    mes('Fevereiro', 1),
    aba(sessoes, [['Sessões'], ['Dia', 'Minutos', 'Pausa', 'Tipo', 'Nome', 'Código']]),
    aba('Projetos', [
      ['Projetos longos'],
      ['Projeto', 'Começo', 'Fim', 'Horas planejadas', 'Horas feitas'],
      ['Um ano de inglês', '', new Date(2027, 11, 10), 150, 2.5],
      ['', '', '', '', ''],
      ['Sem horas', '', '', '', ''],
    ]),
  ];
  return {
    abas,
    comece: comece.linhas,
    janeiro: abas[1].linhas,
    estudo: abas[3].linhas,
    pedir: ligarPlanilha(abas),
  };
}

const canteiro = (id, nome, regas = [], pousios = []) => ({
  id,
  nome,
  tipo: 'habito',
  vezes: 3,
  arquivado: false,
  regas,
  pousios,
});

/** Uma sincronia inteira, como o planilha.js faz. `noMeio` acontece entre ler e gravar. */
function sincronizar(quintal, base, pedir, noMeio = () => {}) {
  const antes = pedir({ acao: 'ler' });
  assert.equal(antes.ok, true, antes.erro);
  const plano = s.planejar(quintal, base, antes, HOJE);
  noMeio();
  const depois = pedir({ acao: 'gravar', novos: plano.novos, mudancas: plano.mudancas });
  assert.equal(depois.ok, true, depois.erro);
  s.aplicar(quintal, plano.locais);
  return { plano, depois, base: s.novaBase(quintal, plano, antes, depois) };
}

test('na primeira vez, as marcas dos dois lados se somam', () => {
  const { janeiro, pedir } = modelo();
  janeiro[2][2] = 'Feito'; // dia 1, na planilha
  const q = { canteiros: [canteiro('a', 'ler ', ['2027-01-02'], ['2027-01-03'])] };
  const { base } = sincronizar(q, {}, pedir);
  assert.deepEqual([janeiro[3][2], janeiro[4][2]], ['Feito', 'Pousio']);
  assert.deepEqual(q.canteiros[0].regas.sort(), ['2027-01-01', '2027-01-02']);
  assert.deepEqual(base.a, {
    '2027-01-01': 'rega',
    '2027-01-02': 'rega',
    '2027-01-03': 'pousio',
  });
});

test('depois, vale quem mudou: tirar uma marca de um lado tira do outro', () => {
  const { janeiro, pedir } = modelo();
  const q = { canteiros: [canteiro('a', 'Ler', ['2027-01-01', '2027-01-02'])] };
  let { base } = sincronizar(q, {}, pedir);
  q.canteiros[0].regas = ['2027-01-02']; // tirou o dia 1 no site
  janeiro[3][2] = 'Pousio'; // trocou o dia 2 na planilha
  ({ base } = sincronizar(q, base, pedir));
  assert.equal(janeiro[2][2], '');
  assert.deepEqual([q.canteiros[0].regas, q.canteiros[0].pousios], [[], ['2027-01-02']]);
  const { plano } = sincronizar(q, base, pedir);
  assert.deepEqual([plano.mudancas, plano.locais], [[], []], 'sem mudança, nada a fazer');
});

test('uma marca feita na planilha enquanto o site gravava não se perde', () => {
  const { janeiro, pedir } = modelo();
  const q = { canteiros: [canteiro('a', 'Ler', ['2027-01-01'])] };
  const { base } = sincronizar(q, {}, pedir, () => (janeiro[5][2] = 'Feito'));
  sincronizar(q, base, pedir);
  assert.deepEqual(q.canteiros[0].regas.sort(), ['2027-01-01', '2027-01-04']);
  assert.equal(janeiro[5][2], 'Feito');
});

test('dias que ainda não chegaram e meses sem aba ficam como estão', () => {
  const { abas, janeiro, pedir } = modelo();
  janeiro[26][2] = 'Feito'; // dia 25, que ainda não chegou
  abas[2].linhas[2][2] = 'Feito';
  const q = { canteiros: [canteiro('a', 'Ler', ['2026-12-30'])] };
  const { plano, base } = sincronizar(q, {}, pedir);
  assert.deepEqual([plano.mudancas, plano.locais, plano.fora, base.a], [[], [], 1, {}]);
  assert.equal(janeiro[26][2], 'Feito');
});

test('um canteiro novo ganha uma vaga; sem vaga, espera sem perder nada', () => {
  const { abas, janeiro, pedir } = modelo(['Ler', 'Inglês']);
  const q = {
    canteiros: [
      canteiro('a', 'Ler'),
      { ...canteiro('b', '=1+1', ['2027-01-05']), tipo: 'estudo' },
      canteiro('c', 'Sem vaga', ['2027-01-05']),
    ],
  };
  const { plano, base, depois } = sincronizar(q, {}, pedir);
  assert.deepEqual(abas[0].linhas[4].slice(1), ['=1+1', 'Projeto', 3]);
  assert.equal(janeiro[6][4], 'Feito');
  assert.deepEqual(plano.soNaPlanilha, [{ nome: 'Inglês', tipo: 'Hábito', vezes: 3, n: 2 }]);
  assert.deepEqual([base.b, base.c, depois.vagas], [{ '2027-01-05': 'rega' }, {}, 0]);
  sincronizar(q, base, pedir);
  assert.deepEqual(q.canteiros[2].regas, ['2027-01-05']);
});

test('numa caixa de seleção, a rega marca a caixa e o pousio fica só no site', () => {
  const { janeiro, pedir } = modelo(['Ler'], CHECKBOX);
  janeiro[2][2] = true;
  janeiro[3][2] = false;
  const q = { canteiros: [canteiro('a', 'Ler', ['2027-01-03'], ['2027-01-02'])] };
  let { base } = sincronizar(q, {}, pedir);
  ({ base } = sincronizar(q, base, pedir));
  assert.deepEqual([janeiro[2][2], janeiro[3][2], janeiro[4][2]], [true, false, true]);
  assert.deepEqual(q.canteiros[0].pousios, ['2027-01-02']);
  assert.deepEqual(q.canteiros[0].regas.sort(), ['2027-01-01', '2027-01-03']);
});

test('os nomes e os projetos da planilha viram canteiros e metas, uma vez só', () => {
  const { pedir } = modelo(['Ler', 'Inglês']);
  const lida = pedir({ acao: 'ler' });
  assert.equal(lida.versao, 2);
  assert.deepEqual(
    lida.projetos.map((p) => [p.n, p.nome, p.fim, p.horas, p.feitas]),
    [
      [3, 'Um ano de inglês', '2027-12-10', 150, 2.5],
      [5, 'Sem horas', '', 0, 0],
    ]
  );
  const vazio = { canteiros: [], metas: [] };
  const { canteiros, metas } = s.oQueTrazer(vazio, lida);
  assert.deepEqual(
    [canteiros, metas].map((l) => l.map((x) => x.nome)),
    [['Ler', 'Inglês'], ['Um ano de inglês']]
  );
  // O que a pessoa tirou não volta, e uma coluna solta (sem linha na Comece aqui) não vem sozinha.
  const tirado = { canteiros: [{ ...canteiro('a', 'ler'), arquivado: true }], metas: [] };
  const solta = { ...lida, nomes: [...lida.nomes, { nome: 'Humor', n: 0 }] };
  const depois = s.oQueTrazer(tirado, solta, { m1: { n: 3, nome: 'Um ano de inglês' } });
  assert.deepEqual([depois.canteiros.map((x) => x.nome), depois.metas], [['Inglês'], []]);
});

test('trocar um nome de um lado troca do outro, e as marcas continuam', () => {
  const { comece, janeiro, pedir } = modelo(['Ler', 'Inglês']);
  const q = { canteiros: [canteiro('a', 'Ler', ['2027-01-02']), canteiro('b', 'Inglês')] };
  const { base, depois } = sincronizar(q, {}, pedir);
  const linhas = s.linhasDe(q.canteiros, {}, depois.nomes);
  assert.deepEqual(linhas, { a: { n: 1, nome: 'Ler' }, b: { n: 2, nome: 'Inglês' } });
  // Na planilha: "Ler" virou "Ler à noite". No site: "Inglês" virou "Espanhol".
  comece[2][1] = 'Ler à noite';
  q.canteiros[1].nome = 'Espanhol';
  const lida = pedir({ acao: 'ler' });
  const { noSite, naPlanilha } = s.renomear(q.canteiros, linhas, lida.nomes);
  assert.deepEqual(noSite, [{ id: 'a', nome: 'Ler à noite' }]);
  assert.deepEqual(naPlanilha, [{ n: 2, de: 'Inglês', para: 'Espanhol' }]);
  q.canteiros[0].nome = 'Ler à noite';
  const combinada = s.comNomesNovos(lida, naPlanilha);
  assert.deepEqual(s.oQueTrazer({ ...q, metas: [] }, combinada).canteiros, []);
  const plano = s.planejar(q, base, combinada, HOJE);
  assert.deepEqual([plano.novos, plano.mudancas, plano.locais], [[], [], []]);
  pedir({ acao: 'gravar', renomes: naPlanilha });
  assert.deepEqual(
    [comece[2][1], comece[3][1], janeiro[3][2]],
    ['Ler à noite', 'Espanhol', 'Feito']
  );
});

test('trocar as linhas de lugar na planilha não troca os nomes no site', () => {
  const linhas = { a: { n: 1, nome: 'Ler' }, b: { n: 2, nome: 'Inglês' } };
  const lidos = [
    { n: 1, nome: 'Inglês' },
    { n: 2, nome: 'Ler' },
  ];
  const itens = [canteiro('a', 'Ler'), canteiro('b', 'Inglês')];
  assert.deepEqual(s.renomear(itens, linhas, lidos), { noSite: [], naPlanilha: [] });
  // Nem quando só um dos dois existe no site.
  assert.deepEqual(s.renomear([itens[0]], linhas, lidos), { noSite: [], naPlanilha: [] });
});

test('as sessões entram uma vez só na aba Sessões', () => {
  const { estudo, pedir } = modelo();
  const sessao = {
    id: 'x1',
    dia: '2027-01-07',
    minutos: 50,
    pausa: 10,
    tipo: 'Meta',
    nome: 'Inglês',
  };
  pedir({ acao: 'gravar', sessoes: [sessao] });
  const { sessoes } = pedir({ acao: 'gravar', sessoes: [sessao, { ...sessao, id: 'x2' }] });
  assert.equal(estudo.length, 4);
  assert.deepEqual(estudo[2].slice(1), [50, 10, 'Meta', 'Inglês', 'x1']);
  assert.ok(sessoes.includes('x2'));
  // Nas planilhas antigas, a aba se chama Estudo.
  const antiga = modelo(['Ler'], LISTA, 'Estudo');
  antiga.pedir({ acao: 'gravar', sessoes: [sessao] });
  assert.equal(antiga.estudo.length, 3);
});

test('a planilha explica quando falta preparar ou o pedido não existe', () => {
  const { abas, pedir } = modelo();
  assert.match(ligarPlanilha(abas, { preparar: false })({ acao: 'ler' }).erro, /preparar/);
  assert.equal(pedir({ acao: 'apagar' }).ok, false);
});

test('só aceita o endereço de um App da Web do Google', () => {
  const id = 'AKfycb-0123456789_0123456789';
  const bom = `https://script.google.com/macros/s/${id}/exec`;
  assert.equal(s.enderecoValido(` ${bom} `), bom);
  assert.ok(s.enderecoValido(`https://script.google.com/a/macros/escola.edu.br/s/${id}/exec`));
  for (const ruim of [
    bom.replace('/exec', '/dev'),
    bom.replace('https', 'http'),
    bom.replace('script.google.com', 'script.google.com.golpe.net'),
    `${bom}?x=1`,
    null,
  ])
    assert.equal(s.enderecoValido(ruim), null);
});

test('os tipos vão e voltam pelo nome', () => {
  assert.equal(s.nomeDoTipo('estudo'), 'Projeto');
  assert.equal(s.nomeDoTipo(undefined), 'Hábito');
  assert.equal(s.tipoPeloNome('projeto'), 'estudo');
  assert.equal(s.tipoPeloNome('Projeto de estudo'), 'estudo', 'o nome das planilhas antigas');
  assert.equal(s.tipoPeloNome('Projeto longo'), 'estudo');
  assert.equal(s.tipoPeloNome(''), 'habito');
});
