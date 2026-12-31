/**
 * Meu Quintal: os canteiros
 * -------------------------
 * Cada hábito, tarefa ou projeto longo é um canteiro, com a planta que a pessoa escolheu. Marcar
 * o dia como feito é regar a planta (por isso os dias feitos se chamam "regas" no código), e o
 * dia de descanso é o pousio. A planta cresce pelo total de dias feitos: esquecer não mata.
 */
import { quintal, mudar } from './dados.js';
import {
  diaDe,
  semanaDe,
  diaCurto,
  faseDaPlanta,
  semanaDoCanteiro,
  mesDoCanteiro,
  podePousio,
  canteiroVale,
} from './contas.js';
import { desenhoDaFase, nomeDaPlanta } from './plantas.js';
import { nomeDoTipo } from './sincronia.js';
import { criar, botao, barra, redesenhar, avisar, botaoDeApagar } from './pagina.js';
import { iniciarPlantar, mudarCanteiro } from './plantar.js';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** Marca ou desmarca o dia de hoje numa lista ("regas" ou "pousios"), tirando da outra. */
function marcarHoje(id, lista) {
  const hoje = diaDe();
  const outra = lista === 'regas' ? 'pousios' : 'regas';
  let frase = '';
  mudar((q) => {
    const c = q.canteiros.find((x) => x.id === id);
    const antes = faseDaPlanta(c.regas.length, c.porte);
    if (c[lista].includes(hoje)) {
      c[lista] = c[lista].filter((d) => d !== hoje);
      frase = `${c.nome}: marca de hoje tirada.`;
      return;
    }
    c[lista].push(hoje);
    c[outra] = c[outra].filter((d) => d !== hoje);
    const depois = faseDaPlanta(c.regas.length, c.porte);
    frase =
      lista === 'pousios'
        ? `${c.nome}: hoje é dia de descanso.`
        : depois.indice > antes.indice
          ? `${c.nome}: feito! A planta mudou de fase: ${depois.nome}.`
          : `${c.nome}: feito! A planta foi regada.`;
  });
  avisar(frase);
}

function cartao(c) {
  const hoje = diaDe();
  const feito = c.regas.includes(hoje);
  const pousio = c.pousios.includes(hoje);
  const fase = faseDaPlanta(c.regas.length, c.porte);
  const semana = semanaDoCanteiro(c, semanaDe(hoje));
  const { semanas, meses } = mesDoCanteiro(c, hoje);
  const crescimento = fase.proxima
    ? barra(c.regas.length, fase.proxima, `Dias feitos até a próxima fase de ${c.nome}`)
    : null;
  // Os dois botões funcionam como caixas de marcar: o texto é o mesmo, e o estado diz se vale.
  const marcar = botao(feito ? '✓ Feito hoje' : 'Feito hoje', () => marcarHoje(c.id, 'regas'), {
    foco: `rega-${c.id}`,
    rotulo: `Feito hoje: ${c.nome}`,
    classe: feito ? 'feito' : '',
  });
  marcar.setAttribute('aria-pressed', feito);
  const descansar = botao(
    pousio ? '✓ Pousio hoje' : 'Pousio hoje',
    () => marcarHoje(c.id, 'pousios'),
    {
      foco: `pousio-${c.id}`,
      rotulo: `Pousio hoje: ${c.nome}`,
      classe: pousio ? 'feito' : 'discreto',
    }
  );
  descansar.setAttribute('aria-pressed', pousio);
  if (!pousio && !podePousio(c, hoje)) {
    descansar.disabled = true;
    descansar.title = 'Você já usou os dias de pousio desta semana.';
  }
  return criar(
    'li',
    { className: 'canteiro', id: `canteiro-${c.id}` },
    desenhoDaFase(c.planta, pousio ? 'pousio' : fase.indice),
    criar(
      'div',
      { className: 'canteiro-texto' },
      criar('h3', { textContent: c.nome }),
      criar('p', {
        className: 'especie',
        textContent: `${nomeDoTipo(c.tipo)} · ${nomeDaPlanta(c.planta)}${c.sorteada ? ' (sorteada)' : ''}`,
      }),
      criar('p', {
        textContent: `${pousio ? 'em pousio · dia de descanso' : fase.nome} · ${plural(c.regas.length, 'dia feito', 'dias feitos')}`,
      }),
      crescimento,
      criar('p', {
        className: 'miudo',
        textContent:
          `Esta semana: ${semana.regas} de ${semana.meta}` +
          ` · mês: ${plural(semanas, 'semana', 'semanas')} de 4` +
          (meses ? ` · ${plural(meses, 'mês cumprido', 'meses cumpridos')}` : '') +
          (c.ate ? ` · até ${diaCurto(c.ate)}` : ''),
      }),
      criar(
        'p',
        { className: 'botoes' },
        marcar,
        descansar,
        botao(c.sorteada ? 'Escolher a planta' : 'Mudar', () => mudarCanteiro(c.id), {
          foco: `mudar-${c.id}`,
          rotulo: c.sorteada ? `Escolher a planta: ${c.nome}` : `Mudar: ${c.nome}`,
          classe: 'discreto',
        }),
        botaoDeApagar(
          'Tirar',
          () => {
            mudar((q) => {
              q.canteiros.find((x) => x.id === c.id).arquivado = true;
            });
            avisar(`${c.nome} saiu dos canteiros. O que você fez continua na Cesta da Estação.`);
          },
          { rotulo: `Tirar da lista: ${c.nome}`, pergunta: 'Tirar da lista?' }
        )
      )
    )
  );
}

function mostrar() {
  const lista = document.getElementById('lista-de-canteiros');
  const hoje = diaDe();
  const canteiros = quintal.canteiros.filter((c) => canteiroVale(c, hoje));
  redesenhar(lista, ...canteiros.map(cartao));
  document.getElementById('sem-canteiros').hidden = canteiros.length > 0;
}

export function iniciarCanteiros() {
  iniciarPlantar();
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
