/**
 * Praça central: Banho dos passarinhos
 * -------------------------------------
 * A cena da praça, o Banho dos passarinhos (assets/cenas/praca.svg) mostra o chafariz visto de frente. Este arquivo
 * põe na cena os três passarinhos do bioma escolhido (js/dados/praca.js), pousados na beirada
 * da bacia e na taça de cima. Cada um é um botão que abre a ficha, e conta como achado no
 * Caderno de achados. Ao trocar de bioma (evento "sitio-ambiente"), os passarinhos mudam.
 *
 * Abaixo da cena, o fichário #praca-passarinhos-fichario mostra a miniatura dos mesmos três
 * passarinhos, com o apelido, para quem prefere uma lista. As árvores floridas, os arbustos e
 * as flores do mapa ficam no fichário `data-fichario="florifera arbusto flor"`, preenchido
 * por js/especies/pomar-e-horta.js.
 */

import { passarinhosDaPraca } from '../dados/praca.js';
import { nomeDoMorador } from '../dados/lago.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';
import {
  botaoSvg,
  desenharPlanta,
  fundoDeClique,
  grupoDoDesenho,
} from '../especies/desenho-pixel.js';
import { cartaoDeEspecie, preencherFichario } from '../especies/fichario.js';

const SVG = 'http://www.w3.org/2000/svg';

/** O desenho de um passarinho, virado para a esquerda quando `virado` é true. */
function desenhoDoPassarinho(passarinho, i) {
  const corpo = document.createElementNS(SVG, 'g');
  corpo.setAttribute('class', 'praca-passarinho-corpo');
  // Cada passarinho começa a se mexer num tempo diferente, para não pularem juntos.
  corpo.style.animationDelay = `${i * 1.3}s`;
  corpo.append(fundoDeClique(), grupoDoDesenho(passarinho.desenho));
  if (!passarinho.virado) return corpo;
  const espelho = document.createElementNS(SVG, 'g');
  espelho.setAttribute('transform', 'translate(16 0) scale(-1 1)');
  espelho.append(corpo);
  return espelho;
}

/** Desenha na cena os passarinhos do bioma escolhido, cada um como um botão. */
function montarPassarinhos() {
  const camada = document.getElementById('praca-passarinhos');
  if (!camada) return;
  camada.replaceChildren(
    ...(passarinhosDaPraca[biomaAtual()] || []).map((passarinho, i) =>
      botaoSvg({
        classe: 'praca-passarinho',
        x: passarinho.x,
        y: passarinho.y,
        rotulo: `${nomeDoMorador(passarinho)} (${passarinho.cientifico}). Abrir a ficha.`,
        titulo: nomeDoMorador(passarinho),
        conteudo: [desenhoDoPassarinho(passarinho, i)],
        abrir: (botao) =>
          abrirFicha({
            name: passarinho.nome,
            scientific: passarinho.cientifico,
            fact: passarinho.curiosidade,
            source: passarinho.fonte,
            url: passarinho.link,
            button: botao,
            ...fichaDoPassarinho(passarinho),
          }),
      })
    )
  );
}

/** A ficha de um passarinho, a mesma na cena e no fichário. */
function fichaDoPassarinho(passarinho) {
  return {
    apelido: passarinho.apelido,
    category: 'Passarinho da praça',
  };
}

/** O fichário abaixo da cena: a miniatura, o nome e o apelido de cada passarinho do bioma. */
function montarFichario() {
  const lista = document.getElementById('praca-passarinhos-fichario');
  if (!lista) return;
  preencherFichario(
    lista,
    (passarinhosDaPraca[biomaAtual()] || []).map((p) =>
      cartaoDeEspecie({
        registro: ['passarinho', p.nome, p.cientifico, p.curiosidade, p.fonte, p.link],
        desenho: desenharPlanta(p.desenho),
        legenda: p.apelido,
        ficha: fichaDoPassarinho(p),
      })
    )
  );
}

/** Refaz a cena e o fichário com os passarinhos do bioma escolhido. */
function montar() {
  montarPassarinhos();
  montarFichario();
}

export function iniciarPraca() {
  montar();
  document.addEventListener('sitio-ambiente', montar);
  // A cena só chega quando a Praça aparece na tela (js/cenas.js): aí os passarinhos pousam.
  document.addEventListener('sitio-cena', (e) => e.detail.nome === 'praca' && montarPassarinhos());
}
