/**
 * Praça central: Banho dos passarinhos
 * -------------------------------------
 * A cena da praça, o Banho dos passarinhos (assets/cenas/praca.svg) mostra o chafariz visto de frente. Este arquivo
 * põe na cena os três passarinhos do bioma escolhido (js/dados/praca.js), pousados na beirada
 * da bacia e na taça de cima. Cada um é um botão que abre a ficha, e conta como achado no
 * Caderno de achados. Ao trocar de bioma (evento "sitio-ambiente"), os passarinhos mudam.
 *
 * As árvores floridas, os arbustos e as flores do mapa aparecem abaixo da cena, no fichário
 * `data-fichario="florifera arbusto flor"`, preenchido por js/especies/pomar-e-horta.js.
 */

import { passarinhosDaPraca } from '../dados/praca.js';
import { nomeDoMorador } from '../dados/lago.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';
import { botaoSvg, fundoDeClique, grupoDoDesenho } from '../especies/desenho-pixel.js';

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
            apelido: passarinho.apelido,
            button: botao,
            category: 'Passarinho da praça',
          }),
      })
    )
  );
}

export function iniciarPraca() {
  montarPassarinhos();
  document.addEventListener('sitio-ambiente', montarPassarinhos);
}
