/**
 * Cruzeiro-do-Sul no mapa
 * -----------------------
 * À noite, a raposa do bioma escolhido (js/dados/raposas.js) aparece na rua, colada na
 * cerca do Galinheiro, de frente para o Galão da Massa. De dia, ela some. Ao clicar,
 * abre a ficha. O botão usa a mesma classe da paisagem clicável (`paisagem-ponto`), como
 * os moradores do lago, e a camada é refeita a cada troca de bioma ou de modo (evento
 * "sitio-ambiente"). A provocação (uns pulinhos na direção do galo) fica em
 * css/componentes/raposa.css e só anda para quem não pediu menos movimento.
 */

import { raposas } from '../dados/raposas.js';
import { nomeDoMorador } from '../dados/lago.js';
import { desenharPlanta } from '../especies/desenho-pixel.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';

/** O botão da raposa, posicionado no mapa (em porcentagem de 900 × 650). */
function botaoDaRaposa(raposa) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'paisagem-ponto raposa-da-noite';
  botao.dataset.desenho = 'pixel';
  botao.dataset.legenda = raposa.apelido;
  botao.style.left = (raposa.x / 9).toFixed(2) + '%';
  botao.style.top = (raposa.y / 6.5).toFixed(2) + '%';
  botao.style.width = (raposa.largura / 9).toFixed(2) + '%';
  botao.style.height = (raposa.altura / 6.5).toFixed(2) + '%';
  botao.setAttribute('aria-label', `${nomeDoMorador(raposa)}, perto do Galinheiro · abrir a ficha`);
  botao.append(desenharPlanta(raposa.desenho));
  botao.addEventListener('click', () =>
    abrirFicha({
      name: raposa.nome,
      scientific: raposa.cientifico,
      fact: raposa.curiosidade,
      source: raposa.fonte,
      url: raposa.link,
      apelido: raposa.apelido,
      category: 'Visita da noite',
      button: botao,
    })
  );
  return botao;
}

/** Cria a camada da raposa no mapa: só no modo Noturno, com a raposa do bioma. */
export function iniciarRaposa() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  const camada = document.createElement('div');
  camada.className = 'raposa-camada';
  camada.setAttribute('role', 'group');
  camada.setAttribute('aria-label', 'Visita da noite no Galinheiro');
  mapa.append(camada);
  let mostrado = '';

  function mostrar() {
    const noite = document.documentElement.dataset.mode === 'night';
    const bioma = biomaAtual();
    const agora = noite ? bioma : 'dia';
    if (mostrado === agora) return;
    mostrado = agora;
    camada.replaceChildren(...(noite ? [botaoDaRaposa(raposas[bioma] || raposas.mata)] : []));
  }
  document.addEventListener('sitio-ambiente', mostrar);
  mostrar();
}
