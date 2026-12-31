/**
 * Meu Quintal: o que fica guardado
 * --------------------------------
 * Lê e grava o quintal da pessoa no navegador dela (localStorage "sitio-meu-quintal"). Não há
 * conta nem servidor: nada sai do aparelho, a não ser para a planilha da própria pessoa, se ela
 * ligar uma (planilha.js). A cópia de segurança é um arquivo que a pessoa baixa.
 *
 * Quem muda alguma coisa chama `mudar(função)`: a função altera os dados, e este módulo grava
 * e avisa as telas (evento "quintal-mudou") para se redesenharem.
 */

const CHAVE = 'sitio-meu-quintal';
export const VERSAO = 1;

/** Um quintal novo, vazio. */
export function vazio() {
  return {
    versao: VERSAO,
    canteiros: [], // { id, nome, tipo, porte, planta, vezes, falha, pousioMax, criado, ate, arquivado, regas, pousios }
    // e, só em alguns: vezesAntes (as frequências de antes) e sorteada (a planta veio com a planilha)
    pomar: [], // { id, planta, minutos }
    cactos: [], // { id, planta, sessoes }
    metas: [], // { id, nome, medida, alvo, feito, ate, bioma, concluida, orquidea }
    sessoes: [], // { id, dia, minutos, pausa, tipo, alvo }
    projeto: null, // { nome, inicio, fim, plano, blocos: { idDaEstacao: quantos } }
    cronometro: null, // { fase, minutos, inicio, pausadoEm, parado, alvo }
    escolha: { minutos: 25, alvo: '' },
    som: false,
  };
}

const LISTAS = ['canteiros', 'pomar', 'cactos', 'metas', 'sessoes'];
const eDia = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const eTexto = (t) => typeof t === 'string' && t.length <= 200;
const eNumero = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;

/** Cada item da lista tem os campos que as telas usam? */
const VALIDOS = {
  canteiros: (c) =>
    eTexto(c.nome) &&
    eTexto(c.planta) &&
    eNumero(c.vezes) &&
    eDia(c.criado) &&
    (!c.vezesAntes ||
      (Array.isArray(c.vezesAntes) &&
        c.vezesAntes.every((v) => v && eDia(v.ate) && eNumero(v.vezes)))) &&
    [c.regas, c.pousios].every((l) => Array.isArray(l) && l.every(eDia)),
  pomar: (a) => eTexto(a.planta) && eNumero(a.minutos),
  cactos: (c) => eTexto(c.planta) && eNumero(c.sessoes),
  metas: (m) => eTexto(m.nome) && eTexto(m.medida) && eNumero(m.alvo) && eNumero(m.feito),
  sessoes: (s) => eDia(s.dia) && eNumero(s.minutos) && eTexto(s.tipo),
};

/**
 * Confere um quintal vindo de fora (o navegador ou uma cópia de segurança) e devolve ele
 * completo, ou null se não for um quintal. Um arquivo estragado nunca entra pela metade.
 */
export function conferir(dados) {
  if (!dados || typeof dados !== 'object' || dados.versao !== VERSAO) return null;
  for (const lista of LISTAS) {
    if (!Array.isArray(dados[lista])) return null;
    if (!dados[lista].every((item) => item && typeof item === 'object' && VALIDOS[lista](item)))
      return null;
  }
  return { ...vazio(), ...dados, escolha: { ...vazio().escolha, ...dados.escolha } };
}

/** O que está guardado no navegador, ou null (nada, sem armazenamento ou registro estragado). */
function ler() {
  try {
    return conferir(JSON.parse(localStorage.getItem(CHAVE)));
  } catch {
    return null;
  }
}

/** O quintal de agora. As telas leem daqui; para mudar, use `mudar()`. */
export let quintal = ler() || vazio();
/** Se o navegador deixou guardar da última vez. */
export let guardou = true;

function gravar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(quintal));
    guardou = true;
  } catch {
    guardou = false;
  }
}

/**
 * Lê de novo o que está guardado. O Meu Quintal tem quatro páginas e pode estar aberto em mais
 * de uma aba: sem isto, uma tela antiga gravaria por cima do que outra acabou de mudar. Se o
 * navegador não deixa guardar, vale o que está na memória.
 */
export function reler() {
  if (guardou) quintal = ler() || quintal;
}

/** Altera os dados, grava e avisa as telas. */
export function mudar(alterar) {
  reler();
  alterar(quintal);
  gravar();
  document.dispatchEvent(new CustomEvent('quintal-mudou'));
}

/** Troca tudo por outro quintal. `troca` diz por quê: "restaurado" (uma cópia) ou "apagado". */
export function trocarTudo(novo, troca) {
  quintal = novo;
  gravar();
  document.dispatchEvent(new CustomEvent('quintal-mudou', { detail: { troca } }));
}

/** Um id curto e único para um item novo. */
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

if (typeof addEventListener === 'function') {
  const acompanhar = () => {
    reler();
    document.dispatchEvent(new CustomEvent('quintal-mudou'));
  };
  // O quintal aberto em duas abas: quando a outra grava, esta acompanha.
  addEventListener('storage', (e) => e.key === CHAVE && acompanhar());
  // O botão Voltar pode trazer a página como estava antes, sem abrir de novo.
  addEventListener('pageshow', (e) => e.persisted && acompanhar());
}
