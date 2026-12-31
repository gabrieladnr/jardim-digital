/**
 * Meu Quintal: a conversa com a planilha
 * --------------------------------------
 * O navegador conversa direto com um App da Web que a pessoa implantou na planilha dela, com o
 * código de assets/modelos/meu-quintal-planilha.gs. Sem ligar, nenhum pedido é feito. O
 * endereço funciona como senha: fica só neste aparelho (localStorage "sitio-meu-quintal-planilha")
 * e não entra na cópia de segurança. Quem decide o que muda é o sincronia.js.
 *
 * Funciona nas quatro páginas do Meu Quintal. Cada novidade avisa as telas (evento
 * "planilha-mudou"). Ligar, desligar e o passo a passo ficam no planilha.js, só em Ajustes.
 */
import { quintal, mudar, novoId } from './dados.js';
import { diaDe } from './contas.js';
import { nomeDaSessao } from './plantas.js';
import { avisar } from './pagina.js';
import {
  chave,
  enderecoValido,
  planejar,
  novaBase,
  aplicar,
  renomear,
  comNomesNovos,
  linhasDe,
  oQueTrazer,
} from './sincronia.js';
import {
  canteiroDaPlanilha,
  metaDaPlanilha,
  metaMudou,
  atualizarMeta,
  horasQueFaltam,
  somarHoras,
} from './trazer.js';

const CHAVE = 'sitio-meu-quintal-planilha';
const ESPERA = 5000; // depois de uma mudança, espera outras antes de sincronizar
const RECENTE = 60 * 1000; // trocar de página não sincroniza de novo antes deste tempo
const DESCANSO = 5 * 60 * 1000; // ao voltar para a aba, só sincroniza se passou este tempo
const VERSAO_DO_CODIGO = 2; // a do meu-quintal-planilha.gs que esta página espera
const TIPOS_DA_SESSAO = { meta: 'Meta', pomar: 'Pomar', cacto: 'Cacto', canteiro: 'Canteiro' };

const LIGACAO_NOVA = { base: {}, enviadas: [], linhas: {}, metas: {}, soNaPlanilha: [] };

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/**
 * A ligação, ou null quando a pessoa não ligou nenhuma planilha. Além do endereço: `base` (as
 * marcas da última vez), `enviadas` (as sessões que já foram), `ultima` (quando sincronizou),
 * `pendente` (há mudança que ainda não foi), `linhas` e `metas` (a linha da planilha de cada
 * canteiro e de cada meta que veio dela), `soNaPlanilha` (colunas soltas, que não existem no site)
 * e a última frase dita, com `problema` se foi um erro.
 */
function lerLigacao() {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE)) || {};
    const url = enderecoValido(l.url);
    return url ? { ...LIGACAO_NOVA, ...l, url } : null;
  } catch {
    return null;
  }
}

export let ligacao = lerLigacao();
export let ocupado = false;
let guardou = true;
let deNovo = false;
let saindo = false;
let relogio = 0;

const contar = () => document.dispatchEvent(new CustomEvent('planilha-mudou'));

function guardarLigacao(nova) {
  ligacao = nova;
  try {
    if (nova) localStorage.setItem(CHAVE, JSON.stringify(nova));
    else localStorage.removeItem(CHAVE);
    guardou = true;
  } catch {
    guardou = false; // sem armazenamento, a ligação vale até sair da página
  }
}

/**
 * Um pedido para a planilha. O texto simples (e não "application/json") evita a consulta
 * prévia do navegador, que o Apps Script não sabe responder.
 */
async function pedir(url, pedido) {
  let texto;
  try {
    const resposta = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(pedido),
      credentials: 'omit',
      signal: AbortSignal.timeout(60000),
    });
    texto = await resposta.text();
  } catch {
    throw new Error(
      'Não consegui falar com a planilha. Confira a internet e, no passo 5, se o acesso está em "Qualquer pessoa".'
    );
  }
  let dados;
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new Error(
      'O endereço respondeu, mas não com os dados da planilha. Confira se o código foi colado inteiro e implantado.'
    );
  }
  if (!dados.ok) throw new Error(`A planilha avisou: ${dados.erro}`);
  if (!Array.isArray(dados.meses) || !dados.meses.length)
    throw new Error('Não encontrei as abas dos meses nessa planilha.');
  return dados;
}

/** As sessões que a planilha ainda não tem. */
function sessoesNovas(lida) {
  if (!lida.sessoes) return [];
  const jaForam = new Set([...lida.sessoes, ...ligacao.enviadas]);
  return quintal.sessoes
    .filter((s) => !jaForam.has(s.id))
    .map((s) => ({
      id: s.id,
      dia: s.dia,
      minutos: Math.round(s.minutos),
      pausa: s.pausa || 0,
      tipo: TIPOS_DA_SESSAO[s.tipo] || 'Livre',
      nome: nomeDaSessao(quintal, s),
    }));
}

