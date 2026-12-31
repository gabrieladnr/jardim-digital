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
import { enderecoValido, planejar, novaBase, aplicar } from './sincronia.js';

const CHAVE = 'sitio-meu-quintal-planilha';
const ESPERA = 5000; // depois de uma mudança, espera outras antes de sincronizar
const RECENTE = 60 * 1000; // trocar de página não sincroniza de novo antes deste tempo
const DESCANSO = 5 * 60 * 1000; // ao voltar para a aba, só sincroniza se passou este tempo
const TIPOS_DA_SESSAO = { meta: 'Meta', pomar: 'Pomar', cacto: 'Cacto', canteiro: 'Canteiro' };

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/**
 * A ligação, ou null quando a pessoa não ligou nenhuma planilha. Além do endereço: `base` (as
 * marcas da última vez), `enviadas` (as sessões que já foram), `ultima` (quando sincronizou),
 * `pendente` (há mudança que ainda não foi), `soNaPlanilha` (nomes que não existem no site) e a
 * última frase dita, com `problema` se foi um erro.
 */
function lerLigacao() {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE)) || {};
    const url = enderecoValido(l.url);
    return url ? { base: {}, enviadas: [], soNaPlanilha: [], ...l, url } : null;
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

/** O resumo do que aconteceu, com o que a pessoa precisa saber. */
function resumo(plano, sessoes, vieram, lida) {
  const partes = [];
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
    const plano = planejar(quintal, ligacao.base, antes, diaDe());
    const sessoes = sessoesNovas(antes);
    const precisa =
      plano.mudancas.length || sessoes.length || (plano.novos.length && antes.vagas > 0);
    const { novos, mudancas } = plano;
    const depois = precisa ? await pedir(url, { acao: 'gravar', novos, mudancas, sessoes }) : antes;
    if (ligacao?.url !== url) return;
    let vieram = 0;
    if (plano.locais.length) semRepetir(() => mudar((q) => (vieram = aplicar(q, plano.locais))));
    guardarLigacao({
      url,
      base: novaBase(quintal, plano, antes, depois),
      enviadas: [...ligacao.enviadas, ...sessoes.map((s) => s.id)],
      soNaPlanilha: plano.soNaPlanilha,
      ultima: Date.now(),
      pendente: false,
      frase: resumo(plano, sessoes, vieram, depois),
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
  guardarLigacao({ url, base: {}, enviadas: [], soNaPlanilha: [] });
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
    else if (e.detail?.troca && ligacao) guardarLigacao({ ...ligacao, base: {} });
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
