/**
 * Outras fichas
 * -------------
 * Fichas que não vêm da lista de espécies do bioma:
 * - fichas de js/dados/notas.js, como o gato da Casinha e os cogumelos;
 * - as três galinhas-d'angola do Galinheiro, cada uma com o nome dela, se tiver.
 * Desenhos e links com `data-ficha-nota` ou `data-galinha` abrem essas fichas.
 */

import { galinhasDoGalinheiro, nomeDaAve } from '../dados/especies.js';
import { desenhoDoGalo } from '../dados/caderno-pixel.js';
import { notas } from '../dados/notas.js';
import { abrirFicha } from './ficha.js';

// Nome do bioma nas fichas de js/dados/notas.js → chave do bioma no site.
const CHAVE_DO_BIOMA = { Caatinga: 'caatinga', Cerrado: 'cerrado', 'Mata Atlântica': 'mata' };

const AVISO_COGUMELOS =
  'Atenção: este site não serve para identificar cogumelos. Muitos venenosos se parecem com os comestíveis. Não coma nenhum cogumelo colhido sem a confirmação de um especialista.';

/**
 * Abre a ficha de js/dados/notas.js: as curiosidades viram o texto, a primeira fonte vira o
 * link. `opcoes` passa adiante opções da ficha (o Caderno de achados usa `semAchado`).
 */
export function abrirNota(cientifico, button, opcoes = {}) {
  const nota = notas[cientifico];
  if (!nota) return;
  const fungo = nota.grupo === 'fungo';
  abrirFicha({
    name: nota.nome,
    scientific: cientifico,
    fact: nota.curiosidades.join(' '),
    source: nota.fonte,
    url: nota.link,
    button,
    category: 'Morador da Casinha',
    rotulo: fungo ? `${nota.biomas.join(', ')} · Cogumelo` : '',
    aviso: fungo ? AVISO_COGUMELOS : '',
    // O cogumelo conta como achado no bioma dele, qualquer que seja o bioma da tela.
    ...(fungo && {
      biomasDoAchado: nota.biomas.map((nome) => CHAVE_DO_BIOMA[nome]).filter(Boolean),
    }),
    ...opcoes,
  });
}

/** Item da lista de Moradores que abre uma ficha de js/dados/notas.js. */
export function botaoNota(cientifico, nota) {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = notas[cientifico].nome;
  b.addEventListener('click', () => abrirNota(cientifico, b));
  li.append(b, nota);
  return li;
}

/**
 * As aves do Galinheiro (links do mapa e botões do Guia com data-galinha) abrem a ficha de
 * cada uma. As galinhas-d'angola usam os dados padrão; as galinhas comuns e o Galo trazem
 * nome, nome científico e rótulo próprios (`galinhasDoGalinheiro`, em js/dados/especies.js).
 * A cena do Galinheiro (js/lugares/galinheiro.js) passa o `indice` direto.
 */
export function abrirGalinha(alvo, indice = Number(alvo.dataset.galinha)) {
  const galinha = galinhasDoGalinheiro[indice];
  if (!galinha) return;
  abrirFicha({
    name: galinha.nome || 'Galinha-d’angola',
    scientific: galinha.cientifico || 'Numida meleagris',
    fact: galinha.fact,
    source: galinha.source,
    url: galinha.url,
    button: alvo,
    rotulo: galinha.rotulo || 'Galinheiro · ave de origem africana',
    apelido: galinha.apelido,
    desenhoProprio: galinha.galo ? desenhoDoGalo : undefined,
  });
}

/**
 * Desenhos e links com data-ficha-nota (como o gato da Casinha) ou data-galinha abrem a
 * ficha em vez de seguir o link. São links com role="button": Enter já funciona, e a
 * barra de espaço é tratada aqui.
 */
export function iniciarOutrasFichas() {
  // As aves do mapa que você batizou ganham o nome no rótulo e na legenda.
  for (const link of document.querySelectorAll('.map [data-galinha]')) {
    const ave = galinhasDoGalinheiro[link.dataset.galinha];
    if (!ave?.apelido) continue;
    link.setAttribute('aria-label', `${nomeDaAve(ave)}, no Galinheiro. Abrir a ficha.`);
  }
  const acoes = [
    ['[data-ficha-nota]', (alvo) => abrirNota(alvo.dataset.fichaNota, alvo)],
    ['[data-galinha]', abrirGalinha],
  ];
  for (const [seletor, abrir] of acoes) {
    document.addEventListener('click', (e) => {
      const alvo = e.target.closest && e.target.closest(seletor);
      if (!alvo) return;
      e.preventDefault();
      abrir(alvo);
    });
    document.addEventListener('keydown', (e) => {
      const alvo = e.target.closest && e.target.closest(seletor);
      if (!alvo || e.key !== ' ') return;
      e.preventDefault();
      abrir(alvo);
    });
  }
}
