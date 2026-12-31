/**
 * As partes de cada lugar
 * -----------------------
 * Cada lugar do Sítio tem o seu JavaScript: a Praça põe os passarinhos no chafariz, o Caderno
 * monta o catálogo, o Quintal tem o jogo. Esta lista diz, para cada parte, em que elemento da
 * página ela age, qual módulo buscar e qual função chamar.
 *
 * O import() com parênteses (import dinâmico) busca o módulo só quando é chamado. Assim, uma
 * página própria, como /praca/, baixa só o que usa. No Live Server, todos os lugares estão no
 * index.html, e todas as partes são carregadas.
 *
 * Lugar novo com JavaScript: escreva o módulo em js/lugares/ e acrescente uma linha aqui.
 */

const cena = (nome) => `[data-cena="${nome}"]`;

/** [elemento que precisa existir na página, como buscar o módulo, função que ele exporta]. */
const PARTES = [
  ['#ficha-especie', () => import('../especies/ficha.js'), 'iniciarFicha'],
  [
    `[data-ficha-nota], [data-galinha], #mapa, ${cena('casinha')}, ${cena('toca')}`,
    () => import('../especies/outras-fichas.js'),
    'iniciarOutrasFichas',
  ],
  ['[data-fichario]', () => import('../especies/pomar-e-horta.js'), 'iniciarPomarEHorta'],
  ['#apiario-fichas', () => import('../especies/apiario.js'), 'iniciarApiario'],
  [
    `${cena('estufa')}, #orquidario-fichario`,
    () => import('../especies/estufa-especies.js'),
    'iniciarEstufaEspecies',
  ],
  ['#poleiro', () => import('./poleiro.js'), 'iniciarPoleiro'],
  ['#visao-cal', () => import('./agenda.js'), 'iniciarAgenda'],
  ['#agenda-dias', () => import('./agenda-do-mes.js'), 'iniciarAgendaDoMes'],
  ['#estacao-agora', () => import('./agenda-do-mes.js'), 'iniciarEstacaoDeHoje'],
  ['#portao', () => import('../layout/contagem-portao.js'), 'iniciarContagemPortao'],
  ['#lista-especies-bioma', () => import('./moradores.js'), 'iniciarMoradores'],
  [cena('biblioteca'), () => import('./biblioteca.js'), 'iniciarBiblioteca'],
  ['#caderno-catalogo', () => import('./caderno-de-achados.js'), 'iniciarCadernoDeAchados'],
  ['#tarefas', () => import('./mural-obras.js'), 'iniciarMuralObras'],
  [cena('casinha'), () => import('./mural.js'), 'iniciarMural'],
  [cena('toca'), () => import('./toca.js'), 'iniciarToca'],
  [cena('toca'), () => import('./abaco-da-matilde.js'), 'iniciarAbacoDaMatilde'],
  [cena('toca'), () => import('./biblioteca-da-matilde.js'), 'iniciarBibliotecaDaMatilde'],
  [cena('praca'), () => import('./praca.js'), 'iniciarPraca'],
  [cena('galinheiro'), () => import('./galinheiro.js'), 'iniciarGalinheiro'],
  [cena('lagoa'), () => import('./lagoa.js'), 'iniciarLagoa'],
  ['#water-canvas', () => import('./jogo-do-quintal.js'), 'iniciarJogoQuandoAparecer'],
];

/**
 * Descobre de quais partes esta página precisa e começa a buscá-las. Chame antes de
 * carregarCenas(), que troca os marcadores [data-cena] pelos desenhos. Devolve uma função que
 * inicia as partes, na ordem da lista; se uma falhar, as outras continuam.
 */
export function buscarPartes() {
  const daqui = PARTES.filter(([elemento]) => document.querySelector(elemento)).map(
    ([, buscar, funcao]) => [buscar(), funcao]
  );
  // Um erro de rede é tratado na hora de iniciar, logo abaixo; aqui, só não vira aviso solto.
  for (const [modulo] of daqui) modulo.catch(() => {});
  return async function iniciarPartes() {
    for (const [modulo, funcao] of daqui) {
      try {
        (await modulo)[funcao]();
      } catch (erro) {
        console.error(`Não foi possível iniciar ${funcao}:`, erro);
      }
    }
  };
}
