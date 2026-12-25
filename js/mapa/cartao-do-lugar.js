/**
 * Cartão do lugar no celular
 * --------------------------
 * No celular (#164), tocar numa placa ou no desenho de um lugar não sai mais direto do
 * mapa: abre um balão junto do lugar, com o nome, a frase que explica o que há nele e o
 * botão "Entrar". Assim dá para espiar os lugares antes de entrar, e um toque sem querer,
 * enquanto se arrasta o mapa, não leva a pessoa para outra página.
 *
 * Só vale para toque em tela de celular ou tablet em pé (a mesma regra de
 * js/mapa/mapa-celular.js). Com mouse ou teclado, a placa continua levando direto ao lugar.
 * O texto do balão vem do `title` da placa ("Nome — frase").
 */

const CELULAR = matchMedia('(max-width:600px),(orientation:portrait) and (max-width:1100px)');
let ultimoToque = 'mouse';

/** Diz se o toque de agora abre o balão (usado também por js/mapa/legendas.js). */
export function toqueAbreCartao() {
  return CELULAR.matches && ultimoToque !== 'mouse' && ultimoToque !== 'teclado';
}

/** Monta o balão (escondido) com o nome, a frase, o botão "Entrar" e o botão de fechar. */
function criarCartao() {
  const cartao = document.createElement('div');
  cartao.className = 'mapa-cartao';
  cartao.hidden = true;
  cartao.setAttribute('role', 'dialog');
  cartao.setAttribute('aria-labelledby', 'mapa-cartao-nome');
  const nome = Object.assign(document.createElement('p'), {
    className: 'mapa-cartao-nome',
    id: 'mapa-cartao-nome',
  });
  const frase = Object.assign(document.createElement('p'), { className: 'mapa-cartao-frase' });
  const entrar = Object.assign(document.createElement('a'), {
    className: 'btn mapa-cartao-entrar',
    textContent: 'Entrar',
  });
  const fechar = Object.assign(document.createElement('button'), {
    type: 'button',
    className: 'mapa-cartao-fechar',
    textContent: '×',
  });
  fechar.setAttribute('aria-label', 'Fechar o cartão');
  cartao.append(fechar, nome, frase, entrar);
  return { cartao, nome, frase, entrar, fechar };
}

export function iniciarCartaoDoLugar() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  const { cartao, nome, frase, entrar, fechar } = criarCartao();
  mapa.append(cartao);
  let placaAtual = null;

  // Guarda como foi o último toque: dedo, caneta, mouse ou teclado.
  document.addEventListener('pointerdown', (e) => (ultimoToque = e.pointerType), {
    capture: true,
    passive: true,
  });
  document.addEventListener('keydown', () => (ultimoToque = 'teclado'), { capture: true });

  /** Põe o balão embaixo da placa (ou em cima, perto da borda), dentro do mapa. */
  function posicionar(placa) {
    const caixa = mapa.getBoundingClientRect();
    const alvo = placa.getBoundingClientRect();
    const largura = cartao.offsetWidth;
    const altura = cartao.offsetHeight;
    const centro = alvo.left + alvo.width / 2 - caixa.left;
    const esquerda = Math.min(Math.max(centro - largura / 2, 4), caixa.width - largura - 4);
    const embaixo = alvo.bottom - caixa.top + 6;
    const topo = embaixo + altura > caixa.height - 4 ? alvo.top - caixa.top - altura - 6 : embaixo;
    cartao.style.left = `${esquerda}px`;
    cartao.style.top = `${Math.max(topo, 4)}px`;
    // No celular o mapa rola para os lados: traz o balão inteiro para a tela.
    cartao.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  /** Abre o balão de uma placa e põe o foco no "Entrar", para o leitor de tela anunciar. */
  function abrir(placa) {
    const [titulo, ...resto] = (placa.getAttribute('title') || placa.textContent).split(' — ');
    nome.textContent = titulo.trim();
    frase.textContent = resto.join(' — ').trim();
    frase.hidden = !frase.textContent;
    entrar.href = placa.getAttribute('href');
    entrar.setAttribute('aria-label', `Entrar em ${nome.textContent}`);
    cartao.hidden = false;
    placaAtual?.classList.remove('pin-ativa');
    placaAtual = placa;
    placa.classList.add('pin-ativa');
    posicionar(placa);
    entrar.focus({ preventScroll: true });
  }

  /** Fecha o balão; com `voltar`, o foco volta para a placa que o abriu. */
  function fecharCartao(voltar) {
    if (cartao.hidden) return;
    cartao.hidden = true;
    placaAtual?.classList.remove('pin-ativa');
    if (voltar) placaAtual?.focus({ preventScroll: true });
    placaAtual = null;
  }

  // O toque na placa (ou no desenho, que js/mapa/legendas.js transforma num clique na
  // placa) abre o balão em vez de sair do mapa.
  mapa.addEventListener('click', (e) => {
    const placa = e.target.closest('.pin');
    if (!placa || !toqueAbreCartao()) return;
    e.preventDefault();
    abrir(placa);
  });
  entrar.addEventListener('click', () => fecharCartao(false));
  fechar.addEventListener('click', () => fecharCartao(true));
  cartao.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharCartao(true);
  });
  // Um toque fora do balão (e fora de uma placa) fecha; trocar o bioma também.
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!cartao.contains(e.target) && !e.target.closest('.map .pin')) fecharCartao(false);
    },
    { passive: true }
  );
  document.addEventListener('sitio-ambiente', () => fecharCartao(false));
  addEventListener('hashchange', () => fecharCartao(false));
}
