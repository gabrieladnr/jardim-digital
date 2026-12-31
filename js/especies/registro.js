/**
 * Ficha de um registro da lista de espécies
 * -----------------------------------------
 * As espécies de js/dados/especies.js são listas curtas: [tipo, nome, nome científico,
 * curiosidade, fonte, link…]. Este módulo abre a ficha de uma delas, com o nome do tipo por
 * extenso. É usado pelo mapa, pelo Guia e pelo jogo do Quintal.
 */

import { speciesByBiome } from '../dados/especies.js';
import { avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';
import { abrirFicha, biomaAtual } from './ficha.js';

// Nome de cada tipo, como aparece no alto da ficha.
const tipos = {
  animal: 'Animais escondidos',
  orquidea: 'Orquídeas',
  cacto: 'Cactáceas',
  florifera: 'Árvores floríferas',
  frutifera: 'Árvores frutíferas',
  semente: 'Sementes',
  suculenta: 'Floríferas e suculentas',
  hortalica: 'Legumes, verduras e hortaliças',
  erva: 'Ervas medicinais',
  arbusto: 'Arbustos floridos',
  flor: 'Flores do chão',
};

/** Abre a ficha de um registro. `button` é quem abriu, para o foco voltar a ele. */
export function abrirRegistro([kind, name, scientific, fact, source, url], button) {
  abrirFicha({
    name,
    scientific,
    fact,
    source,
    url,
    button,
    category: kind === 'animal' ? 'Animal encontrado' : tipos[kind],
    // Ervas: aviso de saber popular e, nas cultivadas, a origem no lugar do bioma.
    ...(kind === 'erva' && {
      aviso: avisoDasErvas,
      rotulo: rotuloDaErva(scientific, tipos[kind]),
    }),
  });
}

/** O jogo do Quintal pede fichas pelo evento "sitio-ficha": o tipo e a ordem dele na lista. */
export function iniciarFichasDoJogo() {
  document.addEventListener('sitio-ficha', (e) => {
    const { kind, ordem } = e.detail;
    const doTipo = (speciesByBiome[biomaAtual()] || []).filter((registro) => registro[0] === kind);
    if (doTipo[ordem]) abrirRegistro(doTipo[ordem], document.getElementById('water-canvas'));
  });
}
