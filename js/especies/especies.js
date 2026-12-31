/**
 * Espécies do mapa
 * ----------------
 * Põe no mapa as plantas e os bichos do bioma escolhido. Os bichos começam como pegadas e
 * mostram o nome depois de achados. Os dados ficam em js/dados/especies.js.
 *
 * As outras partes das espécies ficam em módulos vizinhos:
 * - ficha.js: a janela da ficha, usada por todos;
 * - registro.js: a ficha de um registro da lista de espécies;
 * - desenho-pixel.js: o desenho das plantas em pixel art;
 * - desenho-pomar-horta.js: as árvores do Pomar e as fileiras da Horta;
 * - outras-fichas.js: fichas do Obsidian (gato, cogumelos) e as galinhas.
 * A lista de moradores do Guia fica em js/lugares/moradores.js.
 *
 * Aviso que este módulo escuta: "sitio-ambiente" (troca de bioma).
 */

import { speciesByBiome } from '../dados/especies.js';
import { desenhosDePlantas } from '../dados/plantas-pixel.js';
import { formasDasFrutas, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { miniaturasDasErvas } from '../dados/canteiro-de-ervas.js';
import { posicoesNoMapa, tiposForaDoMapa } from '../dados/posicoes-do-mapa.js';
import { desenharArvore, desenharFileira, desenharFileiraDeitada } from './desenho-pomar-horta.js';
import { desenharPlanta } from './desenho-pixel.js';
import { biomaAtual } from './ficha.js';
import { abrirRegistro } from './registro.js';
import { foiAchado } from './achados.js';

export function iniciarEspecies() {
  const map = document.querySelector('.map');
  const layer = document.createElement('div');
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', 'Espécies do mapa');
  map.append(layer);
  // Pegada achada: vem do registro de achados (js/especies/achados.js), que é separado por
  // bioma e fica guardado no navegador. Assim o mapa, o jogo e o Caderno sempre batem.
  const achadoAqui = (scientific) => foiAchado(scientific, activeBiome);
  let activeBiome;
  // As posições e os tipos que ficam fora do mapa estão em js/dados/posicoes-do-mapa.js.
  const positions = { caatinga: posicoesNoMapa, cerrado: posicoesNoMapa, mata: posicoesNoMapa };
  const forms = {
    'Melocactus zehntneri': 'redonda',
    'Discocactus horstii': 'redonda',
    'Discocactus pseudoinsignis': 'redonda',
    'Schlumbergera truncata': 'pendente',
    'Hatiora salicornioides': 'pendente',
  };
  /** Cria o botão invisível que fica sobre cada marcador de espécie no mapa. */
  function createButton(label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    return button;
  }
  /** Marca a espécie como vista e abre a ficha. */
  function discover(record, button, index) {
    const [kind, name] = record;
    if (kind === 'animal') revelar(index, name);
    abrirRegistro(record, button);
  }
  /** Mostra o nome de uma pegada achada. */
  function revelar(index, name) {
    const marker = layer.querySelector(`[data-especie="${index}"]`);
    if (marker) {
      marker.dataset.descoberta = 'true';
      marker.setAttribute('aria-label', name);
      marker.title = name;
    }
  }
  // Um achado novo (no mapa, no jogo ou numa ficha de outro lugar) revela a pegada do
  // bioma em que foi achado.
  document.addEventListener('sitio-achado', (e) => {
    if (!activeBiome) return;
    for (const [index, [kind, name, scientific]] of speciesByBiome[activeBiome].entries())
      if (kind === 'animal' && scientific === e.detail.chave && achadoAqui(scientific))
        revelar(index, name);
  });
  /**
   * Fileiras do Canteiro de Ervas em tela pequena: abaixo de 24 px de altura, ficam fáceis
   * de errar no toque (WCAG 2.2, tamanho do alvo). Aí elas viram só desenho: saem do
   * teclado e do toque, e o toque no canteiro leva à página dele, onde os cartões abrem as
   * mesmas fichas (e o Guia também lista as ervas). Em tela grande, cada fileira abre a sua.
   */
  function ajustarFileirasDeErvas() {
    const fileiras = layer.querySelectorAll('[data-desenho="fileira-deitada"]');
    const pequenas = fileiras.length > 0 && fileiras[0].getBoundingClientRect().height < 24;
    layer.toggleAttribute('data-ervas-so-desenho', pequenas);
    for (const fileira of fileiras) {
      // Clicável, ela entra no mapa pelo teclado como os outros pontos: pelas setas, com o
      // Tab móvel de js/mapa/teclado-no-mapa.js (que decide qual ponto fica com tabindex 0).
      fileira.tabIndex = -1;
      fileira.toggleAttribute('aria-hidden', pequenas);
    }
  }
  new ResizeObserver(ajustarFileirasDeErvas).observe(layer);

  /** Troca os marcadores do mapa pelas espécies do bioma escolhido. */
  function showSpecies() {
    const biome = biomaAtual();
    if (biome === activeBiome) return;
    activeBiome = biome;
    const marks = [];
    for (const [index, record] of speciesByBiome[biome].entries()) {
      const [kind, name, scientific, , , , detail] = record;
      const isHidden = kind === 'animal' && !achadoAqui(scientific);
      const label = isHidden ? `Pista ${index + 1}. ${detail}` : name;
      const marker = createButton('');
      marker.className = 'especie-marca';
      marker.dataset.especie = index;
      marker.dataset.tipo = kind;
      if (forms[scientific]) marker.dataset.forma = forms[scientific];
      marker.dataset.descoberta = String(kind === 'animal' && !isHidden);
      const [x, y] = positions[biome][index];
      marker.style.left = x + '%';
      marker.style.top = y + '%';
      if (kind !== 'animal') marker.style.setProperty('--tinta-especie', detail);
      marker.setAttribute('aria-label', label);
      marker.title = label;
      const art = document.createElement('span');
      art.className = 'especie-figura';
      art.setAttribute('aria-hidden', 'true');
      // Plantas com desenho próprio em pixel art; as outras (e as pegadas) seguem com o CSS.
      const desenho = kind !== 'animal' && desenhosDePlantas[scientific];
      if (kind === 'frutifera') {
        // Pomar: todas as árvores têm o mesmo desenho; mudam a cor e a forma da fruta.
        marker.dataset.desenho = 'arvore';
        art.append(desenharArvore(detail, formasDasFrutas[scientific]));
      } else if (kind === 'erva') {
        // Canteiro de Ervas: cada erva é uma fileira deitada, com quatro miniaturas.
        marker.dataset.desenho = 'fileira-deitada';
        art.append(desenharFileiraDeitada(miniaturasDasErvas[scientific], detail));
      } else if (kind === 'hortalica') {
        // Horta: cada hortaliça é uma fileira do canteiro, com quatro miniaturas.
        marker.dataset.desenho = 'fileira';
        art.append(desenharFileira(miniaturasDaHorta[scientific], detail));
      } else if (desenho) {
        marker.dataset.desenho = 'pixel';
        art.append(desenharPlanta(desenho));
      }
      marker.append(art);
      marker.addEventListener('click', () => discover(record, marker, index));
      // Orquídeas e sementes não aparecem no mapa principal: elas moram no Orquidário,
      // no Banco de Sementes (dentro da Estufa) e no jogo. Continuam na lista do Guia.
      if (!tiposForaDoMapa.includes(kind)) marks.push(marker);
    }
    layer.replaceChildren(...marks);
    ajustarFileirasDeErvas();
  }
  document.addEventListener('sitio-ambiente', showSpecies);
  showSpecies();
}
