/**
 * Paisagem clicável no mapa
 * -------------------------
 * Põe sobre o mapa um botão para cada ponto de paisagem do bioma escolhido
 * (js/dados/paisagem-clicavel.js) e abre a ficha dele. Os pontos que já têm desenho no
 * mapa (cupinzeiro, cactos, buriti…) ganham um botão transparente por cima do desenho; os
 * da Mata Atlântica trazem o próprio desenho em pixel art. Ao trocar de bioma, os botões
 * são refeitos.
 */

import { paisagemClicavel } from '../dados/paisagem-clicavel.js';
import { speciesByBiome } from '../dados/especies.js';
import { desenhosDePlantas } from '../dados/plantas-pixel.js';
import { desenharPlanta } from '../especies/desenho-pixel.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';

/** Os dados da ficha de um ponto: os da espécie que já existe, ou os do próprio ponto. */
function dadosDaFicha(ponto, bioma) {
  if (ponto.especie) {
    const registro = speciesByBiome[bioma].find(([, , cientifico]) => cientifico === ponto.especie);
    const [, name, scientific, fact, source, url] = registro;
    return { name, scientific, fact, source, url };
  }
  return {
    name: ponto.nome,
    scientific: ponto.cientifico,
    fact: ponto.curiosidade,
    source: ponto.fonte,
    url: ponto.link,
    rotulo: ponto.rotulo,
  };
}

/** Cria a camada de botões e a refaz quando o bioma muda. */
export function iniciarPaisagemClicavel() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  const camada = document.createElement('div');
  camada.className = 'paisagem-clicavel';
  camada.setAttribute('role', 'group');
  camada.setAttribute('aria-label', 'Paisagem do bioma');
  mapa.append(camada);
  let biomaMostrado;

  function mostrar() {
    const bioma = biomaAtual();
    if (bioma === biomaMostrado) return;
    biomaMostrado = bioma;
    camada.replaceChildren(
      ...(paisagemClicavel[bioma] || []).map((ponto) => {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'paisagem-ponto';
        botao.dataset.legenda = ponto.nome;
        botao.setAttribute('aria-label', `${ponto.nome} · abrir a ficha`);
        // Posição e tamanho em porcentagem do mapa (900 × 650), como as espécies.
        botao.style.left = (ponto.x / 9).toFixed(2) + '%';
        botao.style.top = (ponto.y / 6.5).toFixed(2) + '%';
        botao.style.width = (ponto.largura / 9).toFixed(2) + '%';
        botao.style.height = (ponto.altura / 6.5).toFixed(2) + '%';
        if (ponto.desenho) {
          botao.dataset.desenho = 'pixel';
          botao.append(desenharPlanta(desenhosDePlantas[ponto.cientifico]));
        }
        botao.addEventListener('click', () =>
          abrirFicha({
            ...dadosDaFicha(ponto, bioma),
            button: botao,
            category: 'Paisagem do bioma',
          })
        );
        return botao;
      })
    );
  }
  document.addEventListener('sitio-ambiente', mostrar);
  mostrar();
}
