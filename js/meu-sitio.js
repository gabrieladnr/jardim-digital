/**
 * Leva as escolhas de js/dados/meu-sitio.js para a página
 * -------------------------------------------------------
 * No HTML, um elemento com `data-meu="nome"` recebe o nome do sítio; os outros valores
 * são `quem-cuida`, `email`, `personagem` ("o gato-do-mato" ou "Pipoca, o gato-do-mato"),
 * `personagem-curto` (só o nome), `cientifico`, `sobre` e `fonte`. Uma imagem com
 * `data-meu-desenho` mostra o desenho do personagem.
 *
 * Enquanto a página "Comece aqui" existir, dá para experimentar outro personagem sem mexer
 * no código: a escolha fica só no navegador (localStorage "sitio-personagem"). Para valer
 * para todo mundo, ela precisa ir para js/dados/meu-sitio.js.
 */
import { meuSitio } from './dados/meu-sitio.js';
import { personagens } from './dados/personagens.js';

const GUARDADO = 'sitio-personagem';

/** O personagem guardado neste navegador, se a página "Comece aqui" estiver ligada. */
function experimentado() {
  if (!meuSitio.mostrarComeceAqui) return null;
  try {
    return localStorage.getItem(GUARDADO);
  } catch {
    return null; // navegação privada pode bloquear o localStorage
  }
}

/** O personagem que vale agora, com o nome pronto para usar nas frases. */
export function personagemAtual() {
  const achar = (id) => personagens.find((p) => p.id === id);
  const p = achar(experimentado()) || achar(meuSitio.personagem) || personagens[0];
  const especie = `${p.artigo} ${p.especie}`;
  const nome = meuSitio.nomeDoPersonagem.trim();
  return {
    ...p,
    curto: nome || especie,
    completo: nome ? `${nome}, ${especie}` : especie,
    desenho: `assets/personagens/${p.id}.svg`,
  };
}

/** Experimenta um personagem neste navegador e avisa o resto do site. */
export function experimentarPersonagem(id) {
  try {
    localStorage.setItem(GUARDADO, id);
  } catch {
    // sem localStorage, a escolha só não fica guardada
  }
  aplicar();
  document.dispatchEvent(new CustomEvent('sitio-personagem'));
}

/** A primeira letra maiúscula, para começo de frase (data-meu-maiuscula). */
const maiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

function aplicar() {
  const p = personagemAtual();
  const textos = {
    nome: meuSitio.nome,
    'quem-cuida': meuSitio.quemCuida,
    email: meuSitio.email,
    personagem: p.completo,
    'personagem-curto': p.curto,
    cientifico: p.cientifico,
    sobre: p.sobre,
    fonte: p.fonte,
  };
  for (const el of document.querySelectorAll('[data-meu]')) {
    const texto = textos[el.dataset.meu] ?? '';
    el.textContent = 'meuMaiuscula' in el.dataset ? maiuscula(texto) : texto;
    if (el.dataset.meu === 'email') el.href = `mailto:${meuSitio.email}`;
    if (el.dataset.meu === 'fonte') el.href = p.link;
  }
  for (const img of document.querySelectorAll('[data-meu-desenho]')) {
    img.src = p.desenho;
    img.alt = `${maiuscula(p.completo)}, ${p.objeto}`;
  }
}

export function iniciarMeuSitio() {
  document.title = `${meuSitio.nome} — Jardim Digital`;
  aplicar();
}
