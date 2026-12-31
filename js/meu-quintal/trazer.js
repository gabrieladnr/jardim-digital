/**
 * Meu Quintal: o que vem pronto da planilha
 * -----------------------------------------
 * Ao ligar a planilha, os nomes da aba Comece aqui viram canteiros, e os projetos da aba Projetos
 * viram metas em horas. As plantas vêm sorteadas, e a pessoa troca depois. Quem chama é o
 * conversa.js, dentro de `mudar()`; quem decide o que falta é o sincronia.js.
 */
import { novoId } from './dados.js';
import { diaDe } from './contas.js';
import { sortear, biomaDaTela } from './plantas.js';
import { chave, tipoPeloNome } from './sincronia.js';
import { feitoDa, somarNaMeta } from './sessao.js';

/** Um canteiro novo com o nome, o tipo e as vezes que estão na planilha. */
export function canteiroDaPlanilha(q, { nome, tipo: nomeDoTipo, vezes }, marcas = {}) {
  // A planilha não diz quanto tempo leva: projeto longo é planta grande, e o resto, média.
  const tipo = tipoPeloNome(nomeDoTipo);
  const porte = tipo === 'estudo' ? 'grande' : 'media';
  const hoje = diaDe();
  // Se já há marcas na planilha, o canteiro existe desde a primeira.
  const primeira = Object.keys(marcas).sort()[0];
  q.canteiros.push({
    id: novoId(),
    nome,
    tipo,
    porte,
    planta: sortear(
      porte,
      q.canteiros.map((c) => c.planta)
    ),
    sorteada: true,
    vezes: vezes >= 1 && vezes <= 7 ? Math.round(vezes) : 3,
    falha: 'segue',
    pousioMax: 2,
    criado: primeira < hoje ? primeira : hoje,
    ate: '',
    arquivado: false,
    regas: [],
    pousios: [],
  });
}

/** Uma meta nova com o nome, as horas planejadas e o fim de um projeto. Devolve o id. */
export function metaDaPlanilha(q, { nome, horas, fim }) {
  const id = novoId();
  q.metas.push({
    id,
    nome,
    medida: 'horas',
    alvo: horas,
    feito: 0,
    ate: fim || '',
    bioma: biomaDaTela(),
    concluida: '',
    orquidea: '',
  });
  return id;
}

/** O projeto mudou na planilha? A meta que veio dela acompanha o nome, as horas e o fim. */
export const metaMudou = (meta, projeto) =>
  !!projeto &&
  !meta.concluida &&
  projeto.horas > 0 &&
  (meta.nome !== projeto.nome || meta.alvo !== projeto.horas || meta.ate !== (projeto.fim || ''));

export function atualizarMeta(meta, { nome, horas, fim }) {
  Object.assign(meta, { nome, alvo: horas, ate: fim || '' });
}

/**
 * Horas que a planilha tem e a meta não: sessões de outro aparelho ou escritas à mão na aba
 * Estudo. Devolve [{ id, minutos }]. Quando o site tem mais, é porque ainda não mandou tudo.
 */
export function horasQueFaltam(quintal, projetos = []) {
  return quintal.metas
    .filter((m) => m.medida === 'horas' && !m.concluida)
    .map((m) => {
      const p = projetos.find((x) => chave(x.nome) === chave(m.nome));
      return { id: m.id, minutos: Math.round(((p?.feitas || 0) - feitoDa(m)) * 60) };
    })
    .filter(({ minutos }) => minutos > 0);
}

/** Soma as horas que faltavam. Devolve a frase da orquídea, se alguma meta se completou. */
export const somarHoras = (q, faltam) =>
  faltam.map(({ id, minutos }) => somarNaMeta(q, id, minutos)).find(Boolean) || '';
