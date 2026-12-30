/**
 * Leva as escolhas de js/dados/meu-sitio.js para a página
 * -------------------------------------------------------
 * No HTML, um elemento com `data-meu="nome"` recebe o nome do sítio; os outros valores
 * são `quem-cuida`, `email`, `personagem` ("o gato-do-mato" ou "Pipoca, o gato-do-mato"),
 * `personagem-curto` (só o nome), `cientifico`, `sobre` e `fonte`. Uma imagem com
 * `data-meu-desenho` mostra o desenho do personagem.
 *
 * As escolhas vêm de js/escolhas.js: o arquivo js/dados/meu-sitio.js e, por cima, o rascunho
 * do formulário "Comece aqui". Quando o formulário muda, `atualizar()` refaz os textos.
 */
import { meuSitio } from './escolhas.js';
import { personagens } from './dados/personagens.js';

/** O personagem que vale agora, com o nome pronto para usar nas frases. */
export function personagemAtual() {
  const achar = (id) => personagens.find((p) => p.id === id);
  const p = achar(meuSitio.personagem) || personagens[0];
  const especie = `${p.artigo} ${p.especie}`;
  const nome = meuSitio.nomeDoPersonagem.trim();
  return {
    ...p,
    curto: nome || especie,
    completo: nome ? `${nome}, ${especie}` : especie,
    desenho: `assets/personagens/${p.id}.svg`,
    desenhoNoMapa: `assets/personagens/mapa/${p.id}.svg`,
  };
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

/** Refaz os textos e avisa o mapa e o jogo, que mostram o desenho do personagem. */
export function atualizar() {
  document.title = `${meuSitio.nome} — Jardim Digital`;
  aplicar();
  document.dispatchEvent(new CustomEvent('sitio-personagem'));
}

export function iniciarMeuSitio() {
  document.title = `${meuSitio.nome} — Jardim Digital`;
  aplicar();
}
