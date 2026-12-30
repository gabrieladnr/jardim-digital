/**
 * Meu Quintal: metas, pomar e cactos
 * ----------------------------------
 * O que cresce com o Tempo de Cultivo. Meta de estudo concluída dá de presente uma orquídea do
 * bioma, que entra também no Caderno de achados. Cada bloco de 2 horas cresce uma árvore do
 * pomar, e cada sessão curta rega um cacto.
 */
import { quintal, mudar, novoId } from './dados.js';
import { registrarAchado } from '../especies/achados.js';
import { BLOCO, diaDe, diaCurto, estacaoDe, faseDaArvore, faseDoCacto, emHoras } from './contas.js';
import {
  desenhoDaFase,
  nomeDaPlanta,
  proximaOrquidea,
  biomaDaTela,
  nomesDosBiomas,
} from './plantas.js';
import {
  criar,
  botao,
  barra,
  redesenhar,
  avisar,
  botaoDeApagar,
  escolherPlanta,
} from './pagina.js';

/** O nome de cada jeito de medir uma meta: [um, vários]. */
const MEDIDAS = {
  horas: ['hora', 'horas'],
  sessoes: ['sessão', 'sessões'],
  aulas: ['aula ou capítulo', 'aulas ou capítulos'],
};

/** Quanto da meta já foi feito, na medida dela (as horas ficam guardadas em minutos). */
const feitoDa = (meta) => (meta.medida === 'horas' ? meta.feito / 60 : meta.feito);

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

const apagar = (lista, item, nome) =>
  botaoDeApagar(
    'Apagar',
    () => {
      mudar((q) => {
        q[lista] = q[lista].filter((x) => x.id !== item.id);
        if (q.escolha.alvo.endsWith(item.id)) q.escolha.alvo = '';
      });
      avisar(`${nome}: apagado.`);
    },
    { rotulo: `Apagar ${nome}` }
  );

function cartaoDaMeta(meta) {
  const feito = feitoDa(meta);
  const [uma, varias] = MEDIDAS[meta.medida] || MEDIDAS.sessoes;
  const quanto = meta.medida === 'horas' ? emHoras(meta.feito) : String(meta.feito);
  const progresso = `${quanto} de ${meta.alvo} ${meta.alvo === 1 ? uma : varias}`;
  return criar(
    'li',
    { className: 'colheita' + (meta.concluida ? ' colheita-pronta' : '') },
    desenhoDaFase(meta.orquidea || '', meta.concluida && meta.orquidea ? 4 : 1),
    criar(
      'div',
      {},
      criar('h4', { textContent: meta.nome }),
      criar('p', {
        textContent: meta.concluida
          ? `Concluída em ${diaCurto(meta.concluida, true)} · ${progresso}`
          : `${progresso}${meta.ate ? ` · até ${diaCurto(meta.ate, true)}` : ''}`,
      }),
      barra(feito, meta.alvo, `Meta ${meta.nome}`),
      criar('p', {
        className: 'miudo',
        textContent: meta.orquidea
          ? `Floresceu: ${nomeDaPlanta(meta.orquidea)}`
          : meta.concluida
            ? ''
            : `O presente é uma orquídea · ${nomesDosBiomas[meta.bioma]}`,
      }),
      criar(
        'p',
        { className: 'botoes' },
        meta.medida === 'aulas' &&
          !meta.concluida &&
          botao(
            '+1',
            () => {
              let frase = '';
              mudar((q) => {
                frase = somarNaMeta(q, meta.id, 1);
              });
              avisar(frase || `${meta.nome}: mais uma.`);
            },
            { foco: `mais-${meta.id}`, rotulo: `Mais uma aula ou capítulo em ${meta.nome}` }
          ),
        apagar('metas', meta, meta.nome)
      )
    )
  );
}

function cartaoDaArvore(arvore) {
  const fase = faseDaArvore(arvore.minutos);
  const nome = nomeDaPlanta(arvore.planta);
  return criar(
    'li',
    { className: 'colheita' },
    desenhoDaFase(arvore.planta, fase.indice),
    criar(
      'div',
      {},
      criar('h4', { textContent: nome }),
      criar('p', {
        textContent: `${fase.nome} · ${fase.blocos} ${fase.blocos === 1 ? 'bloco' : 'blocos'} de 2 h`,
      }),
      barra(fase.resto, BLOCO, `Bloco de 2 horas da árvore ${nome}`),
      criar('p', { className: 'miudo', textContent: `Neste bloco: ${emHoras(fase.resto)} de 2 h` }),
      criar('p', { className: 'botoes' }, apagar('pomar', arvore, nome))
    )
  );
}

function cartaoDoCacto(cacto) {
  const fase = faseDoCacto(cacto.sessoes);
  const nome = nomeDaPlanta(cacto.planta);
  return criar(
    'li',
    { className: 'colheita' },
    desenhoDaFase(cacto.planta, Math.min(fase.indice, 3)),
    criar(
      'div',
      {},
      criar('h4', { textContent: nome }),
      criar('p', {
        textContent: `${fase.nome} · ${cacto.sessoes} ${cacto.sessoes === 1 ? 'sessão curta' : 'sessões curtas'}`,
      }),
      fase.proxima && barra(cacto.sessoes, fase.proxima, `Próxima fase do cacto ${nome}`),
      criar('p', { className: 'botoes' }, apagar('cactos', cacto, nome))
    )
  );
}

function mostrar() {
  for (const [lista, cartao, vazio] of [
    ['metas', cartaoDaMeta, 'Nenhuma meta ainda.'],
    ['pomar', cartaoDaArvore, 'Nenhuma árvore ainda.'],
    ['cactos', cartaoDoCacto, 'Nenhum cacto ainda.'],
  ]) {
    const itens = quintal[lista].map(cartao);
    redesenhar(
      document.getElementById(`lista-de-${lista}`),
      ...(itens.length ? itens : [criar('li', { className: 'miudo', textContent: vazio })])
    );
  }
}

/** Liga um formulário: `criarItem` recebe os dados e devolve o item novo, ou null. */
function ligar(idDoForm, lista, criarItem, frase) {
  const form = document.getElementById(idDoForm);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const item = criarItem(new FormData(form));
    if (!item) return;
    mudar((q) => q[lista].push({ id: novoId(), ...item }));
    form.closest('details').open = false;
    avisar(frase(item));
  });
}

export function iniciarColheitas() {
  escolherPlanta(document.getElementById('planta-do-pomar'), 'pomar');
  escolherPlanta(document.getElementById('planta-do-cacto'), 'cacto');
  document.querySelector('#form-meta [name="ate"]').value = estacaoDe(diaDe()).fim;
  ligar(
    'form-meta',
    'metas',
    (d) =>
      d.get('nome').trim() && {
        nome: d.get('nome').trim(),
        medida: d.get('medida'),
        alvo: Math.max(1, Number(d.get('alvo')) || 1),
        feito: 0,
        ate: d.get('ate') || '',
        bioma: biomaDaTela(),
        concluida: '',
        orquidea: '',
      },
    (m) => `Meta criada: ${m.nome}.`
  );
  ligar(
    'form-pomar',
    'pomar',
    (d) => d.get('planta') && { planta: d.get('planta'), minutos: 0 },
    (a) => `${nomeDaPlanta(a.planta)} no pomar. Cada bloco de 2 horas faz a árvore crescer.`
  );
  ligar(
    'form-cacto',
    'cactos',
    (d) => d.get('planta') && { planta: d.get('planta'), sessoes: 0 },
    (c) => `${nomeDaPlanta(c.planta)} plantado. Cada sessão curta é uma rega.`
  );
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
