/**
 * Moradores do lago
 * -----------------
 * Põe no lago do mapa quem mora nele (js/dados/lago.js): a Nhanã, a jaçanã que anda
 * sobre as folhas; a irerê; na margem, o cágado do bioma de dia ou o anfíbio à noite; o
 * jacaré, que só aparece à noite, boiando; e uma ondinha na água. O peixe do bioma fica escondido: quem clica na ondinha vê o
 * peixe pular, e a ficha dele abre logo depois.
 *
 * Os botões usam a mesma classe da paisagem clicável (`paisagem-ponto`): têm o mesmo
 * jeito no mouse, no foco e na legenda, e a mesma área de toque mínima. A camada é
 * refeita a cada troca de bioma ou de modo (evento "sitio-ambiente").
 */

import { nhana, irere, jacare, ondinha, porBioma, nomeDoMorador } from '../dados/lago.js';
import { desenharPlanta } from '../especies/desenho-pixel.js';
import { abrirFicha, biomaAtual } from '../especies/ficha.js';

/** Tempo do pulo do peixe, em milissegundos (o mesmo da animação em css/componentes/lago.css). */
const PULO = 900;

/** Os dados que a ficha precisa, a partir de um morador do lago. */
function fichaDe(morador) {
  return {
    name: morador.nome,
    scientific: morador.cientifico,
    fact: morador.curiosidade,
    source: morador.fonte,
    url: morador.link,
    apelido: morador.apelido,
    category: 'Bicho da lagoa',
  };
}

/** Um botão posicionado no mapa (em porcentagem de 900 × 650), com o desenho em pixel art. */
function botaoNoMapa(ponto, desenho, legenda) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'paisagem-ponto lago-morador';
  botao.dataset.desenho = 'pixel';
  botao.dataset.legenda = legenda;
  botao.style.left = (ponto.x / 9).toFixed(2) + '%';
  botao.style.top = (ponto.y / 6.5).toFixed(2) + '%';
  botao.style.width = (ponto.largura / 9).toFixed(2) + '%';
  botao.style.height = (ponto.altura / 6.5).toFixed(2) + '%';
  botao.append(desenharPlanta(desenho));
  return botao;
}

/** Um morador que aparece no mapa e abre a ficha ao clicar. */
function morador(dados, legenda = dados.apelido || dados.nome) {
  const botao = botaoNoMapa(dados, dados.desenho, legenda);
  const quem = dados.apelido ? nomeDoMorador(dados) : dados.nome;
  botao.setAttribute('aria-label', `${quem}, na Lagoa Jaçanã · abrir a ficha`);
  botao.addEventListener('click', () => abrirFicha({ ...fichaDe(dados), button: botao }));
  return botao;
}

/**
 * A ondinha do peixe escondido. Ao clicar, o peixe aparece pulando (só uma vez por
 * clique) e a ficha abre quando o pulo termina. Com "reduzir movimento", a ficha
 * abre na hora, e o peixe aparece parado.
 */
function ondinhaDoPeixe(peixe) {
  const botao = botaoNoMapa(ondinha, ondinha.desenho, 'Algo se mexe na água');
  botao.setAttribute('aria-label', 'Algo se mexe na água · ver quem pula e abrir a ficha');
  const desenhoDoPeixe = desenharPlanta(peixe.desenho);
  desenhoDoPeixe.classList.add('lago-peixe');
  botao.append(desenhoDoPeixe);
  botao.addEventListener('click', () => {
    if (botao.dataset.pulando) return;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    botao.dataset.pulando = 'sim';
    setTimeout(
      () => {
        delete botao.dataset.pulando;
        abrirFicha({ ...fichaDe(peixe), button: botao });
      },
      parado ? 0 : PULO
    );
  });
  return botao;
}

/** Cria a camada do lago no mapa e a refaz quando o bioma ou o modo mudam. */
export function iniciarLago() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  const camada = document.createElement('div');
  camada.className = 'lago-moradores';
  camada.setAttribute('role', 'group');
  camada.setAttribute('aria-label', 'Moradores da Lagoa Jaçanã');
  mapa.append(camada);
  let mostrado = '';

  function mostrar() {
    const bioma = biomaAtual();
    const noite = document.documentElement.dataset.mode === 'night';
    if (mostrado === bioma + noite) return;
    mostrado = bioma + noite;
    const doBioma = porBioma[bioma] || porBioma.mata;
    // De dia, o cágado na margem; à noite, o anfíbio no lugar dele e o jacaré na água.
    const naMargem = noite ? doBioma.noite : doBioma.dia;
    camada.replaceChildren(
      morador(nhana),
      morador(irere),
      morador(naMargem),
      ...(noite ? [morador(jacare)] : []),
      ondinhaDoPeixe(doBioma.peixe)
    );
  }
  document.addEventListener('sitio-ambiente', mostrar);
  mostrar();
}
