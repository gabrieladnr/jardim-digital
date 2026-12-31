/**
 * Ponto de partida do JavaScript
 * --------------------------------
 * O index.html carrega só este arquivo, como módulo (type="module"). As páginas próprias dos
 * lugares, como /estufa/, carregam o js/lugar.js.
 * Módulos usam import/export: cada arquivo guarda suas variáveis para si e
 * entrega ao resto do site só o que exporta. Por isso o site precisa ser
 * aberto por um servidor (veja o README), e não com dois cliques.
 *
 * Ordem: primeiro as cenas SVG entram na página; depois cada parte do site
 * começa, na mesma ordem em que os scripts antigos rodavam. Se uma parte
 * falhar, as outras continuam funcionando.
 */

import { carregarCenas } from './cenas.js';
import { iniciarEnderecos } from './enderecos.js';
import { iniciarNavegacao } from './navegacao.js';
import { iniciarBusca } from './busca.js';
import { iniciarMenu } from './layout/menu.js';
import { iniciarAlturaEAtalho, iniciarCabecalho } from './layout/cabecalho.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { buscarPartes } from './lugares/partes.js';
import { iniciarEspecies } from './especies/especies.js';
import { iniciarTocaNoMapa } from './mapa/toca-no-mapa.js';
import { iniciarAveDoMapa } from './mapa/ave-do-mapa.js';
import { iniciarPaisagemClicavel } from './mapa/paisagem-clicavel.js';
import { iniciarLago } from './mapa/lago.js';
import { iniciarRaposa } from './mapa/raposa.js';
import { iniciarMapaCelular } from './mapa/mapa-celular.js';
import { iniciarLugaresFuturos, iniciarVeuDoSitio } from './mapa/lugares-futuros.js';
import { iniciarLegendasDoMapa } from './mapa/legendas.js';
import { iniciarCartaoDoLugar } from './mapa/cartao-do-lugar.js';
import { iniciarTecladoNoMapa } from './mapa/teclado-no-mapa.js';
import { iniciarPlacasDoMapa } from './mapa/placas.js';
import { iniciarEnfeitesDoMapa } from './mapa/enfeites.js';
import { iniciarCintilar } from './mapa/cintilar.js';

/** Roda uma parte do site; se der erro, mostra no console e segue. */
function iniciar(parte, funcao) {
  try {
    funcao();
  } catch (erro) {
    console.error(`Não foi possível iniciar ${parte}:`, erro);
  }
}

// Antes de tudo: um link antigo (#estufa) vai para a página nova do lugar.
iniciar('enderecos.js', iniciarEnderecos);

const iniciarPartes = buscarPartes();
await carregarCenas();

iniciar('navegacao.js', iniciarNavegacao);
iniciar('layout/menu.js', iniciarMenu);
iniciar('busca.js', iniciarBusca);
iniciar('layout/cabecalho.js (altura e atalho)', iniciarAlturaEAtalho);
iniciar('tema/ambiente.js', iniciarAmbiente);

// O mapa.
iniciar('mapa/ave-do-mapa.js', iniciarAveDoMapa);
iniciar('mapa/toca-no-mapa.js', iniciarTocaNoMapa);
iniciar('especies/especies.js', iniciarEspecies);
iniciar('mapa/paisagem-clicavel.js', iniciarPaisagemClicavel);
iniciar('mapa/lago.js', iniciarLago);
iniciar('mapa/raposa.js', iniciarRaposa);
iniciar('mapa/mapa-celular.js', iniciarMapaCelular);
iniciar('mapa/lugares-futuros.js', iniciarLugaresFuturos);
iniciar('mapa/lugares-futuros.js (véu)', iniciarVeuDoSitio);

// Os lugares que estão nesta página: no Live Server, todos; no site publicado, nenhum.
await iniciarPartes();
// Só agora a página desce até o lugar do endereço: antes, o conteúdo que chega empurrava o texto.
iniciar('layout/cabecalho.js', iniciarCabecalho);

iniciar('mapa/placas.js', iniciarPlacasDoMapa);
iniciar('mapa/enfeites.js', iniciarEnfeitesDoMapa);
iniciar('mapa/legendas.js', iniciarLegendasDoMapa);
iniciar('mapa/cartao-do-lugar.js', iniciarCartaoDoLugar);
iniciar('mapa/teclado-no-mapa.js', iniciarTecladoNoMapa);
iniciar('mapa/cintilar.js', iniciarCintilar);
