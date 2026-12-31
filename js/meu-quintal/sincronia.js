/**
 * Meu Quintal: as contas da sincronia
 * -----------------------------------
 * Compara três versões das marcas: a do site, a da planilha e a da última vez em que as duas
 * estavam iguais (a "base"). Com as três dá para saber quem mudou: se foi o site, vale o site;
 * se foi a planilha, vale a planilha. Só funções puras, testadas em testes/sincronia.test.mjs.
 *
 * Uma marca é "rega", "pousio" ou "" (vazio). Marcas de um canteiro: { "2027-01-03": "rega" }.
 */

/**
 * Os tipos de canteiro: [id guardado, nome na tela e na planilha]. O projeto longo pode ser de
 * estudo ou de trabalho. O id "estudo" é do tempo em que era só de estudo: ficou para não perder
 * o tipo de quem já plantou.
 */
export const TIPOS = [
  ['habito', 'Hábito'],
  ['tarefa', 'Tarefa'],
  ['estudo', 'Projeto longo'],
];
export const nomeDoTipo = (id) => (TIPOS.find(([t]) => t === id) || TIPOS[0])[1];
/** O id pelo nome. Qualquer "Projeto…" vale: planilhas antigas dizem "Projeto de estudo". */
export const tipoPeloNome = (nome) =>
  chave(nome).startsWith('projeto')
    ? 'estudo'
    : (TIPOS.find(([, n]) => chave(n) === chave(nome)) || TIPOS[0])[0];

/** Dois nomes são iguais sem ligar para maiúsculas nem espaços a mais. */
export const chave = (nome) => String(nome).trim().replace(/\s+/g, ' ').toLowerCase();

/** O endereço de um App da Web do Google, e nada mais: é para lá que as marcas vão. */
export function enderecoValido(texto) {
  const achado = String(texto)
    .trim()
    .match(
      /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]{20,200}\/exec$/
    );
  return achado ? achado[0] : null;
}

const marcasDoCanteiro = (c) =>
  Object.fromEntries([...c.regas.map((d) => [d, 'rega']), ...c.pousios.map((d) => [d, 'pousio'])]);

/** Procura as marcas de um nome no que veio da planilha (undefined = não tem coluna). */
function daPlanilha(lida, nome) {
  const achado = Object.keys(lida.marcas).find((n) => chave(n) === chave(nome));
  return achado === undefined ? undefined : lida.marcas[achado];
}

/** Os canteiros que participam: os que estão na tela, um por nome. */
function canteirosDaVez(quintal) {
  const vistos = new Set();
  return quintal.canteiros.filter((c) => {
    if (c.arquivado || vistos.has(chave(c.nome))) return false;
    return vistos.add(chave(c.nome));
  });
}

/**
 * O que fazer para os dois lados ficarem iguais:
 * - `mudancas`: marcas para escrever na planilha, [{ nome, dia, marca }];
 * - `locais`: marcas para mudar no site, [{ id, dia, de, para }];
 * - `novos`: canteiros que ainda não têm coluna, [{ nome, tipo, vezes }];
 * - `finais`: como cada canteiro fica, { id: { dia: marca } };
 * - `soNaPlanilha`: nomes da planilha que não estão no site;
 * - `fora`: marcas do site em meses que a planilha não tem.
 * Dias que ainda não chegaram e meses sem aba ficam de fora: ninguém mexe neles.
 */
export function planejar(quintal, base, lida, hoje) {
  const meses = new Set(lida.meses);
  const vale = (dia) => dia <= hoje && meses.has(dia.slice(0, 7));
  const plano = { mudancas: [], locais: [], novos: [], finais: {}, soNaPlanilha: [], fora: 0 };
  const canteiros = canteirosDaVez(quintal);
  for (const c of canteiros) {
    const site = marcasDoCanteiro(c);
    const planilha = daPlanilha(lida, c.nome);
    // Sem coluna (ou na primeira vez), não há base: as marcas dos dois lados se somam.
    const antes = (planilha && base[c.id]) || {};
    if (!planilha) plano.novos.push({ nome: c.nome, tipo: nomeDoTipo(c.tipo), vezes: c.vezes });
    plano.fora += Object.keys(site).filter((d) => !meses.has(d.slice(0, 7))).length;
    const finais = (plano.finais[c.id] = {});
    const dias = new Set([site, planilha || {}, antes].flatMap(Object.keys).filter(vale));
    for (const dia of [...dias].sort()) {
      const noSite = site[dia] || '';
      const naPlanilha = planilha?.[dia] || '';
      const marca = noSite !== (antes[dia] || '') ? noSite : naPlanilha;
      if (marca) finais[dia] = marca;
      if (marca !== naPlanilha) plano.mudancas.push({ nome: c.nome, dia, marca });
      if (marca !== noSite) plano.locais.push({ id: c.id, dia, de: noSite, para: marca });
    }
  }
  const noSite = new Set(quintal.canteiros.map((c) => chave(c.nome)));
  plano.soNaPlanilha = lida.nomes.filter(({ nome }) => !noSite.has(chave(nome)));
  return plano;
}

/**
 * A base da próxima vez. Onde a planilha não aceitou a marca, a base continua a antiga, e o
 * site tenta de novo. Onde alguém mexeu na planilha no meio do caminho, a base é o que
 * combinamos agora, e a mudança da pessoa vale na próxima sincronia.
 */
export function novaBase(quintal, plano, antes, depois) {
  const base = {};
  for (const [id, finais] of Object.entries(plano.finais)) {
    const { nome } = quintal.canteiros.find((c) => c.id === id) || {};
    if (nome === undefined) continue;
    const primeira = daPlanilha(antes, nome) || {};
    const segunda = daPlanilha(depois, nome);
    base[id] = {};
    if (!segunda) continue; // continua sem coluna
    for (const dia of new Set([...Object.keys(finais), ...Object.keys(primeira)])) {
      if (!(dia in finais) && !plano.mudancas.some((m) => m.nome === nome && m.dia === dia))
        continue; // um dia que ainda não chegou
      const mudou = (segunda[dia] || '') !== (primeira[dia] || '');
      const marca = mudou ? finais[dia] : primeira[dia];
      if (marca) base[id][dia] = marca;
    }
  }
  return base;
}

/** Leva para o quintal as marcas que vieram da planilha, sem passar por cima de um toque recente. */
export function aplicar(quintal, locais) {
  let quantas = 0;
  for (const { id, dia, de, para } of locais) {
    const c = quintal.canteiros.find((x) => x.id === id);
    if (!c || (marcasDoCanteiro(c)[dia] || '') !== de) continue;
    c.regas = c.regas.filter((d) => d !== dia);
    c.pousios = c.pousios.filter((d) => d !== dia);
    if (para === 'rega') c.regas.push(dia);
    if (para === 'pousio') c.pousios.push(dia);
    quantas++;
  }
  return quantas;
}
