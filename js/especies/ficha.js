/**
 * Ficha de espécie
 * ----------------
 * A janela (<dialog id="ficha-especie">) que mostra a miniatura em pixel art (a mesma do
 * Caderno de achados, js/especies/miniatura.js), nome, nome científico, curiosidade,
 * fonte, situação de ameaça e Wikipédia de uma espécie. Todas as partes do site que
 * abrem fichas (mapa, Guia, Apiário, Estufa, Galinheiro, jogo) usam `abrirFicha()`.
 * Ao fechar, o foco volta para quem abriu a ficha. Abrir a ficha também marca a espécie
 * como achada no registro de achados (js/especies/achados.js), menos quando quem abre é
 * o próprio Caderno de achados.
 */

import { conservacao, categorias, listasOficiais, apelidos, wikipedia } from '../dados/especies.js';
import { registrarAchado } from './achados.js';
import { miniaturaDaEspecie } from './miniatura.js';
import { desenharPlanta } from './desenho-pixel.js';

export const nomesDosBiomas = { caatinga: 'Caatinga', cerrado: 'Cerrado', mata: 'Mata Atlântica' };

/** O bioma escolhido agora (lido do <html>, como o resto do site faz). */
export function biomaAtual() {
  return document.documentElement.dataset.biome || 'mata';
}

// Quem abriu a ficha, para devolver o foco quando ela fechar.
let opener;

/** Preenche e abre a janela da ficha (<dialog>), com nome científico, curiosidade e fonte. */
export function abrirFicha({
  name,
  scientific,
  fact,
  source,
  url,
  button,
  category,
  extra,
  rotulo,
  aviso,
  apelido: apelidoProprio,
  biomasDoAchado,
  semAchado = false,
  desenhoProprio,
}) {
  // Conta como achado no bioma escolhido (ou nos biomas próprios da espécie, como os cogumelos).
  if (!semAchado) registrarAchado(scientific, biomasDoAchado);
  // `rotulo` substitui "bioma da tela · categoria" quando a espécie tem bioma próprio (ex.: cogumelos da toca).
  document.getElementById('ficha-categoria').textContent =
    rotulo || nomesDosBiomas[biomaAtual()] + ' · ' + category;
  document.getElementById('ficha-nome').textContent = name;
  // A miniatura em pixel art, a mesma do Caderno de achados. Decorativa: o nome já diz quem é.
  const desenho = document.getElementById('ficha-desenho');
  // `desenhoProprio` serve a quem não pode usar o da espécie (o galo, que é da espécie das galinhas).
  const svg = desenhoProprio ? desenharPlanta(desenhoProprio) : miniaturaDaEspecie(scientific);
  desenho.replaceChildren(...(svg ? [svg] : []));
  desenho.hidden = !svg;
  document.getElementById('ficha-cientifico').textContent = scientific;
  document.getElementById('ficha-curiosidade').textContent = fact;
  // Apelido: só os bichos fixos do Sítio têm um (ver `apelidos` em js/dados/especies.js).
  // As galinhas do Galinheiro são da mesma espécie, então cada uma passa o seu (`apelido`).
  const apelido = document.getElementById('ficha-apelido');
  const nomeNoSitio = apelidoProprio || (apelidos[name] && apelidos[name][0]);
  apelido.hidden = !nomeNoSitio;
  apelido.textContent = nomeNoSitio ? `No Sítio, atende por ${nomeNoSitio}.` : '';
  // Situação de ameaça: aparece só para as espécies que estão na Lista Nacional Oficial.
  const ameaca = document.getElementById('ficha-conservacao');
  const situacao = conservacao[scientific];
  ameaca.hidden = !situacao;
  if (situacao) {
    const [sigla, lista] = situacao;
    const fonte = listasOficiais[lista];
    ameaca.replaceChildren(
      `Ameaçada de extinção: ${categorias[sigla]} (${sigla}), segundo a Lista Nacional Oficial — `,
      fonte.link
        ? Object.assign(document.createElement('a'), {
            href: fonte.link,
            textContent: fonte.nome,
            target: '_blank',
            rel: 'noopener noreferrer',
          })
        : fonte.nome,
      '.'
    );
  }
  // Aviso de segurança (por exemplo, nos cogumelos: o site não serve para identificar).
  const avisoP = document.getElementById('ficha-aviso');
  avisoP.hidden = !aviso;
  avisoP.textContent = aviso || '';
  const link = document.getElementById('ficha-fonte');
  link.textContent = 'Fonte: ' + source;
  link.href = url;
  const extraParagraph = document.getElementById('ficha-fonte-extra');
  const extraLink = extraParagraph.querySelector('a');
  extraParagraph.hidden = !extra;
  if (extra) {
    extraLink.textContent = extra[0];
    extraLink.href = extra[1];
  } else {
    extraLink.textContent = '';
    extraLink.removeAttribute('href');
  }
  // Wikipédia: fonte complementar, quando a espécie tem verbete (ver `wikipedia` nos dados).
  const wiki = document.getElementById('ficha-wikipedia');
  const wikiLink = wiki.querySelector('a');
  const verbete = wikipedia[scientific];
  wiki.hidden = !verbete;
  if (!verbete) wikiLink.removeAttribute('href');
  if (verbete) {
    wikiLink.href = verbete;
    wikiLink.textContent = verbete.startsWith('https://pt.')
      ? 'Saiba mais na Wikipédia'
      : 'Saiba mais na Wikipédia (em inglês)';
    // hreflang diz a língua da página de destino (o texto do link continua em português).
    wikiLink.hreflang = verbete.startsWith('https://pt.') ? 'pt-BR' : 'en';
  }
  opener = button;
  document.getElementById('ficha-especie').showModal();
}

/** Devolve o foco a quem abriu a ficha quando a janela fecha (Esc, botão Fechar). */
export function iniciarFicha() {
  const dialog = document.getElementById('ficha-especie');
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
}
