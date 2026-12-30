/**
 * Meu Quintal: os canteiros
 * -------------------------
 * Cada hábito, tarefa ou projeto de estudo é um canteiro, com a planta que a pessoa escolheu. Marcar é regar, e descansar é
 * deixar a terra em pousio. A planta cresce pelo total de regas: esquecer um dia não mata.
 */
import { quintal, mudar, novoId } from './dados.js';
import {
  diaDe,
  semanaDe,
  estacaoDe,
  diaCurto,
  faseDaPlanta,
  semanaDoCanteiro,
  mesDoCanteiro,
  podePousio,
  canteiroVale,
} from './contas.js';
import { desenhoDaFase, nomeDaPlanta } from './plantas.js';
import { nomeDoTipo } from './sincronia.js';
import {
  criar,
  botao,
  barra,
  redesenhar,
  avisar,
  botaoDeApagar,
  escolherPlanta,
} from './pagina.js';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/** Marca ou desmarca o dia de hoje numa lista ("regas" ou "pousios"), tirando da outra. */
function marcarHoje(id, lista) {
  const hoje = diaDe();
  const outra = lista === 'regas' ? 'pousios' : 'regas';
  let frase = '';
  mudar((q) => {
    const c = q.canteiros.find((x) => x.id === id);
    const antes = faseDaPlanta(c.regas.length);
    if (c[lista].includes(hoje)) {
      c[lista] = c[lista].filter((d) => d !== hoje);
      frase = `${c.nome}: marca de hoje tirada.`;
      return;
    }
    c[lista].push(hoje);
    c[outra] = c[outra].filter((d) => d !== hoje);
    const depois = faseDaPlanta(c.regas.length);
    frase =
      lista === 'pousios'
        ? `${c.nome} está em pousio hoje. A terra descansa.`
        : depois.indice > antes.indice
          ? `${c.nome}: regado! A planta mudou de fase: ${depois.nome}.`
          : `${c.nome}: regado!`;
  });
  avisar(frase);
}

/** Rega um canteiro por fora dos botões (quando a sessão do Tempo de Cultivo é dele). */
export function regarCanteiro(q, id) {
  const c = q.canteiros.find((x) => x.id === id);
  const hoje = diaDe();
  if (!c || c.regas.includes(hoje)) return;
  c.regas.push(hoje);
  c.pousios = c.pousios.filter((d) => d !== hoje);
}

function cartao(c) {
  const hoje = diaDe();
  const regado = c.regas.includes(hoje);
  const pousio = c.pousios.includes(hoje);
  const fase = faseDaPlanta(c.regas.length);
  const semana = semanaDoCanteiro(c, semanaDe(hoje));
  const { semanas, meses } = mesDoCanteiro(c, hoje);
  const crescimento = fase.proxima
    ? barra(c.regas.length, fase.proxima, `Regas até a próxima fase de ${c.nome}`)
    : null;
  const regar = botao(regado ? '✓ Regado hoje' : '💧 Regar hoje', () => marcarHoje(c.id, 'regas'), {
    foco: `rega-${c.id}`,
    rotulo: regado ? `${c.nome}: regado hoje. Desmarcar` : `Regar hoje: ${c.nome}`,
    classe: regado ? 'feito' : '',
  });
  const descansar = botao(
    pousio ? 'Sair do pousio' : 'Pousio hoje',
    () => marcarHoje(c.id, 'pousios'),
    {
      foco: `pousio-${c.id}`,
      rotulo: pousio ? `${c.nome}: sair do pousio` : `Pousio hoje: ${c.nome}`,
      classe: 'discreto',
    }
  );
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
        textContent: `${nomeDoTipo(c.tipo)} · ${nomeDaPlanta(c.planta)}`,
      }),
      criar('p', {
        textContent: `${pousio ? 'em pousio · a terra descansa' : fase.nome} · ${plural(c.regas.length, 'rega', 'regas')}`,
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
        regar,
        descansar,
        botaoDeApagar(
          'Tirar',
          () => {
            mudar((q) => {
              q.canteiros.find((x) => x.id === c.id).arquivado = true;
            });
            avisar(`${c.nome} saiu dos canteiros. O que você regou continua na Cesta da Estação.`);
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

/** Exemplos de cada tipo, para quem não sabe por onde começar. */
const EXEMPLOS = {
  habito: ['Caminhar', 'Ler 20 minutos', 'Dormir antes das 23h'],
  tarefa: ['Regar as plantas de casa', 'Organizar a mesa', 'Responder mensagens atrasadas'],
  estudo: ['Um ano de inglês', 'Curso de fotografia', 'Escrever o trabalho final'],
};

function mostrarExemplos(form) {
  const exemplos = EXEMPLOS[new FormData(form).get('tipo')];
  document
    .getElementById('exemplos-de-canteiro')
    .replaceChildren(...exemplos.map((value) => criar('option', { value })));
  document.getElementById('dica-de-canteiro').textContent = `Por exemplo: ${exemplos.join(', ')}.`;
}

/** Lê o formulário e planta o canteiro novo. */
function plantar(form) {
  const dados = new FormData(form);
  const hoje = diaDe();
  const nome = dados.get('nome').trim();
  if (!nome) return;
  const pousio = dados.get('pousio');
  mudar((q) =>
    q.canteiros.push({
      id: novoId(),
      nome,
      tipo: dados.get('tipo'),
      planta: dados.get('planta'),
      vezes: Number(dados.get('vezes')),
      falha: dados.get('falha'),
      pousioMax: pousio === '' ? null : Number(pousio),
      criado: hoje,
      ate: dados.get('quando') === 'estacao' ? estacaoDe(hoje).fim : '',
      arquivado: false,
      regas: [],
      pousios: [],
    })
  );
  form.closest('details').open = false;
  form.elements.nome.value = '';
  avisar(`${nome} foi plantado. A primeira rega faz a semente brotar.`);
}

export function iniciarCanteiros() {
  const form = document.getElementById('form-canteiro');
  escolherPlanta(document.getElementById('planta-do-canteiro'), 'canteiro');
  const agora = estacaoDe(diaDe());
  document.getElementById('so-esta-estacao').textContent =
    `Só no ${agora.nome} (até ${diaCurto(agora.fim)})`.replace('no Primavera', 'na Primavera');
  for (const radio of form.elements.tipo)
    radio.addEventListener('change', () => mostrarExemplos(form));
  mostrarExemplos(form);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    plantar(form);
  });
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
