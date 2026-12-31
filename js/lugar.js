/**
 * Ponto de partida das páginas dos lugares
 * ----------------------------------------
 * Na versão publicada, cada lugar tem página própria, como /estufa/ e /biblioteca/
 * (scripts/paginas_dos_lugares.py). Elas carregam este arquivo no lugar do js/main.js: só o
 * que aquele lugar usa (js/lugares/partes.js), sem o mapa. Se uma parte falhar, as outras
 * continuam.
 */

import { carregarCenas } from './cenas.js';
import { iniciarEnderecos } from './enderecos.js';
import { iniciarMenu } from './layout/menu.js';
import { iniciarAlturaEAtalho } from './layout/cabecalho.js';
import { iniciarFaixaDoMenu } from './mapa/mapa-celular.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { buscarPartes } from './lugares/partes.js';

/** Roda uma parte da página; se der erro, mostra no console e segue. */
function iniciar(parte, funcao) {
  try {
    funcao();
  } catch (erro) {
    console.error(`Não foi possível iniciar ${parte}:`, erro);
  }
}

/**
 * Vai até o trecho pedido no endereço (/casinha/#escritorio). Se ele está dentro de um <details>
 * fechado, abre o details antes. O navegador já desce sozinho ao abrir a página, mas o desenho
 * do lugar chega depois e empurra o texto: por isso, a descida é refeita no fim.
 */
function irAoTrecho() {
  const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!alvo) return;
  let fechado = null;
  for (let d = alvo.closest('details'); d; d = d.parentElement.closest('details')) {
    if (!d.open) fechado = d;
    d.open = true;
  }
  (fechado || alvo).scrollIntoView({ block: 'start' });
}

iniciar('enderecos.js', iniciarEnderecos);
iniciar('layout/menu.js', iniciarMenu);
iniciar('layout/cabecalho.js', iniciarAlturaEAtalho);
iniciar('mapa/mapa-celular.js', iniciarFaixaDoMenu);
iniciar('tema/ambiente.js', iniciarAmbiente);

// O desenho do lugar entra antes das espécies e dos livros que moram nele.
const iniciarPartes = buscarPartes();
await carregarCenas();
await iniciarPartes();

irAoTrecho();
addEventListener('hashchange', irAoTrecho);
