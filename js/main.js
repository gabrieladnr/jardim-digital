/**
 * Ponto de partida do JavaScript
 * --------------------------------
 * O index.html carrega só este arquivo, como módulo (type="module").
 * Módulos usam import/export: cada arquivo guarda suas variáveis para si e
 * entrega ao resto do site só o que exporta. Por isso o site precisa ser
 * aberto por um servidor (veja o README), e não com dois cliques.
 *
 * Ordem: primeiro as cenas SVG entram na página; depois cada parte do site
 * começa, na mesma ordem em que os scripts antigos rodavam. Se uma parte
 * falhar, as outras continuam funcionando.
 */

import { carregarCenas } from './cenas.js';
import { iniciarNavegacao } from './navegacao.js';
import { iniciarBanhoDeMangueira } from './jogo/banho-de-mangueira.js';
import { iniciarBusca } from './busca.js';
import { iniciarPoleiro } from './lugares/poleiro.js';
import { iniciarTocaNoMapa } from './mapa/toca-no-mapa.js';
import { iniciarAgenda } from './lugares/agenda.js';
import { iniciarMuralObras } from './lugares/mural-obras.js';
import { iniciarCabecalho } from './layout/cabecalho.js';
import { iniciarContagemPortao } from './layout/contagem-portao.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { iniciarEspecies } from './especies/especies.js';
import { iniciarPaisagemClicavel } from './mapa/paisagem-clicavel.js';
import { iniciarMapaCelular } from './mapa/mapa-celular.js';
import { iniciarLugaresFuturos, iniciarVeuDoSitio } from './mapa/lugares-futuros.js';
import { iniciarToca } from './lugares/toca.js';
import { iniciarAbacoDaMatilde } from './lugares/abaco-da-matilde.js';
import { iniciarBibliotecaDaMatilde } from './lugares/biblioteca-da-matilde.js';
import { iniciarMural } from './lugares/mural.js';
import { iniciarCadernoDeAchados } from './lugares/caderno-de-achados.js';
import { iniciarLegendasDoMapa } from './mapa/legendas.js';
import { iniciarPlacasDoMapa } from './mapa/placas.js';

/** Roda uma parte do site; se der erro, mostra no console e segue. */
function iniciar(parte, funcao) {
  try {
    funcao();
  } catch (erro) {
    console.error(`Não foi possível iniciar ${parte}:`, erro);
  }
}

await carregarCenas();

iniciar('navegacao.js', iniciarNavegacao);
iniciar('jogo/banho-de-mangueira.js', iniciarBanhoDeMangueira);
iniciar('busca.js', iniciarBusca);
iniciar('lugares/poleiro.js', iniciarPoleiro);
iniciar('mapa/toca-no-mapa.js', iniciarTocaNoMapa);
iniciar('lugares/agenda.js', iniciarAgenda);
iniciar('lugares/mural-obras.js', iniciarMuralObras);
iniciar('layout/cabecalho.js', iniciarCabecalho);
iniciar('layout/contagem-portao.js', iniciarContagemPortao);
iniciar('tema/ambiente.js', iniciarAmbiente);
iniciar('especies/especies.js', iniciarEspecies);
iniciar('mapa/paisagem-clicavel.js', iniciarPaisagemClicavel);
iniciar('mapa/mapa-celular.js', iniciarMapaCelular);
iniciar('mapa/lugares-futuros.js', iniciarLugaresFuturos);
iniciar('mapa/lugares-futuros.js (véu)', iniciarVeuDoSitio);
iniciar('lugares/toca.js', iniciarToca);
iniciar('lugares/abaco-da-matilde.js', iniciarAbacoDaMatilde);
iniciar('lugares/biblioteca-da-matilde.js', iniciarBibliotecaDaMatilde);
iniciar('lugares/mural.js', iniciarMural);
iniciar('lugares/caderno-de-achados.js', iniciarCadernoDeAchados);
iniciar('mapa/placas.js', iniciarPlacasDoMapa);
iniciar('mapa/legendas.js', iniciarLegendasDoMapa);
