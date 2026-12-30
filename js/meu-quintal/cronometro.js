/**
 * Meu Quintal: Tempo de Cultivo
 * -----------------------------
 * O cronômetro de foco. A pessoa escolhe a duração e o que a sessão vai regar; quando acaba,
 * começa a pausa, que é hora do banho de mangueira com a Matilde.
 *
 * O tempo é calculado pela hora de início, e não contando segundos: dá para fechar a aba, ir
 * brincar no Quintal e voltar, que a conta continua certa.
 */
import { quintal, mudar, novoId } from './dados.js';
import {
  PAUSAS,
  SESSAO_CURTA,
  diaDe,
  restante,
  relogio,
  emHoras,
  canteiroVale,
  faseDaArvore,
  faseDoCacto,
} from './contas.js';
import { desenhoDaFase, nomeDaPlanta } from './plantas.js';
import { criar, avisar } from './pagina.js';
import { regarCanteiro } from './canteiros.js';
import { somarNaMeta } from './colheitas.js';

const TITULO = document.title;
/** Uma sessão livre esquecida ligada conta no máximo quatro horas. */
const LIMITE_LIVRE = 240;
/** Menos que isso não rega nada: foi só um ensaio. */
const MINIMO = 5;
const el = (id) => document.getElementById(id);

/** O que dá para regar com uma sessão: [valor, texto]. Cacto só aceita sessão curta. */
function alvos(minutos) {
  const hoje = diaDe();
  const curta = !minutos || minutos <= SESSAO_CURTA;
  return [
    ['', 'Só cultivar, sem regar nada'],
    ...quintal.metas
      .filter((m) => !m.concluida && m.medida !== 'aulas')
      .map((m) => [`meta:${m.id}`, `Meta: ${m.nome}`]),
    ...quintal.pomar.map((a) => [`pomar:${a.id}`, `Pomar: ${nomeDaPlanta(a.planta)}`]),
    ...(curta
      ? quintal.cactos.map((c) => [`cacto:${c.id}`, `Cacto: ${nomeDaPlanta(c.planta)}`])
      : []),
    ...quintal.canteiros
      .filter((c) => canteiroVale(c, hoje))
      .map((c) => [`canteiro:${c.id}`, `Canteiro: ${c.nome}`]),
  ];
}

/** Guarda a sessão e rega o que a pessoa escolheu. Devolve a frase do aviso. */
function colher(q, alvo, minutos, pausa, dia) {
  const [tipo, id] = alvo.split(':');
  q.sessoes.push({ id: novoId(), dia, minutos, pausa, tipo: tipo || 'livre', alvo: id || '' });
  if (tipo === 'meta') {
    const meta = q.metas.find((m) => m.id === id);
    const frase = somarNaMeta(q, id, meta?.medida === 'horas' ? minutos : 1);
    return frase || (meta ? `${meta.nome} ganhou ${emHoras(minutos)}.` : '');
  }
  if (tipo === 'pomar') {
    const arvore = q.pomar.find((a) => a.id === id);
    if (!arvore) return '';
    const antes = faseDaArvore(arvore.minutos);
    arvore.minutos += minutos + pausa;
    const depois = faseDaArvore(arvore.minutos);
    const nome = nomeDaPlanta(arvore.planta);
    return depois.blocos > antes.blocos
      ? `${nome} fechou um bloco de 2 horas: agora está em ${depois.nome}.`
      : `${nome}: faltam ${emHoras(120 - depois.resto)} para fechar o bloco.`;
  }
  if (tipo === 'cacto') {
    const cacto = q.cactos.find((c) => c.id === id);
    if (!cacto || minutos < 10 || minutos > SESSAO_CURTA + 5) return '';
    cacto.sessoes++;
    return `${nomeDaPlanta(cacto.planta)}: ${faseDoCacto(cacto.sessoes).nome}.`;
  }
  if (tipo === 'canteiro') {
    regarCanteiro(q, id);
    return `${q.canteiros.find((c) => c.id === id)?.nome || 'O canteiro'} foi regado.`;
  }
  return '';
}

