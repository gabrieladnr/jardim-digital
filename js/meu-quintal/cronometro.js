/**
 * Meu Quintal: Tempo de Cultivo
 * -----------------------------
 * A tela do cronômetro de foco, na página Hoje. A pessoa escolhe a duração e o que a sessão vai
 * regar; quando acaba, começa a pausa, que é hora do banho de mangueira com a Matilde. O tempo e
 * o fim de cada sessão ficam no sessao.js.
 */
import { quintal, mudar } from './dados.js';
import {
  SESSAO_CURTA,
  diaDe,
  relogio,
  emHoras,
  canteiroVale,
  faseDaPlanta,
  faseDaArvore,
  faseDoCacto,
} from './contas.js';
import { desenhoDaFase, nomeDaPlanta } from './plantas.js';
import { criar, avisar } from './pagina.js';
import { terminarSessao, terminarPausa, tique } from './sessao.js';

const el = (id) => document.getElementById(id);

/** Para o que uma sessão pode valer: [valor, texto]. Cacto só aceita sessão curta. */
function alvos(minutos) {
  const hoje = diaDe();
  const curta = !minutos || minutos <= SESSAO_CURTA;
  return [
    ['', 'Só cultivar'],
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

/** O desenho em cima do relógio: a planta que a sessão está regando. */
function plantaDaSessao(alvo) {
  const [tipo, id] = alvo.split(':');
  const achar = (lista) => quintal[lista].find((x) => x.id === id);
  const arvore = tipo === 'pomar' && achar('pomar');
  if (arvore) return desenhoDaFase(arvore.planta, Math.max(1, faseDaArvore(arvore.minutos).indice));
  const cacto = tipo === 'cacto' && achar('cactos');
  if (cacto) return desenhoDaFase(cacto.planta, Math.max(2, faseDoCacto(cacto.sessoes).indice));
  const canteiro = tipo === 'canteiro' && achar('canteiros');
  if (canteiro) {
    const fase = faseDaPlanta(canteiro.regas.length, canteiro.porte);
    return desenhoDaFase(canteiro.planta, Math.max(1, fase.indice));
  }
  return desenhoDaFase('', 1);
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
  mostrar();
}
