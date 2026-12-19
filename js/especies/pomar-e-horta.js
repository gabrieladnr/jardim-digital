/**
 * Pomar, Horta e Canteiro de Ervas: cartões das espécies nas páginas dos lugares
 * -----------------------------------------------------------
 * Nas páginas do Pomar de Pixels, da Horta de Bits e do Canteiro de Ervas, monta um cartão
 * para cada frutífera, hortaliça ou erva do bioma escolhido: o desenho (a árvore ou a miniatura),
 * o nome e o nome científico. O cartão é um botão que abre a mesma ficha do mapa.
 * Ao trocar de bioma (aviso "sitio-ambiente"), os cartões mudam.
 *
 * Os dados vêm de js/dados/especies.js (tipos "frutifera", "hortalica" e "erva") e os
 * desenhos de js/especies/desenho-pomar-horta.js. Iniciado por js/especies/especies.js.
 */

import { speciesByBiome } from '../dados/especies.js';
import { formasDasFrutas, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { abrirFicha, biomaAtual } from './ficha.js';
import { desenharArvore, desenharHortalica } from './desenho-pomar-horta.js';
import { miniaturasDasErvas, avisoDasErvas, rotuloDaErva } from '../dados/canteiro-de-ervas.js';

const CATEGORIAS = {
  frutifera: 'Árvores frutíferas',
  hortalica: 'Legumes, verduras e hortaliças',
  erva: 'Ervas medicinais',
};

/** O desenho do cartão: a árvore no Pomar, a miniatura na Horta e no Canteiro de Ervas. */
function desenhoDoCartao(tipo, scientific, cor) {
  if (tipo === 'frutifera') return desenharArvore(cor, formasDasFrutas[scientific]);
  if (tipo === 'erva') return desenharHortalica(miniaturasDasErvas[scientific]);
  return desenharHortalica(miniaturasDaHorta[scientific]);
}

/** Um cartão-botão com o desenho, o nome e o nome científico, que abre a ficha. */
function cartao([tipo, name, scientific, fact, source, url, cor]) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'cartao-especie';
  botao.dataset.tipo = tipo;
  const figura = document.createElement('span');
  figura.className = 'cartao-especie-desenho';
  figura.append(desenhoDoCartao(tipo, scientific, cor));
  const nome = Object.assign(document.createElement('strong'), { textContent: name });
  const cientifico = Object.assign(document.createElement('i'), { textContent: scientific });
  botao.append(figura, nome, cientifico);
  botao.addEventListener('click', () =>
    abrirFicha({
      name,
      scientific,
      fact,
      source,
      url,
      button: botao,
      category: CATEGORIAS[tipo],
      ...(tipo === 'erva' && {
        aviso: avisoDasErvas,
        rotulo: rotuloDaErva(scientific, CATEGORIAS[tipo]),
      }),
    })
  );
  return botao;
}

export function iniciarPomarEHorta() {
  const ficharios = [...document.querySelectorAll('[data-fichario]')];
  if (!ficharios.length) return;
  /** Troca os cartões pelos do bioma escolhido. */
  function montar() {
    const lista = speciesByBiome[biomaAtual()] || [];
    for (const fichario of ficharios) {
      const registros = lista.filter(([tipo]) => tipo === fichario.dataset.fichario);
      fichario.replaceChildren(
        ...registros.map((registro) => {
          const item = document.createElement('li');
          item.append(cartao(registro));
          return item;
        })
      );
    }
  }
  document.addEventListener('sitio-ambiente', montar);
  montar();
}