/** A pausa que cada sessão ganha; a de quatro em quatro sessões curtas é mais longa. */
function pausaDe(minutos) {
  if (PAUSAS[minutos]) return PAUSAS[minutos];
  return minutos <= 25 ? 5 : minutos <= 60 ? 10 : 30;
}

/** Termina a sessão: `completa` diz se chegou ao fim ou se a pessoa parou antes. */
function terminarSessao(completa) {
  const cr = quintal.cronometro;
  const agora = Date.now();
  const passou = (cr.pausadoEm ?? agora) - cr.inicio - (cr.parado || 0);
  const livre = !cr.minutos;
  const minutos = completa
    ? cr.minutos
    : Math.min(Math.floor(passou / 60000), cr.minutos || LIMITE_LIVRE);
  if (minutos < MINIMO) {
    mudar((q) => {
      q.cronometro = null;
    });
    avisar(`Sessão encerrada. Com menos de ${MINIMO} minutos, ela não rega nada.`);
    return;
  }
  // Quem termina (ou encerra uma sessão livre) ganha a pausa; quem para antes, não.
  const pausa = completa || livre ? pausaDe(minutos) : 0;
  const fim = completa ? cr.inicio + (cr.parado || 0) + cr.minutos * 60000 : agora;
  let frase = '';
  mudar((q) => {
    frase = colher(q, cr.alvo, minutos, pausa, diaDe(new Date(fim)));
    const hoje = q.sessoes.filter((s) => s.dia === diaDe(new Date(fim)) && s.pausa).length;
    const longa = pausa && minutos <= SESSAO_CURTA && hoje % 4 === 0;
    q.cronometro = pausa
      ? {
          fase: 'pausa',
          minutos: longa ? 15 : pausa,
          inicio: fim,
          pausadoEm: null,
          parado: 0,
          alvo: cr.alvo,
        }
      : null;
  });
  tocar();
  avisar(`${completa ? 'Sessão completa!' : 'Sessão encerrada.'} ${frase}`.trim());
}

function terminarPausa() {
  mudar((q) => {
    q.cronometro = null;
  });
  tocar();
  avisar('A pausa acabou. Quando quiser, comece outra sessão.');
}

/** Duas notas baixinhas, só se a pessoa ligou o som. */
function tocar() {
  if (!quintal.som) return;
  try {
    const audio = new AudioContext();
    [523, 784].forEach((nota, i) => {
      const onda = audio.createOscillator();
      const volume = audio.createGain();
      const quando = audio.currentTime + i * 0.25;
      onda.frequency.value = nota;
      volume.gain.setValueAtTime(0.12, quando);
      volume.gain.exponentialRampToValueAtTime(0.001, quando + 0.6);
      onda.connect(volume).connect(audio.destination);
      onda.start(quando);
      onda.stop(quando + 0.6);
    });
    setTimeout(() => audio.close(), 1500);
  } catch {
    // sem som neste navegador: o aviso escrito continua
  }
}

/** O desenho em cima do relógio: a planta que a sessão está regando. */
function plantaDaSessao(alvo) {
  const [tipo, id] = alvo.split(':');
  const achar = (lista) => quintal[lista].find((x) => x.id === id);
  const arvore = tipo === 'pomar' && achar('pomar');
  if (arvore) return desenhoDaFase(arvore.planta, Math.max(1, faseDaArvore(arvore.minutos).indice));
  const cacto = tipo === 'cacto' && achar('cactos');
  if (cacto) return desenhoDaFase(cacto.planta, Math.max(2, faseDoCacto(cacto.sessoes).indice));
  const canteiro = tipo === 'canteiro' && achar('canteiros');
  if (canteiro) return desenhoDaFase(canteiro.planta, canteiro.regas.length < 5 ? 1 : 3);
  return desenhoDaFase('', 1);
}

/** Atualiza só o relógio (a cada segundo) e termina a fase quando o tempo acaba. */
function tique() {
  const cr = quintal.cronometro;
  if (!cr) return;
  const segundos = restante(cr, Date.now());
  if (cr.minutos && segundos <= 0) {
    if (cr.fase === 'pausa') terminarPausa();
    else terminarSessao(true);
    return;
  }
  const texto = relogio(segundos);
  el('relogio').textContent = texto;
  document.title = `${texto} · ${cr.fase === 'pausa' ? 'Pausa' : 'Cultivando'}`;
}

