/**
 * Meu Quintal: ligar à planilha do Google da própria pessoa
 * ---------------------------------------------------------
 * O navegador conversa direto com um App da Web que a pessoa implantou na planilha dela, com o
 * código de assets/modelos/meu-quintal-planilha.gs. Sem ligar, nenhum pedido é feito. O
 * endereço funciona como senha: fica só neste aparelho (localStorage "sitio-meu-quintal-planilha")
 * e não entra na cópia de segurança. Quem decide o que muda é o sincronia.js.
 */
import { quintal, mudar, novoId } from './dados.js';
import { diaDe } from './contas.js';
import { plantasPara, nomeDaSessao } from './plantas.js';
import { criar, botao, redesenhar, avisar } from './pagina.js';
import { enderecoValido, planejar, novaBase, aplicar, tipoPeloNome } from './sincronia.js';

const CHAVE = 'sitio-meu-quintal-planilha';
const CODIGO = new URL('../../assets/modelos/meu-quintal-planilha.gs', import.meta.url);
const ESPERA = 5000; // depois de uma mudança, espera outras antes de sincronizar
const DESCANSO = 5 * 60 * 1000; // ao voltar para a aba, só sincroniza se passou este tempo
const TIPOS_DA_SESSAO = { meta: 'Meta', pomar: 'Pomar', cacto: 'Cacto', canteiro: 'Canteiro' };

const el = (id) => document.getElementById(id);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** A ligação: { url, base, enviadas }. Vazia quando a pessoa não ligou nenhuma planilha. */
function lerLigacao() {
  try {
    const l = JSON.parse(localStorage.getItem(CHAVE)) || {};
    const url = enderecoValido(l.url);
    return url ? { url, base: l.base || {}, enviadas: l.enviadas || [] } : null;
  } catch {
    return null;
  }
}

let ligacao = lerLigacao();
let ocupado = false;
let deNovo = false;
let relogio = 0;
let ultima = 0;
let soNaPlanilha = [];

function guardarLigacao(nova) {
  ligacao = nova;
  try {
    if (nova) localStorage.setItem(CHAVE, JSON.stringify(nova));
    else localStorage.removeItem(CHAVE);
  } catch {
    // sem armazenamento, a ligação vale até fechar a página
  }
}

function dizer(frase, problema = false) {
  el('estado-da-planilha').textContent = frase;
  el('estado-da-planilha').classList.toggle('quintal-alerta', problema);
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

async function sincronizar() {
  clearTimeout(relogio);
  if (!ligacao) return;
  if (ocupado) {
    deNovo = true;
    return;
  }
  ocupado = true;
  el('sincronizar-agora').disabled = true;
  dizer('Conversando com a planilha…');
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
    });
    soNaPlanilha = plano.soNaPlanilha;
    ultima = Date.now();
    dizer(resumo(plano, sessoes, vieram, depois));
  } catch (erro) {
    dizer(erro.message, true);
  } finally {
    ocupado = false;
    el('sincronizar-agora').disabled = false;
    mostrar();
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

function marcarSincronia() {
  if (!ligacao) return;
  clearTimeout(relogio);
  relogio = setTimeout(sincronizar, ESPERA);
}

/** Planta no site os nomes que só existem na planilha, cada um com uma planta do bioma. */
function trazerDaPlanilha() {
  const plantas = plantasPara('canteiro').flatMap((g) => g.plantas);
  const nomes = soNaPlanilha;
  soNaPlanilha = [];
  mudar((q) =>
    nomes.forEach(({ nome, tipo, vezes }) =>
      q.canteiros.push({
        id: novoId(),
        nome,
        tipo: tipoPeloNome(tipo),
        planta: plantas[q.canteiros.length % plantas.length].cientifico,
        vezes: vezes >= 1 && vezes <= 7 ? vezes : 3,
        falha: 'segue',
        pousioMax: 2,
        criado: diaDe(),
        ate: '',
        arquivado: false,
        regas: [],
        pousios: [],
      })
    )
  );
  avisar(`${plural(nomes.length, 'canteiro veio', 'canteiros vieram')} da planilha.`);
  sincronizar();
}

function mostrar() {
  el('planilha-ligada').hidden = !ligacao;
  el('form-planilha').hidden = !!ligacao;
  const nomes = soNaPlanilha.map((n) => n.nome).join(', ');
  redesenhar(
    el('so-na-planilha'),
    ligacao &&
      nomes &&
      criar(
        'p',
        {},
        `Só na planilha: ${nomes}. `,
        botao('Plantar no quintal', trazerDaPlanilha, { foco: 'trazer', classe: 'discreto' })
      )
  );
}

/** Mostra o código da planilha e tenta copiar. Se o navegador não deixar, ele fica selecionado. */
async function copiarCodigo() {
  const campo = el('codigo-da-planilha');
  try {
    if (!campo.value) {
      const resposta = await fetch(CODIGO);
      if (!resposta.ok) throw new Error('sem arquivo');
      campo.value = await resposta.text();
    }
  } catch {
    return avisar('Não consegui abrir o código agora. Tente de novo daqui a pouco.');
  }
  campo.closest('label').hidden = false;
  try {
    await navigator.clipboard.writeText(campo.value);
    avisar('Código copiado. Agora é colar no Apps Script.');
  } catch {
    campo.focus();
    campo.select();
    avisar('O código está selecionado: copie com Ctrl+C.');
  }
}

function ligar(form) {
  const digitado = form.elements.endereco.value;
  const url = enderecoValido(digitado);
  if (!url) {
    const teste = /\/dev\s*$/.test(digitado);
    return dizer(
      teste
        ? 'Esse é o endereço de teste, que termina em /dev. Use o da implantação, que termina em /exec.'
        : 'Esse não parece o endereço do App da Web. Ele começa com https://script.google.com/macros/s/ e termina em /exec.',
      true
    );
  }
  form.reset();
  guardarLigacao({ url, base: {}, enviadas: [] });
  mostrar();
  el('sincronizar-agora').focus();
  sincronizar();
}

function desligar() {
  clearTimeout(relogio);
  guardarLigacao(null);
  soNaPlanilha = [];
  mostrar();
}

export function iniciarPlanilha() {
  el('copiar-codigo').addEventListener('click', copiarCodigo);
  el('form-planilha').addEventListener('submit', (e) => {
    e.preventDefault();
    ligar(e.target);
  });
  el('sincronizar-agora').addEventListener('click', sincronizar);
  el('desligar-planilha').addEventListener('click', () => {
    desligar();
    dizer('Planilha desligada deste aparelho. As marcas continuam nos dois lugares.');
  });
  document.addEventListener('quintal-mudou', (e) => {
    // Quintal apagado: esquece a planilha, sem apagar nada nela. Cópia restaurada: compara do zero.
    if (e.detail?.troca === 'apagado') {
      desligar();
      dizer('');
    } else if (e.detail?.troca && ligacao) guardarLigacao({ ...ligacao, base: {} });
    if (!daSincronia) marcarSincronia();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - ultima > DESCANSO) sincronizar();
  });
  mostrar();
  sincronizar();
}
