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
import { iniciarEscritorioCronograma } from './lugares/escritorio-cronograma.js';
import { iniciarEscritorioFases } from './lugares/escritorio-fases.js';
import { iniciarCabecalho } from './layout/cabecalho.js';
import { iniciarContagemPortao } from './layout/contagem-portao.js';
import { iniciarEstufaTeste } from './lugares/estufa-teste.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { iniciarEspecies } from './especies/especies.js';
import { iniciarMapaCelular } from './mapa/mapa-celular.js';
import { iniciarToca } from './lugares/toca.js';
import { iniciarMural } from './lugares/mural.js';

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
iniciar('lugares/escritorio-cronograma.js', iniciarEscritorioCronograma);
iniciar('lugares/escritorio-fases.js', iniciarEscritorioFases);
iniciar('layout/cabecalho.js', iniciarCabecalho);
iniciar('layout/contagem-portao.js', iniciarContagemPortao);
iniciar('lugares/estufa-teste.js', iniciarEstufaTeste);
iniciar('tema/ambiente.js', iniciarAmbiente);
iniciar('especies/especies.js', iniciarEspecies);
iniciar('mapa/mapa-celular.js', iniciarMapaCelular);
iniciar('lugares/toca.js', iniciarToca);
iniciar('lugares/mural.js', iniciarMural);