/** Redesenha tudo: botões, escolhas e a faixa da pausa. */
function mostrar() {
  const cr = quintal.cronometro;
  const { minutos } = quintal.escolha;
  const cultivando = cr?.fase === 'sessao';
  const naPausa = cr?.fase === 'pausa';
  el('escolhas-da-sessao').hidden = Boolean(cr);
  for (const opcao of document.querySelectorAll('[name="duracao"]'))
    opcao.checked = Number(opcao.value) === minutos;
  const lista = alvos(minutos);
  const seletor = el('alvo-da-sessao');
  seletor.replaceChildren(
    ...lista.map(([value, textContent]) => criar('option', { value, textContent }))
  );
  seletor.value = lista.some(([v]) => v === quintal.escolha.alvo) ? quintal.escolha.alvo : '';
  el('planta-da-sessao').replaceChildren(plantaDaSessao(cr ? cr.alvo : seletor.value));
  el('fase-da-sessao').textContent = naPausa
    ? 'Pausa'
    : cultivando
      ? cr.pausadoEm
        ? 'Sessão parada · a planta espera'
        : lista.find(([v]) => v === cr.alvo)?.[1] || 'Cultivando'
      : '';
  el('comecar').hidden = Boolean(cr);
  el('parar-um-pouco').hidden = !cultivando;
  el('parar-um-pouco').textContent = cr?.pausadoEm ? 'Continuar' : 'Parar um pouco';
  el('encerrar').hidden = !cr;
  el('encerrar').textContent = naPausa
    ? 'Encerrar a pausa'
    : cr?.minutos
      ? 'Encerrar antes'
      : 'Terminar';
  el('banho-na-pausa').hidden = !naPausa;
  el('som-do-fim').checked = quintal.som;
  if (!cr) {
    el('relogio').textContent = minutos ? relogio(minutos * 60) : 'livre';
    document.title = TITULO;
  }
  const deHoje = quintal.sessoes.filter((s) => s.dia === diaDe());
  const soma = deHoje.reduce((t, s) => t + s.minutos, 0);
  el('hoje-no-cultivo').textContent = deHoje.length
    ? `Hoje: ${deHoje.length} ${deHoje.length === 1 ? 'sessão' : 'sessões'}, ${emHoras(soma)}`
    : 'Nenhuma sessão hoje ainda.';
  tique();
}

export function iniciarCronometro() {
  for (const opcao of document.querySelectorAll('[name="duracao"]'))
    opcao.addEventListener('change', () =>
      mudar((q) => {
        q.escolha.minutos = Number(opcao.value);
      })
    );
  el('alvo-da-sessao').addEventListener('change', (e) =>
    mudar((q) => {
      q.escolha.alvo = e.target.value;
    })
  );
  el('som-do-fim').addEventListener('change', (e) =>
    mudar((q) => {
      q.som = e.target.checked;
    })
  );
  el('comecar').addEventListener('click', () => {
    mudar((q) => {
      const { minutos } = q.escolha;
      const alvo = el('alvo-da-sessao').value;
      q.cronometro = {
        fase: 'sessao',
        minutos,
        inicio: Date.now(),
        pausadoEm: null,
        parado: 0,
        alvo,
      };
    });
    el('parar-um-pouco').focus();
    avisar('Sessão começou. Bom cultivo!');
  });
  el('parar-um-pouco').addEventListener('click', () => {
    mudar(({ cronometro: cr }) => {
      if (cr.pausadoEm) {
        cr.parado += Date.now() - cr.pausadoEm;
        cr.pausadoEm = null;
      } else cr.pausadoEm = Date.now();
    });
  });
  el('encerrar').addEventListener('click', () => {
    if (quintal.cronometro.fase === 'pausa') terminarPausa();
    else terminarSessao(false);
    (el('comecar').hidden ? el('encerrar') : el('comecar')).focus();
  });
  document.addEventListener('quintal-mudou', mostrar);
  // Voltou para a aba: acerta o relógio na hora, sem esperar o próximo segundo.
  document.addEventListener('visibilitychange', () => document.hidden || tique());
  setInterval(tique, 1000);
  mostrar();
}
