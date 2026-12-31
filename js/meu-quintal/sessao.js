/**
 * Meu Quintal: a sessão do Tempo de Cultivo
 * -----------------------------------------
 * O que acontece com o tempo: o relógio andando, o fim da sessão, o que ela rega e a pausa.
 * Funciona nas quatro páginas do Meu Quintal, para a sessão terminar na hora certa mesmo que a
 * pessoa esteja em outra. Os botões e as escolhas ficam no cronometro.js, só na página Hoje.
 *
 * O tempo é calculado pela hora de início, e não contando segundos: dá para fechar a aba, ir
 * brincar no Quintal e voltar, que a conta continua certa.
 */
import { quintal, mudar, reler, novoId } from './dados.js';
import { registrarAchado } from '../especies/achados.js';
import {
  PAUSAS,
  SESSAO_CURTA,
  diaDe,
  restante,
  relogio,
  emHoras,
  faseDaArvore,
  faseDoCacto,
} from './contas.js';
import { nomeDaPlanta, nomeDaSessao, proximaOrquidea } from './plantas.js';
import { avisar } from './pagina.js';

const TITULO = document.title;
/** Uma sessão livre esquecida ligada conta no máximo quatro horas. */
const LIMITE_LIVRE = 240;
/** Menos que isso não rega nada: foi só um ensaio. */
const MINIMO = 5;

/** Quanto da meta já foi feito, na medida dela (as horas ficam guardadas em minutos). */
export const feitoDa = (meta) => (meta.medida === 'horas' ? meta.feito / 60 : meta.feito);

/**
 * Soma numa meta e, se ela se completou agora, entrega a orquídea. Devolve a frase do aviso, ou
 * '' se nada mudou. Usada pelo botão "+1" e pelo fim de uma sessão.
 */
export function somarNaMeta(q, id, quanto) {
  const meta = q.metas.find((m) => m.id === id);
  if (!meta || meta.concluida) return '';
  meta.feito += quanto;
  if (feitoDa(meta) < meta.alvo) return '';
  meta.concluida = diaDe();
  const ganhas = q.metas.map((m) => m.orquidea).filter(Boolean);
  // Quem já ganhou todas as orquídeas do bioma recebe uma de outro.
  for (const bioma of [meta.bioma, 'caatinga', 'cerrado', 'mata']) {
    const orquidea = proximaOrquidea(bioma, ganhas);
    if (!orquidea) continue;
    meta.orquidea = orquidea;
    registrarAchado(orquidea, [bioma]);
    return `Meta concluída: ${meta.nome}! Floresceu uma orquídea para você: ${nomeDaPlanta(orquidea)}. Ela foi para o Caderno de achados.`;
  }
  return `Meta concluída: ${meta.nome}! Você já ganhou todas as orquídeas do Sítio.`;
}

/** Rega o canteiro da sessão, se ele ainda não foi regado hoje. */
function regarCanteiro(q, id) {
  const c = q.canteiros.find((x) => x.id === id);
  const hoje = diaDe();
  if (!c || c.regas.includes(hoje)) return;
  c.regas.push(hoje);
  c.pousios = c.pousios.filter((d) => d !== hoje);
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
export function terminarSessao(completa) {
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

export function terminarPausa() {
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

/** Escreve o tempo em todo lugar da página que mostra o relógio (data-relogio). */
function escrever(texto) {
  for (const lugar of document.querySelectorAll('[data-relogio]')) lugar.textContent = texto;
}

/** Atualiza só o relógio (a cada segundo) e termina a fase quando o tempo acaba. */
export function tique() {
  const cr = quintal.cronometro;
  if (!cr) return;
  const segundos = restante(cr, Date.now());
  if (cr.minutos && segundos <= 0) {
    // Com o quintal aberto em duas abas, só a primeira que chegar aqui termina a sessão.
    reler();
    const guardada = quintal.cronometro;
    if (guardada?.inicio !== cr.inicio || guardada.fase !== cr.fase) return;
    if (cr.fase === 'pausa') terminarPausa();
    else terminarSessao(true);
    return;
  }
  const texto = relogio(segundos);
  escrever(texto);
  document.title = `${texto} · ${cr.fase === 'pausa' ? 'Pausa' : 'Cultivando'}`;
}

/** A faixa com o tempo, no alto da página: leva ao cronômetro. Some quando não há sessão. */
function mostrarFaixa() {
  const cr = quintal.cronometro;
  document.getElementById('sessao-agora').hidden = !cr;
  if (!cr) {
    document.title = TITULO;
    return;
  }
  const [tipo, alvo] = cr.alvo.split(':');
  document.getElementById('sessao-agora-fase').textContent =
    cr.fase === 'pausa'
      ? 'Pausa'
      : cr.pausadoEm
        ? 'Sessão parada'
        : `Cultivando ${nomeDaSessao(quintal, { tipo, alvo })}`.trim();
  tique();
}

export function iniciarSessao() {
  document.addEventListener('quintal-mudou', mostrarFaixa);
  // Voltou para a aba: acerta o relógio na hora, sem esperar o próximo segundo.
  document.addEventListener('visibilitychange', () => document.hidden || tique());
  setInterval(tique, 1000);
  mostrarFaixa();
}
