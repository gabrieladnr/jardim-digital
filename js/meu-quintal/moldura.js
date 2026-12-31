/**
 * Meu Quintal: a moldura das páginas
 * ----------------------------------
 * O que se repete nas quatro páginas do Meu Quintal (Hoje, Colheitas, Cesta e Ajustes): o botão
 * do modo Diurno e Noturno, o aviso de quando o navegador não guarda nada e a linha que conta
 * como está a planilha.
 */
import { guardou } from './dados.js';
import { ligacao, ocupado } from './conversa.js';
import { baixarCopia } from './guardado.js';

const el = (id) => document.getElementById(id);

/** O botão do modo: a mesma escolha do mapa (localStorage "sitio-modo"). */
export function iniciarModo() {
  const botao = el('trocar-modo');
  const raiz = document.documentElement;
  const mostrar = () => {
    botao.textContent = raiz.dataset.mode === 'night' ? '☀️ Modo Diurno' : '🌙 Modo Noturno';
  };
  botao.addEventListener('click', () => {
    raiz.dataset.mode = raiz.dataset.mode === 'night' ? 'day' : 'night';
    raiz.dataset.modePref = raiz.dataset.mode;
    try {
      localStorage.setItem('sitio-modo', raiz.dataset.mode);
    } catch {
      // sem armazenamento, a escolha vale até sair da página
    }
    mostrar();
  });
  mostrar();
}

/** Aparece quando o navegador não deixa guardar, com um botão para baixar a cópia ali mesmo. */
export function iniciarAvisoDeGuardar() {
  const mostrar = () => {
    el('nao-guardou').hidden = guardou;
  };
  el('copia-de-emergencia').addEventListener('click', baixarCopia);
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}

/** Uma linha sobre a planilha, só para quem ligou uma. Em Ajustes, ela já tem o lugar dela. */
export function iniciarLinhaDaPlanilha() {
  const linha = el('planilha-agora');
  if (!linha) return;
  const mostrar = () => {
    linha.hidden = !ligacao;
    linha.classList.toggle('quintal-alerta', !ocupado && !!ligacao?.problema);
    linha.firstElementChild.textContent = `Planilha: ${ocupado ? 'conversando…' : ligacao?.frase || ''}`;
  };
  document.addEventListener('planilha-mudou', mostrar);
  mostrar();
}
