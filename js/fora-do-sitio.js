/**
 * O que ficou fora do sítio
 * -------------------------
 * Esconde os lugares que a pessoa não quis (`foraDoSitio`, em js/dados/meu-sitio.js): a placa
 * e o desenho no mapa, o link do menu, a linha do guia e a própria página. Nada é apagado dos
 * arquivos, então dá para voltar atrás quando quiser.
 *
 * Os desenhos têm, no assets/cenas/mapa.svg, o atributo data-parte-de com o id do lugar. As
 * plantas e os bichos que o JavaScript põe no mapa são escondidos pelo
 * css/componentes/fora-do-sitio.css, que lê a lista em <html data-fora="…">.
 */
import { meuSitio } from './escolhas.js';
import { parteDe } from './dados/itens-do-sitio.js';

/** Este lugar está fora? Vale também para quem mora dentro de um lugar que saiu. */
export function estaFora(id) {
  const fora = meuSitio.foraDoSitio || [];
  return fora.includes(id) || fora.includes(parteDe[id]);
}

/** O lugar de um endereço (#moradores, dentro do guia, vira "guia"), ou '' se não houver. */
function lugarDe(endereco) {
  const alvo = document.getElementById(endereco.slice(1));
  for (let el = alvo; el; el = el.parentElement) if (el.id && estaFora(el.id)) return el.id;
  return alvo ? '' : endereco.slice(1);
}

const mostrar = (el, sim) => el.style.setProperty('display', sim ? '' : 'none');

/** O pedaço que sai junto com o link: a linha do guia, o item da lista ou só o link. */
function pedacoDo(link) {
  const linha = link.closest('th')?.closest('tr');
  if (linha) return linha;
  const pai = link.parentElement;
  const sozinho = pai.textContent.trim() === link.textContent.trim();
  return sozinho && pai.matches('li, p') ? pai : link;
}

/** Links no meio de um texto viram texto comum; os outros somem. */
function cuidarDosLinks(raiz) {
  for (const link of raiz.querySelectorAll('a[href^="#"], a[data-endereco]')) {
    const endereco = link.dataset.endereco || link.getAttribute('href');
    const fora = Boolean(endereco.slice(1)) && estaFora(lugarDe(endereco));
    const noTexto =
      !link.closest('nav') && link.closest('p, li, td, dd') && pedacoDo(link) === link;
    if (!noTexto) mostrar(pedacoDo(link), !fora);
    else if (fora) {
      link.dataset.endereco = endereco;
      link.removeAttribute('href');
    } else if (link.dataset.endereco) {
      link.setAttribute('href', endereco);
      delete link.dataset.endereco;
    }
  }
}

/** Esconde (ou mostra de novo) tudo o que está fora. Chamada também pelo formulário. */
export function aplicarForaDoSitio() {
  document.documentElement.dataset.fora = (meuSitio.foraDoSitio || []).join(' ');
  for (const parte of document.querySelectorAll('.map [data-parte-de]'))
    mostrar(parte, !estaFora(parte.dataset.parteDe));
  for (const dentro of document.querySelectorAll('.subplace[id], #correio, #conexoes'))
    mostrar(dentro, !estaFora(dentro.id));
  cuidarDosLinks(document);
  // Um grupo do menu sem nenhum link à vista some também.
  for (const grupo of document.querySelectorAll('.side-grupo'))
    mostrar(
      grupo,
      [...grupo.querySelectorAll('a')].some(
        (a) => a.style.display !== 'none' && !a.dataset.endereco
      )
    );
}

export function iniciarForaDoSitio() {
  aplicarForaDoSitio();
  // As cenas de dentro dos lugares chegam depois, com links próprios (js/cenas.js).
  document.addEventListener('sitio-cena', aplicarForaDoSitio);
}
