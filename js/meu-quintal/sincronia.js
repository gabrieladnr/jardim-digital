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
 * Os tipos de canteiro: [id guardado, nome na tela e na planilha]. O projeto pode ser de
 * estudo, de trabalho ou de qualquer outra coisa. O id "estudo" é do tempo em que era só de
 * estudo: ficou para não perder o tipo de quem já plantou.
 */
export const TIPOS = [
  ['habito', 'Hábito'],
  ['tarefa', 'Tarefa'],
  ['estudo', 'Projeto'],
];
export const nomeDoTipo = (id) => (TIPOS.find(([t]) => t === id) || TIPOS[0])[1];
/**
 * O id pelo nome. Qualquer "Projeto…" vale: planilhas antigas dizem "Projeto de estudo"
 * ou "Projeto longo".
 */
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
 * Quem mudou de nome. O nome liga o canteiro à coluna, e o número da linha na aba Comece aqui diz
 * que continua sendo a mesma coisa. `conhecidos` é como estava na última vez:
 * { idDoItem: { n, nome } }. Devolve:
 * - `noSite`: a pessoa trocou o nome na planilha, [{ id, nome }];
 * - `naPlanilha`: trocou no site, [{ n, de, para }]. Se trocou nos dois, vale o site.
 * Se o nome antigo ainda existe na planilha, a linha só mudou de lugar, e ninguém é renomeado.
 */
export function renomear(itens, conhecidos = {}, lidos = []) {
  const existe = (nome) => lidos.some((l) => chave(l.nome) === chave(nome));
  const troca = { noSite: [], naPlanilha: [] };
  for (const item of itens) {
    const antes = conhecidos[item.id];
    const agora = antes && lidos.find((l) => l.n === antes.n)?.nome;
    if (!agora) continue;
    const deOutro = itens.some((i) => i !== item && chave(i.nome) === chave(agora));
    if (deOutro) continue;
    if (chave(item.nome) !== chave(antes.nome)) {
      if (!item.arquivado && !existe(item.nome))
        troca.naPlanilha.push({ n: antes.n, de: agora, para: item.nome });
    } else if (chave(agora) !== chave(antes.nome) && !existe(antes.nome))
      troca.noSite.push({ id: item.id, nome: agora });
  }
  return troca;
}

/** O que foi lido, já com os nomes que o site vai trocar na planilha. */
export function comNomesNovos(lida, renomes) {
  const novo = (nome) => renomes.find((r) => chave(r.de) === chave(nome))?.para ?? nome;
  return {
    ...lida,
    nomes: lida.nomes.map((l) => ({ ...l, nome: novo(l.nome) })),
    marcas: Object.fromEntries(Object.entries(lida.marcas).map(([n, m]) => [novo(n), m])),
  };
}

/** A linha de cada item na planilha, para a próxima vez. Quem saiu da planilha continua anotado. */
export function linhasDe(itens, conhecidos = {}, lidos = []) {
  const linhas = { ...conhecidos };
  for (const { id, nome } of itens) {
    const l = lidos.find((x) => x.n && chave(x.nome) === chave(nome));
    if (l) linhas[id] = { n: l.n, nome };
  }
  return linhas;
}

/**
 * O que existe na planilha e ainda não existe no quintal. Só entra o que está numa linha das abas
 * Comece aqui e Projetos: uma coluna solta de uma planilha própria pode ser outra coisa, e essa a
 * pessoa planta se quiser. O que ela tirou do quintal não volta sozinho.
 */
export function oQueTrazer(quintal, lida, metasConhecidas = {}) {
  const nomes = (lista) => new Set(lista.map((x) => chave(x.nome)));
  const canteiros = nomes(quintal.canteiros);
  const metas = nomes([...quintal.metas, ...Object.values(metasConhecidas)]);
  const umPorNome = (x, i, todos) => todos.findIndex((y) => chave(y.nome) === chave(x.nome)) === i;
  return {
    canteiros: lida.nomes.filter((l) => l.n && !canteiros.has(chave(l.nome))),
    metas: (lida.projetos || [])
      .filter(umPorNome)
      .filter((p) => p.horas > 0 && !metas.has(chave(p.nome))),
  };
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
