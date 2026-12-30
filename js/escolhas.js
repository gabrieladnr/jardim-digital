/**
 * As escolhas que valem agora
 * ---------------------------
 * Junta o js/dados/meu-sitio.js com o rascunho do formulário "Comece aqui", que fica só neste
 * navegador (localStorage "sitio-rascunho"). Assim dá para ver o sítio com o seu nome e o seu
 * personagem antes de mexer nos arquivos. Quando `mostrarComeceAqui` é false, o rascunho não
 * conta mais: vale só o que está no arquivo, igual para todo mundo.
 */
import { meuSitio as doArquivo } from './dados/meu-sitio.js';

const GUARDADO = 'sitio-rascunho';

/** O rascunho deste navegador: um objeto com os mesmos campos do arquivo, ou vazio. */
function rascunho() {
  if (!doArquivo.mostrarComeceAqui) return {};
  try {
    return JSON.parse(localStorage.getItem(GUARDADO)) || {};
  } catch {
    return {}; // navegação privada pode bloquear o localStorage
  }
}

/** O arquivo com o rascunho por cima. É um objeto só, que os outros módulos leem. */
export const meuSitio = { ...doArquivo, ...rascunho() };

/** Guarda as mudanças do formulário neste navegador. */
export function guardarRascunho(mudancas) {
  Object.assign(meuSitio, mudancas);
  try {
    localStorage.setItem(GUARDADO, JSON.stringify({ ...rascunho(), ...mudancas }));
  } catch {
    // sem localStorage, a escolha vale até fechar a página
  }
}

/** Joga o rascunho fora: volta a valer o que está no arquivo. */
export function apagarRascunho() {
  try {
    localStorage.removeItem(GUARDADO);
  } catch {
    // não havia nada guardado
  }
}
