/**
 * Meu Quintal: plantar ou mudar um canteiro
 * -----------------------------------------
 * O formulário da página Hoje. São três perguntas: o nome, quanto tempo leva cada vez e quantas
 * vezes por semana. O tempo decide o porte da planta (js/meu-quintal/contas.js), e uma planta
 * daquele porte já vem sorteada: quem quiser outra toca em Trocar. O resto fica em "Mais opções".
 *
 * O mesmo formulário muda um canteiro que já existe: vem preenchido, e os dias feitos continuam.
 */
import { quintal, mudar, novoId } from './dados.js';
import { diaDe, diaCurto, estacaoDe, canteiroVale, mudarVezes } from './contas.js';
import { plantasPara, nomeDaPlanta, desenhoInteiro, sortear } from './plantas.js';
import { criar, avisar, escolherPlanta } from './pagina.js';

const el = (id) => document.getElementById(id);

/** O id do canteiro que está sendo mudado, ou '' quando é para plantar um novo. */
let mudando = '';
/** Ao mudar, a planta que ele já tem: vale até a pessoa escolher outra ou trocar o tempo. */
let mantida = '';

const plantaEscolhida = (form) => mantida || new FormData(form).get('planta');

/** Mostra a planta escolhida no formulário: o desenho e o nome. */
function mostrarPlanta(form) {
  const planta = plantaEscolhida(form);
  const desenho = desenhoInteiro(planta);
  if (desenho) el('desenho-da-planta').replaceChildren(desenho);
  el('nome-da-planta').textContent = nomeDaPlanta(planta);
}

/** Troca a lista de plantas pela do porte marcado e sorteia uma. */
function trocarPorte(form) {
  const porte = new FormData(form).get('porte');
  const hoje = diaDe();
  const usadas = quintal.canteiros.filter((c) => canteiroVale(c, hoje)).map((c) => c.planta);
  escolherPlanta(el('planta-do-canteiro'), porte, mantida || sortear(porte, usadas));
  mostrarPlanta(form);
}

function abrirEscolha(aberta) {
  el('planta-do-canteiro').hidden = !aberta;
  el('trocar-planta').setAttribute('aria-expanded', aberta);
  el('trocar-planta').textContent = aberta ? 'Pronto' : 'Trocar';
}

/**
 * As duas plantas desenhadas em cada cartão de tempo: uma de cada grupo, do bioma da tela. É a
 * segunda da lista porque a primeira da Horta da Mata parece uma árvore.
 */
function desenharCartoes() {
  for (const lugar of document.querySelectorAll('[data-desenhos]'))
    lugar.replaceChildren(
      ...plantasPara(lugar.dataset.desenhos).map((g) => desenhoInteiro(g.plantas[1].cientifico))
    );
}

/** O que o formulário diz de um canteiro, novo ou mudado. */
function lerFormulario(form) {
  const dados = new FormData(form);
  const pousio = dados.get('pousio');
  return {
    nome: dados.get('nome').trim(),
    tipo: dados.get('tipo'),
    porte: dados.get('porte'),
    planta: plantaEscolhida(form),
    vezes: Number(dados.get('vezes')),
    falha: dados.get('falha'),
    pousioMax: pousio === '' ? null : Number(pousio),
    ate: dados.get('quando'),
  };
}

/** Volta o formulário ao começo, fechado, para plantar um novo. */
function fechar(form) {
  mudando = '';
  mantida = '';
  form.reset();
  el('so-ate-o-dia').hidden = true;
  form.classList.remove('mudando');
  el('titulo-de-plantar').textContent = '＋ Plantar um canteiro';
  form.querySelector('.plantar').textContent = '🌱 Plantar';
  abrirEscolha(false);
  trocarPorte(form);
  form.closest('details').open = false;
}

function plantar(form) {
  const novo = lerFormulario(form);
  if (!novo.nome) return;
  mudar((q) =>
    q.canteiros.push({
      id: novoId(),
      ...novo,
      criado: diaDe(),
      arquivado: false,
      regas: [],
      pousios: [],
    })
  );
  fechar(form);
  form.closest('details').querySelector('summary').focus();
  avisar(`${novo.nome} foi plantado. No primeiro dia feito, a semente brota.`);
}

