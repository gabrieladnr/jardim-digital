/**
 * Mural: Obras no Sítio
 * ---------------------
 * Bloco "Obras no Sítio" (#progresso), na página Tarefas do Sítio. Mostra o que está em
 * obra, o que vem pela frente e o que ficou pronto há pouco, a partir das issues do
 * GitHub que mudam o que quem visita vê (áreas Conteúdo, Design e Navegação).
 * Os dados vêm de js/dados/tarefas.js, gerado por scripts/gerar_tarefas.py junto com a
 * sincronização do backlog. Nada é salvo no navegador.
 */
import { tarefasDoSitio } from '../dados/tarefas.js';

const formatoDaData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });
const dataPorExtenso = (iso) => formatoDaData.format(new Date(iso + 'T00:00:00Z'));

/** Um item da lista: o título e um link para a issue no GitHub. */
function itemDaTarefa({ numero, titulo, fechada }, repositorio) {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `https://github.com/${repositorio}/issues/${numero}`;
  link.textContent = `#${numero}`;
  link.setAttribute('aria-label', `issue ${numero} no GitHub`);
  item.append(titulo, ' · ', link);
  if (fechada) {
    const quando = document.createElement('time');
    quando.dateTime = fechada;
    quando.textContent = dataPorExtenso(fechada);
    item.append(' · pronta em ', quando);
  }
  return item;
}

/** Um subtítulo com a lista embaixo (ou nada, se a lista estiver vazia). */
function lista(titulo, itens, repositorio) {
  if (!itens.length) return [];
  const cabecalho = document.createElement('h4');
  cabecalho.textContent = `${titulo} (${itens.length})`;
  const ul = document.createElement('ul');
  ul.append(...itens.map((item) => itemDaTarefa(item, repositorio)));
  return [cabecalho, ul];
}

export function iniciarMuralObras() {
  const { grupos, geradoEm, repositorio } = tarefasDoSitio;
  const caixa = document.getElementById('tarefas');
  const feitas = grupos.reduce((soma, g) => soma + g.totalFeitas, 0);
  const abertas = grupos.reduce((soma, g) => soma + g.emObra.length + g.proximas.length, 0);
  const total = feitas + abertas;

  const barra = document.getElementById('barra');
  barra.max = total;
  barra.value = feitas;
  document.getElementById('placar').textContent =
    `${feitas} de ${total} tarefas concluídas · ${Math.round((feitas / total) * 100)}%`;
  document.getElementById('tarefas-atualizado').textContent =
    `Atualizado em ${dataPorExtenso(geradoEm)}, a partir das tarefas do projeto no GitHub.`;

  for (const grupo of grupos) {
    const area = document.createElement('details');
    area.className = 'mural-area';
    area.open = grupo.emObra.length > 0;
    const titulo = document.createElement('summary');
    const porFazer = grupo.emObra.length + grupo.proximas.length;
    titulo.textContent = `${grupo.area} · ${grupo.totalFeitas} prontas, ${porFazer} por fazer`;
    area.append(
      titulo,
      ...lista('Em obra', grupo.emObra, repositorio),
      ...lista('Próximas', grupo.proximas, repositorio),
      ...lista('Prontas há pouco', grupo.feitas, repositorio)
    );
    caixa.append(area);
  }
}
