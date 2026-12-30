/**
 * Tarefas do sítio
 * ----------------
 * Mostra, na página Tarefas do Sítio, as listas de js/dados/tarefas.js e a barra com o
 * quanto já ficou pronto.
 */
import { tarefas } from '../dados/tarefas.js';

/** Um subtítulo com a lista embaixo (ou nada, se a lista estiver vazia). */
function lista(titulo, frases) {
  if (!frases.length) return [];
  const cabecalho = document.createElement('h4');
  cabecalho.textContent = `${titulo} (${frases.length})`;
  const ul = document.createElement('ul');
  ul.append(
    ...frases.map((frase) => Object.assign(document.createElement('li'), { textContent: frase }))
  );
  return [cabecalho, ul];
}

export function iniciarMuralObras() {
  const { fazendo, proximas, prontas } = tarefas;
  const total = fazendo.length + proximas.length + prontas.length;
  const barra = document.getElementById('barra');
  barra.max = total || 1;
  barra.value = prontas.length;
  document.getElementById('placar').textContent = `${prontas.length} de ${total} tarefas prontas`;
  document
    .getElementById('tarefas')
    .replaceChildren(
      ...lista('Fazendo', fazendo),
      ...lista('Próximas', proximas),
      ...lista('Prontas', prontas)
    );
}
