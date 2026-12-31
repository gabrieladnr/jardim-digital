/**
 * Meu Quintal
 * -----------
 * Liga as partes das páginas do Meu Quintal: Hoje, Colheitas, Cesta e Ajustes. Elas têm endereço
 * próprio e não usam o js/main.js do mapa: este módulo se inicia sozinho. O <body> diz qual é a
 * página (data-pagina), e só as partes dela são baixadas. Se uma parte falhar, as outras seguem.
 */
import { iniciarModo, iniciarAvisoDeGuardar, iniciarLinhaDaPlanilha } from './moldura.js';
import { iniciarSessao } from './sessao.js';
import { iniciarConversa } from './conversa.js';

/** As partes de cada página, baixadas na hora. */
const PARTES = {
  hoje: [
    () => import('./canteiros.js').then((m) => m.iniciarCanteiros()),
    () => import('./cronometro.js').then((m) => m.iniciarCronometro()),
  ],
  colheitas: [
    () => import('./colheitas.js').then((m) => m.iniciarColheitas()),
    () => import('./projeto.js').then((m) => m.iniciarProjeto()),
  ],
  cesta: [() => import('./cesta.js').then((m) => m.iniciarCesta())],
  ajustes: [
    () => import('./guardado.js').then((m) => m.iniciarGuardado()),
    () => import('./planilha.js').then((m) => m.iniciarPlanilha()),
  ],
};

/** Links de quando tudo ficava numa página só: levam para a página que tem aquela parte. */
const MUDARAM = {
  '#planilha': 'ajustes/#planilha',
  '#titulo-planilha': 'ajustes/#planilha',
  '#titulo-guardado': 'ajustes/',
  '#titulo-cesta': 'cesta/',
  '#titulo-colheitas': 'colheitas/',
  '#titulo-projeto': 'colheitas/#titulo-projeto',
};

/** Liga uma parte. Um erro nela vai para o console e não derruba o resto. */
async function ligar(iniciar) {
  try {
    await iniciar();
  } catch (erro) {
    console.error('Uma parte do Meu Quintal não abriu:', erro);
  }
}

const { pagina } = document.body.dataset;
if (pagina === 'hoje' && Object.hasOwn(MUDARAM, location.hash)) {
  location.replace(new URL(MUDARAM[location.hash], location.href));
} else {
  await Promise.all([iniciarModo, iniciarAvisoDeGuardar, iniciarLinhaDaPlanilha].map(ligar));
  // O tempo e a planilha vêm depois das telas, para elas já mostrarem o que mudar.
  await Promise.all(PARTES[pagina].map(ligar));
  await ligar(iniciarSessao);
  await ligar(iniciarConversa);
  document.body.dataset.pronto = 'sim';
  // As listas crescem depois de a página abrir: desce de novo até a parte pedida no endereço.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
