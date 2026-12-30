/**
 * Meu Quintal
 * -----------
 * Liga as partes da página meu-quintal/index.html. Ela tem endereço próprio e não usa o
 * js/main.js do mapa: este módulo se inicia sozinho. Se uma parte falhar, as outras seguem.
 */
import { iniciarMeuSitio } from '../meu-sitio.js';
import { meuSitio } from '../escolhas.js';
import { iniciarCanteiros } from './canteiros.js';
import { iniciarCronometro } from './cronometro.js';
import { iniciarColheitas } from './colheitas.js';
import { iniciarProjeto } from './projeto.js';
import { iniciarCesta } from './cesta.js';
import { iniciarGuardado } from './guardado.js';
import { iniciarPlanilha } from './planilha.js';

/** O botão do modo Diurno e Noturno: a mesma escolha do mapa (localStorage "sitio-modo"). */
function iniciarModo() {
  const botao = document.getElementById('trocar-modo');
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
      // sem armazenamento, a escolha vale até fechar a página
    }
    mostrar();
  });
  mostrar();
}

/** O nome do sítio e o do personagem, de js/dados/meu-sitio.js. */
function iniciarNomes() {
  iniciarMeuSitio();
  document.title = `Meu Quintal · ${meuSitio.nome}`;
}

for (const iniciar of [
  iniciarNomes,
  iniciarModo,
  iniciarCanteiros,
  iniciarColheitas,
  iniciarCronometro,
  iniciarProjeto,
  iniciarCesta,
  iniciarGuardado,
  iniciarPlanilha,
]) {
  try {
    iniciar();
  } catch (erro) {
    console.error(`Não foi possível iniciar ${iniciar.name}:`, erro);
  }
}
