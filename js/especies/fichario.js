/**
 * Fichário: cartões de espécie com miniatura
 * ------------------------------------------
 * O mesmo cartão para todos os lugares que mostram espécies em grade (#242): Pomar,
 * Horta, Canteiro de Ervas, Jardim Seco, Banco de Sementes, Orquidário, Borboletário
 * e Apiário. Cada cartão é um botão com a miniatura em pixel art, o nome, o nome
 * científico e, quando ajuda, uma legenda curta (por exemplo, o bioma). Clicar abre a
 * mesma ficha do mapa. O visual fica em css/componentes/fichario.css.
 */

import { abrirFicha } from './ficha.js';

/**
 * Monta um cartão. `registro` é [tipo, nome, científico, curiosidade, fonte, link];
 * `desenho` é o SVG da miniatura; `ficha` traz o que muda na ficha (categoria, rótulo…).
 */
export function cartaoDeEspecie({ registro, desenho, legenda = '', ficha = {} }) {
  const [tipo, name, scientific, fact, source, url] = registro;
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'cartao-especie';
  botao.dataset.tipo = tipo;
  botao.setAttribute('aria-haspopup', 'dialog');
  const figura = document.createElement('span');
  figura.className = 'cartao-especie-desenho';
  if (desenho) figura.append(desenho);
  const nome = Object.assign(document.createElement('strong'), { textContent: name });
  const cientifico = Object.assign(document.createElement('i'), { textContent: scientific });
  botao.append(figura, nome, cientifico);
  if (legenda)
    botao.append(Object.assign(document.createElement('small'), { textContent: legenda }));
  botao.addEventListener('click', () =>
    abrirFicha({ name, scientific, fact, source, url, button: botao, ...ficha })
  );
  return botao;
}

/** Troca o conteúdo de uma lista (<ul class="fichario">) por estes cartões, um por <li>. */
export function preencherFichario(lista, cartoes) {
  lista.replaceChildren(
    ...cartoes.map((cartao) => {
      const item = document.createElement('li');
      item.append(cartao);
      return item;
    })
  );
}