/** "8 canteiros e 3 metas", ou "" se nada veio. */
const oQueVeio = ({ canteiros, metas }) =>
  [canteiros && plural(canteiros, 'canteiro', 'canteiros'), metas && plural(metas, 'meta', 'metas')]
    .filter(Boolean)
    .join(' e ');

/** Leva para o quintal os nomes trocados, os canteiros e as metas que estão só na planilha. */
function trazer(lida) {
  const { noSite, naPlanilha } = renomear(quintal.canteiros, ligacao.linhas, lida.nomes);
  const projetos = lida.projetos || [];
  const trocadas = renomear(quintal.metas, ligacao.metas, projetos).noSite;
  // Primeiro os nomes, para o que só mudou de nome não parecer novo.
  const renomeados = [...noSite, ...trocadas];
  if (renomeados.length)
    semRepetir(() =>
      mudar((q) => {
        for (const { id, nome } of noSite) q.canteiros.find((c) => c.id === id).nome = nome;
        for (const { id, nome } of trocadas) q.metas.find((m) => m.id === id).nome = nome;
      })
    );
  const comNomes = comNomesNovos(lida, naPlanilha);
  const novos = oQueTrazer(quintal, comNomes, ligacao.metas);
  const doProjeto = (m) =>
    ligacao.metas[m.id] && projetos.find((p) => chave(p.nome) === chave(m.nome));
  const mudadas = quintal.metas.filter((m) => metaMudou(m, doProjeto(m))).map((m) => m.id);
  const metas = {};
  let frase = '';
  if (novos.canteiros.length || novos.metas.length || mudadas.length)
    semRepetir(() =>
      mudar((q) => {
        for (const c of novos.canteiros) canteiroDaPlanilha(q, c, comNomes.marcas[c.nome]);
        for (const p of novos.metas) metas[metaDaPlanilha(q, p)] = { n: p.n, nome: p.nome };
        for (const m of q.metas) if (mudadas.includes(m.id)) atualizarMeta(m, doProjeto(m));
      })
    );
  const faltam = horasQueFaltam(quintal, projetos);
  if (faltam.length) semRepetir(() => mudar((q) => (frase = somarHoras(q, faltam))));
  const veio = { canteiros: novos.canteiros.length, metas: novos.metas.length };
  if (veio.canteiros)
    frase = `${oQueVeio(veio)} da planilha já estão no quintal. As plantas foram sorteadas: na página Hoje, dá para escolher outra em cada canteiro.`;
  if (frase) avisar(frase);
  return { lida: comNomes, renomes: naPlanilha, renomeados: renomeados.length, veio, metas };
}

/** O resumo do que aconteceu, com o que a pessoa precisa saber. */
function resumo(plano, sessoes, vieram, lida, { veio, renomes, renomeados }) {
  const partes = [];
  if (oQueVeio(veio)) partes.push(`${oQueVeio(veio)} da planilha`);
  const trocas = renomes.length + renomeados;
  if (trocas) partes.push(plural(trocas, 'nome trocado', 'nomes trocados'));
  if (plano.mudancas.length)
    partes.push(`${plural(plano.mudancas.length, 'marca foi', 'marcas foram')} para a planilha`);
  if (vieram) partes.push(`${plural(vieram, 'marca veio', 'marcas vieram')} de lá`);
  if (sessoes.length)
    partes.push(`${plural(sessoes.length, 'sessão anotada', 'sessões anotadas')}`);
  const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const frases = [
    `Sincronizada às ${hora}${partes.length ? `: ${partes.join(', ')}` : ', tudo igual'}.`,
  ];
  const semColuna = plano.novos.filter(
    ({ nome }) => !lida.nomes.some((n) => n.nome.toLowerCase() === nome.toLowerCase())
  );
  if (semColuna.length)
    frases.push(
      `Sem lugar na planilha: ${semColuna.map((n) => n.nome).join(', ')}. Libere uma linha na aba Comece aqui.`
    );
  if (!lida.meses.includes(diaDe().slice(0, 7)))
    frases.push(
      `Hoje fica fora da planilha, que é de ${lida.meses[0].slice(0, 4)}: as marcas de agora ficam só no site.`
    );
  else if (plano.fora) frases.push('Marcas de outros anos ficam só no site.');
  if (!(lida.versao >= VERSAO_DO_CODIGO))
    frases.push(
      'O código da sua planilha é de uma versão anterior. Em Ajustes, veja como trocar pelo novo.'
    );
  return frases.join(' ');
}

