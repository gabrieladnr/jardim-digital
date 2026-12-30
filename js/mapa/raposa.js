/**
 * Cruzeiro-do-Sul no mapa
 * -----------------------
 * À noite, a raposa do bioma escolhido (js/dados/raposas.js) aparece do lado de fora da
 * cerca do Galinheiro, provocando o Galão da Massa. A cada dia ela escolhe um canto
 * diferente em volta da cerca (`cantosDaRaposa`), e quando está à esquerda vira o desenho
 * para olhar para o galinheiro. De dia, ela some. Ao clicar, abre a ficha.
 *
 * Enquanto ela está no mapa, o grupo das galinhas ganha a classe `raposa-por-perto`: o
 * galo arrepia as penas e mostra um "!" (desenhos de assets/cenas/mapa.svg). Os pulinhos
 * da raposa e o susto do galo ficam em css/componentes/raposa.css, no mesmo ritmo, e só
 * andam para quem não pediu menos movimento.
 *
 * O botão usa a mesma classe da paisagem clicável (`paisagem-ponto`), como os moradores do
 * lago, e a camada é refeita a cada troca de bioma ou de modo (evento "sitio-ambiente").
 */

import { raposas, cantosDaRaposa } from '../dados/raposas.js';
import { nomeDoMorador } from '../dados/lago.js';
import { desenharPlanta } from '../especies/desenho-pixel.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';

const UM_DIA = 24 * 60 * 60 * 1000;

/** O canto da noite de hoje: muda a cada dia, igual para todo mundo que visita no mesmo dia. */
function cantoDeHoje(hoje = new Date()) {
  const dia = Math.floor((hoje.getTime() - hoje.getTimezoneOffset() * 60000) / UM_DIA);
  return cantosDaRaposa[dia % cantosDaRaposa.length];
}

/** O mesmo desenho, espelhado (cada linha de trás para a frente), para olhar para o outro lado. */
function espelhado(desenho) {
  return { ...desenho, linhas: desenho.linhas.map((linha) => [...linha].reverse().join('')) };
}

/** O botão da raposa, posicionado no mapa (em porcentagem de 900 × 650). */
function botaoDaRaposa(raposa, canto) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'paisagem-ponto raposa-da-noite';
  botao.dataset.desenho = 'pixel';
  botao.dataset.legenda = raposa.apelido;
  if (canto.virada) botao.dataset.virada = 'sim';
  botao.style.left = (canto.x / 9).toFixed(2) + '%';
  botao.style.top = (canto.y / 6.5).toFixed(2) + '%';
  botao.style.width = (canto.largura / 9).toFixed(2) + '%';
  botao.style.height = (canto.altura / 6.5).toFixed(2) + '%';
  botao.setAttribute('aria-label', `${nomeDoMorador(raposa)}, perto do Galinheiro · abrir a ficha`);
  botao.append(desenharPlanta(canto.virada ? espelhado(raposa.desenho) : raposa.desenho));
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

/**
 * Liga ou desliga o susto do galo. Ao ligar, tira e põe a classe de novo depois de um quadro,
 * para a animação do galo recomeçar junto com a dos pulinhos da raposa, que acabou de nascer.
 */
function avisarOGalinheiro(raposaNoMapa) {
  const galinhas = document.getElementById('galinhas-mapa');
  if (!galinhas) return;
  galinhas.classList.remove('raposa-por-perto');
  if (raposaNoMapa) {
    requestAnimationFrame(() => galinhas.classList.add('raposa-por-perto'));
  }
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
    const raposa = raposas[bioma] || raposas.mata;
    camada.replaceChildren(...(noite ? [botaoDaRaposa(raposa, cantoDeHoje())] : []));
    avisarOGalinheiro(noite);
  }
  document.addEventListener('sitio-ambiente', mostrar);
  mostrar();
}