function salvar(form) {
  const id = mudando;
  const { vezes, ...novo } = lerFormulario(form);
  if (!novo.nome) return;
  mudar((q) => {
    const c = q.canteiros.find((x) => x.id === id);
    if (!c) return;
    Object.assign(c, novo);
    mudarVezes(c, vezes, diaDe());
    delete c.sorteada;
  });
  fechar(form);
  voltarAoCanteiro(id);
  avisar(`${novo.nome}: mudança guardada. Os dias feitos continuam.`);
}

const voltarAoCanteiro = (id) =>
  document.querySelector(`[data-foco="mudar-${CSS.escape(id)}"]`)?.focus();

/** Abre o formulário preenchido com um canteiro que já existe. */
export function mudarCanteiro(id) {
  const c = quintal.canteiros.find((x) => x.id === id);
  const form = el('form-canteiro');
  fechar(form);
  mudando = id;
  mantida = c.planta;
  const outroDia = c.ate && c.ate !== estacaoDe(diaDe()).fim;
  if (outroDia) {
    Object.assign(el('so-ate-o-dia'), { hidden: false, value: c.ate });
    el('so-ate-o-dia').textContent = `Até ${diaCurto(c.ate, true)}`;
  }
  for (const [campo, valor] of Object.entries({
    nome: c.nome,
    porte: c.porte || 'media',
    vezes: String(c.vezes),
    tipo: c.tipo || 'habito',
    quando: c.ate,
    falha: c.falha || 'segue',
    pousio: String(c.pousioMax ?? ''),
  }))
    form.elements[campo].value = valor;
  form.elements.tipo.dispatchEvent(new Event('change')); // o tipo já está escolhido
  form.classList.add('mudando');
  el('titulo-de-plantar').textContent = `Mudar: ${c.nome}`;
  form.querySelector('.plantar').textContent = 'Guardar a mudança';
  trocarPorte(form);
  if (c.sorteada) abrirEscolha(true);
  form.closest('details').open = true;
  form.closest('details').scrollIntoView();
  form.closest('details').querySelector('summary').focus({ preventScroll: true });
}

export function iniciarPlantar() {
  const form = el('form-canteiro');
  const agora = estacaoDe(diaDe());
  el('so-esta-estacao').value = agora.fim;
  el('so-esta-estacao').textContent = `Só no ${agora.nome} (até ${diaCurto(agora.fim)})`.replace(
    'no Primavera',
    'na Primavera'
  );
  // Um projeto longo costuma ser o cartão "Bastante". Quem mexe no tipo é quem manda.
  let escolheuTipo = false;
  form.elements.tipo.addEventListener('change', () => {
    escolheuTipo = true;
  });
  form.addEventListener('reset', () => {
    escolheuTipo = false;
  });
  for (const radio of form.elements.porte)
    radio.addEventListener('change', () => {
      if (!escolheuTipo) form.elements.tipo.value = radio.value === 'grande' ? 'estudo' : 'habito';
      mantida = ''; // outro tempo pede uma planta de outro porte
      trocarPorte(form);
    });
  // Escolher uma planta ou trocar de bioma na lista muda a que aparece no formulário.
  el('planta-do-canteiro').addEventListener('change', () => {
    mantida = '';
    mostrarPlanta(form);
  });
  el('desistir-da-mudanca').addEventListener('click', () => {
    const id = mudando;
    fechar(form);
    voltarAoCanteiro(id);
  });
  el('trocar-planta').addEventListener('click', () =>
    abrirEscolha(el('planta-do-canteiro').hidden)
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (mudando) salvar(form);
    else plantar(form);
  });
  el('exemplos-de-canteiro').replaceChildren(
    ...[
      'Caminhar',
      'Ler 20 minutos',
      'Organizar a mesa',
      'Um ano de inglês',
      'Montar o portfólio',
    ].map((value) => criar('option', { value }))
  );
  desenharCartoes();
  trocarPorte(form);
}