/** Compara os dois lados e acerta as diferenças. */
export async function sincronizar() {
  clearTimeout(relogio);
  if (ocupado) {
    deNovo = true;
    return;
  }
  if (guardou) ligacao = lerLigacao(); // outra aba pode ter sincronizado depois desta abrir
  if (!ligacao) return;
  ocupado = true;
  contar();
  const { url } = ligacao;
  try {
    const antes = await pedir(url, { acao: 'ler' });
    if (ligacao?.url !== url) return; // desligou, ou trocou de planilha, no meio do caminho
    // Sessões de antes desta parte existir ganham um código, para não entrarem duas vezes.
    if (quintal.sessoes.some((s) => !s.id))
      semRepetir(() =>
        mudar((q) => q.sessoes.filter((s) => !s.id).forEach((s) => (s.id = novoId())))
      );
    const trazido = trazer(antes);
    const { lida, renomes } = trazido;
    // Já anotadas, para uma falha daqui em diante não trazer de novo uma meta que a pessoa apagou.
    guardarLigacao({ ...ligacao, metas: { ...ligacao.metas, ...trazido.metas } });
    const plano = planejar(quintal, ligacao.base, lida, diaDe());
    const sessoes = sessoesNovas(antes);
    const { novos, mudancas } = plano;
    const precisa =
      renomes.length || mudancas.length || sessoes.length || (novos.length && antes.vagas > 0);
    const depois = precisa
      ? await pedir(url, { acao: 'gravar', renomes, novos, mudancas, sessoes })
      : antes;
    if (ligacao?.url !== url) return;
    let vieram = 0;
    if (plano.locais.length) semRepetir(() => mudar((q) => (vieram = aplicar(q, plano.locais))));
    guardarLigacao({
      url,
      base: novaBase(quintal, plano, lida, depois),
      linhas: linhasDe(quintal.canteiros, ligacao.linhas, depois.nomes),
      metas: linhasDe(
        quintal.metas.filter((m) => ligacao.metas[m.id]),
        ligacao.metas,
        depois.projetos
      ),
      enviadas: [...ligacao.enviadas, ...sessoes.map((s) => s.id)],
      soNaPlanilha: plano.soNaPlanilha,
      ultima: Date.now(),
      pendente: false,
      frase: resumo(plano, sessoes, vieram, depois, trazido),
      problema: false,
    });
  } catch (erro) {
    // Sair da página corta o pedido no meio: não é um erro, e a próxima página continua.
    if (ligacao && !saindo) guardarLigacao({ ...ligacao, frase: erro.message, problema: true });
  } finally {
    ocupado = false;
    contar();
    if (deNovo) {
      deNovo = false;
      marcarSincronia();
    }
  }
}

/** Uma mudança que veio da própria sincronia não pede outra sincronia. */
let daSincronia = false;
function semRepetir(acao) {
  daSincronia = true;
  try {
    acao();
  } finally {
    daSincronia = false;
  }
}

/** Pede uma sincronia para daqui a pouco. Se a pessoa trocar de página antes, a outra faz. */
function marcarSincronia() {
  if (!ligacao) return;
  if (ocupado) {
    deNovo = true;
    return;
  }
  if (!ligacao.pendente) guardarLigacao({ ...ligacao, pendente: true });
  clearTimeout(relogio);
  relogio = setTimeout(sincronizar, ESPERA);
}

/** Liga uma planilha pelo endereço (já conferido) e sincroniza pela primeira vez. */
export function ligarPlanilha(url) {
  guardarLigacao({ ...LIGACAO_NOVA, url });
  sincronizar();
}

/** Esquece a planilha neste aparelho. As marcas continuam nos dois lugares. */
export function desligarPlanilha() {
  clearTimeout(relogio);
  guardarLigacao(null);
  contar();
}

export function iniciarConversa() {
  document.addEventListener('quintal-mudou', (e) => {
    // Quintal apagado: esquece a planilha, sem apagar nada nela. Cópia restaurada: compara do zero.
    if (e.detail?.troca === 'apagado') desligarPlanilha();
    else if (e.detail?.troca && ligacao)
      guardarLigacao({ ...ligacao, base: {}, linhas: {}, metas: {} });
    if (!daSincronia) marcarSincronia();
  });
  const passou = (tempo) => Date.now() - (ligacao?.ultima || 0) > tempo;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && passou(DESCANSO)) sincronizar();
  });
  addEventListener('pagehide', () => {
    saindo = true;
  });
  addEventListener('pageshow', () => {
    saindo = false;
  });
  if (ligacao && (ligacao.pendente || ligacao.problema || passou(RECENTE))) sincronizar();
}
