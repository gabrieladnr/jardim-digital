/**
 * Meu Quintal: plantar um canteiro
 * --------------------------------
 * O formulário da página Hoje. São três perguntas: o nome, quanto tempo leva cada vez e quantas
 * vezes por semana. O tempo decide o porte da planta (js/meu-quintal/contas.js), e uma planta
 * daquele porte já vem sorteada: quem quiser outra toca em Trocar. O resto fica em "Mais opções".
 */
import { quintal, mudar, novoId } from './dados.js';
import { diaDe, diaCurto, estacaoDe, canteiroVale } from './contas.js';
import { plantasPara, nomeDaPlanta, desenhoInteiro } from './plantas.js';
import { criar, avisar, escolherPlanta } from './pagina.js';

const el = (id) => document.getElementById(id);

/** Uma planta do porte, no bioma da tela, de preferência uma que a pessoa ainda não tem. */
function sortear(porte) {
  const hoje = diaDe();
  const usadas = new Set(
    quintal.canteiros.filter((c) => canteiroVale(c, hoje)).map((c) => c.planta)
  );
  const todas = plantasPara(porte).flatMap((g) => g.plantas);
  const novas = todas.filter((p) => !usadas.has(p.cientifico));
  const lista = novas.length ? novas : todas;
  return lista[Math.floor(Math.random() * lista.length)].cientifico;
}

/** Mostra a planta escolhida no formulário: o desenho e o nome. */
function mostrarPlanta(form) {
  const planta = new FormData(form).get('planta');
  const desenho = desenhoInteiro(planta);
  if (desenho) el('desenho-da-planta').replaceChildren(desenho);
  el('nome-da-planta').textContent = nomeDaPlanta(planta);
}

/** Troca a lista de plantas pela do porte marcado e sorteia uma. */
function trocarPorte(form) {
  const porte = new FormData(form).get('porte');
  escolherPlanta(el('planta-do-canteiro'), porte, sortear(porte));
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
      porte: dados.get('porte'),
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
  form.reset();
  abrirEscolha(false);
  trocarPorte(form);
  form.closest('details').open = false;
  form.closest('details').querySelector('summary').focus();
  avisar(`${nome} foi plantado. No primeiro dia feito, a semente brota.`);
}

export function iniciarPlantar() {
  const form = el('form-canteiro');
  const agora = estacaoDe(diaDe());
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
      trocarPorte(form);
    });
  // Escolher uma planta ou trocar de bioma na lista muda a que aparece no formulário.
  el('planta-do-canteiro').addEventListener('change', () => mostrarPlanta(form));
  el('trocar-planta').addEventListener('click', () =>
    abrirEscolha(el('planta-do-canteiro').hidden)
  );
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    plantar(form);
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
