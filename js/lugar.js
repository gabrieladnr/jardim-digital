/**
 * Ponto de partida das páginas dos lugares
 * ----------------------------------------
 * Na versão publicada, alguns lugares têm página própria, como /estufa/ e /estufa/orquidario/
 * (scripts/paginas_dos_lugares.py). Elas carregam este arquivo no lugar do js/main.js: só o
 * que um lugar usa, sem o mapa nem o jogo. Se uma parte falhar, as outras continuam.
 */

import { carregarCenas } from './cenas.js';
import { iniciarEnderecos } from './enderecos.js';
import { iniciarMenu } from './layout/menu.js';
import { iniciarAlturaEAtalho } from './layout/cabecalho.js';
import { iniciarFaixaDoMenu } from './mapa/mapa-celular.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { iniciarFicha } from './especies/ficha.js';
import { iniciarEstufaEspecies } from './especies/estufa-especies.js';
import { iniciarPomarEHorta } from './especies/pomar-e-horta.js';

/** Roda uma parte da página; se der erro, mostra no console e segue. */
function iniciar(parte, funcao) {
  try {
    funcao();
  } catch (erro) {
    console.error(`Não foi possível iniciar ${parte}:`, erro);
  }
}

iniciar('enderecos.js', iniciarEnderecos);
iniciar('layout/menu.js', iniciarMenu);
iniciar('layout/cabecalho.js', iniciarAlturaEAtalho);
iniciar('mapa/mapa-celular.js', iniciarFaixaDoMenu);
iniciar('tema/ambiente.js', iniciarAmbiente);
iniciar('especies/ficha.js', iniciarFicha);

// O desenho do lugar (a Estufa por dentro) entra antes das espécies que moram nele.
await carregarCenas();
iniciar('especies/estufa-especies.js', iniciarEstufaEspecies);
iniciar('especies/pomar-e-horta.js (fichários)', iniciarPomarEHorta);
