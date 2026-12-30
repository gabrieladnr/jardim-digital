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
import { iniciarPoleiro } from './lugares/poleiro.js';
import { iniciarTocaNoMapa } from './mapa/toca-no-mapa.js';
import { iniciarAgenda } from './lugares/agenda.js';
import { iniciarAgendaDoMes } from './lugares/agenda-do-mes.js';
import { iniciarBiblioteca } from './lugares/biblioteca.js';
import { iniciarMuralObras } from './lugares/mural-obras.js';
import { iniciarMenu } from './layout/menu.js';
import { iniciarCabecalho } from './layout/cabecalho.js';
import { iniciarContagemPortao } from './layout/contagem-portao.js';
import { iniciarAmbiente } from './tema/ambiente.js';
import { iniciarEspecies } from './especies/especies.js';
import { iniciarPaisagemClicavel } from './mapa/paisagem-clicavel.js';
import { iniciarLago } from './mapa/lago.js';
import { iniciarRaposa } from './mapa/raposa.js';
import { iniciarMapaCelular } from './mapa/mapa-celular.js';
import { iniciarLugaresFuturos, iniciarVeuDoSitio } from './mapa/lugares-futuros.js';
import { iniciarToca } from './lugares/toca.js';
import { iniciarAbacoDaMatilde } from './lugares/abaco-da-matilde.js';
import { iniciarBibliotecaDaMatilde } from './lugares/biblioteca-da-matilde.js';
import { iniciarMural } from './lugares/mural.js';
import { iniciarCadernoDeAchados } from './lugares/caderno-de-achados.js';
import { iniciarPraca } from './lugares/praca.js';
import { iniciarGalinheiro } from './lugares/galinheiro.js';
import { iniciarLagoa } from './lugares/lagoa.js';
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

/**
 * O jogo do Quintal (Banho de Mangueira) é o maior arquivo de JavaScript do site.
 * Em vez de baixá-lo para todo mundo, ele só é buscado quando o desenho do jogo
 * está para aparecer na tela (#90). O IntersectionObserver avisa quando um elemento
 * entra na área visível; o import() com parênteses (import dinâmico) busca o módulo
 * só naquela hora, e não no começo, como os import do topo deste arquivo.
 */
function iniciarJogoQuandoAparecer() {
  const desenho = document.getElementById('water-canvas');
  if (!desenho) return;
  const carregar = () =>
    import('./jogo/banho-de-mangueira.js')
      .then((jogo) => {
        iniciar('jogo/banho-de-mangueira.js', jogo.iniciarBanhoDeMangueira);
        // Marca no desenho que o jogo já está pronto (os testes esperam por isso).
        desenho.dataset.jogo = 'pronto';
      })
      .catch((erro) => console.error('Não foi possível carregar o jogo:', erro));
  if (!('IntersectionObserver' in window)) {
    carregar();
    return;
  }
  // rootMargin: começa a buscar um pouco antes, quando o jogo está a 300 px de aparecer.
  const observador = new IntersectionObserver(
    (entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return;
      observador.disconnect();
      carregar();
    },
    { rootMargin: '300px' }
  );
  observador.observe(desenho);
}

// Antes de tudo: um link antigo (#estufa) vai para a página nova do lugar.
iniciar('enderecos.js', iniciarEnderecos);

await carregarCenas();

iniciar('navegacao.js', iniciarNavegacao);
iniciar('jogo (quando o Quintal aparecer)', iniciarJogoQuandoAparecer);
iniciar('layout/menu.js', iniciarMenu);
iniciar('busca.js', iniciarBusca);
iniciar('lugares/poleiro.js', iniciarPoleiro);
iniciar('mapa/toca-no-mapa.js', iniciarTocaNoMapa);
iniciar('lugares/agenda.js', iniciarAgenda);
iniciar('lugares/biblioteca.js', iniciarBiblioteca);
iniciar('lugares/mural-obras.js', iniciarMuralObras);
iniciar('layout/cabecalho.js', iniciarCabecalho);
iniciar('layout/contagem-portao.js', iniciarContagemPortao);
iniciar('tema/ambiente.js', iniciarAmbiente);
iniciar('lugares/agenda-do-mes.js', iniciarAgendaDoMes);
iniciar('especies/especies.js', iniciarEspecies);
iniciar('mapa/paisagem-clicavel.js', iniciarPaisagemClicavel);
iniciar('mapa/lago.js', iniciarLago);
iniciar('mapa/raposa.js', iniciarRaposa);
iniciar('mapa/mapa-celular.js', iniciarMapaCelular);
iniciar('mapa/lugares-futuros.js', iniciarLugaresFuturos);
iniciar('mapa/lugares-futuros.js (véu)', iniciarVeuDoSitio);
iniciar('lugares/toca.js', iniciarToca);
iniciar('lugares/abaco-da-matilde.js', iniciarAbacoDaMatilde);
iniciar('lugares/biblioteca-da-matilde.js', iniciarBibliotecaDaMatilde);
iniciar('lugares/mural.js', iniciarMural);
iniciar('lugares/praca.js', iniciarPraca);
iniciar('lugares/galinheiro.js', iniciarGalinheiro);
iniciar('lugares/lagoa.js', iniciarLagoa);
iniciar('lugares/caderno-de-achados.js', iniciarCadernoDeAchados);
iniciar('mapa/placas.js', iniciarPlacasDoMapa);
iniciar('mapa/enfeites.js', iniciarEnfeitesDoMapa);
iniciar('mapa/legendas.js', iniciarLegendasDoMapa);
iniciar('mapa/cartao-do-lugar.js', iniciarCartaoDoLugar);
// Por último: organiza o Tab do mapa depois que todos os pontos clicáveis já existem.
iniciar('mapa/teclado-no-mapa.js', iniciarTecladoNoMapa);
// E, com tudo no lugar, o mapa cintila uma vez para mostrar o que dá para tocar.
iniciar('mapa/cintilar.js', iniciarCintilar);
