/**
 * Meu Quintal: Projeto do ano
 * ---------------------------
 * Um projeto com começo e fim, planejado em blocos de 2 horas de pomar por estação, ao lado do
 * que foi feito de verdade.
 */
import { quintal, mudar } from './dados.js';
import { diaDe, diaCurto, somarDias, estacoesEntre, resumoDoPeriodo } from './contas.js';
import { criar, barra, redesenhar, avisar, botaoDeApagar } from './pagina.js';

const el = (id) => document.getElementById(id);
const maior = (a, b) => (a > b ? a : b);
const menor = (a, b) => (a < b ? a : b);

/** Um campo de blocos para cada estação do período escolhido no formulário. */
function mostrarEstacoes() {
  const form = el('form-projeto');
  const { inicio, fim } = form.elements;
  const antes = Object.fromEntries(new FormData(form));
  const valido = inicio.value && fim.value && inicio.value <= fim.value;
  // Até 8 estações: dois anos, que já é bastante coisa para um projeto só.
  const estacoes = valido ? estacoesEntre(inicio.value, fim.value).slice(0, 8) : [];
  el('blocos-por-estacao').replaceChildren(
    ...estacoes.map((e) =>
      criar(
        'label',
        { className: 'campo' },
        e.nome,
        criar('input', {
          type: 'number',
          name: `blocos-${e.id}`,
          min: 0,
          max: 500,
          inputMode: 'numeric',
          value: antes[`blocos-${e.id}`] ?? quintal.projeto?.blocos[e.id] ?? 10,
        })
      )
    )
  );
}

function mostrar() {
  const p = quintal.projeto;
  const lugar = el('projeto-do-ano');
  el('resumo-do-projeto').textContent = p ? 'Mudar o projeto' : '＋ Planejar um projeto';
  if (!p) return redesenhar(lugar);
  const linhas = estacoesEntre(p.inicio, p.fim)
    .slice(0, 8)
    .map((e) => {
      const feito = resumoDoPeriodo(quintal, maior(e.inicio, p.inicio), menor(e.fim, p.fim)).blocos;
      const plano = p.blocos[e.id] || 0;
      return criar(
        'li',
        {},
        criar('span', { textContent: e.nome }),
        barra(feito, plano || 1, `${e.nome}: blocos feitos`),
        criar('span', { textContent: `${feito} de ${plano}` })
      );
    });
  const hoje = diaDe();
  const dias =
    hoje < p.inicio ? 'ainda vai começar' : hoje > p.fim ? 'já terminou' : 'em andamento';
  redesenhar(
    lugar,
    criar('h3', { textContent: p.nome }),
    criar('p', {
      textContent: `${diaCurto(p.inicio, true)} a ${diaCurto(p.fim, true)} · ${dias}`,
    }),
    p.plano && criar('p', { className: 'plano', textContent: p.plano }),
    criar('p', {
      className: 'miudo',
      textContent: 'Blocos de 2 horas no pomar, feitos e planejados:',
    }),
    criar('ul', { className: 'plano-e-feito' }, ...linhas),
    botaoDeApagar(
      'Apagar o projeto',
      () => {
        mudar((q) => {
          q.projeto = null;
        });
        avisar('Projeto apagado. As sessões continuam guardadas.');
      },
      {}
    )
  );
}

export function iniciarProjeto() {
  const form = el('form-projeto');
  const p = quintal.projeto;
  form.elements.nome.value = p?.nome || '';
  form.elements.plano.value = p?.plano || '';
  form.elements.inicio.value = p?.inicio || diaDe();
  form.elements.fim.value = p?.fim || somarDias(diaDe(), 364);
  form.elements.inicio.addEventListener('change', mostrarEstacoes);
  form.elements.fim.addEventListener('change', mostrarEstacoes);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    if (!d.nome.trim()) return;
    if (d.inicio > d.fim) return avisar('A data do fim precisa vir depois do começo.');
    const blocos = {};
    for (const [nome, valor] of Object.entries(d))
      if (nome.startsWith('blocos-')) blocos[nome.slice(7)] = Math.max(0, Number(valor) || 0);
    mudar((q) => {
      q.projeto = {
        nome: d.nome.trim(),
        plano: d.plano.trim(),
        inicio: d.inicio,
        fim: d.fim,
        blocos,
      };
    });
    form.closest('details').open = false;
    avisar(`Projeto guardado: ${d.nome.trim()}.`);
  });
  mostrarEstacoes();
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
