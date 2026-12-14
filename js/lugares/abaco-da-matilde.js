/**
 * Ábaco da Matilde
 * ----------------
 * Na parede da toca (assets/cenas/toca.svg), um ábaco de sementes mostra o quanto a
 * Matilde já leu de cada livro da biblioteca. Cada vareta é um livro (2 a 9) e tem 10
 * sementes; cada semente vale 10% dos textos daquele livro.
 *
 * Os números vêm de js/dados/leitura-da-matilde.js, gerado por scripts/gerar_biblioteca.py
 * a partir das propriedades `leitura` e `progresso` das fichas no Obsidian.
 *
 * O desenho é enfeite (aria-hidden). Quem diz os números é o texto abaixo da cena:
 * um resumo e, dentro de um <details>, a leitura de cada livro.
 */
import { LEITURA_DA_MATILDE } from '../dados/leitura-da-matilde.js';

// Quanto uma semente anda para a direita, em unidades do desenho (o espaço vazio da vareta).
const PASSO_DA_SEMENTE = 13;

/** Quantas das 10 sementes ficam do lado "lido": pelo menos uma, se ela já começou. */
export function sementesLidas(porcentagem) {
  if (porcentagem <= 0) return 0;
  return Math.min(10, Math.max(1, Math.round(porcentagem / 10)));
}

/** Frase de um livro, como "Política e liberdade: 3 de 21 textos lidos, lendo 1." */
function fraseDoLivro({ titulo, lidos, lendo, total }) {
  const lendoTexto = lendo ? `, lendo ${lendo}` : '';
  return `${titulo}: ${lidos} de ${total} textos lidos${lendoTexto}.`;
}

export function iniciarAbacoDaMatilde() {
  const resumo = document.getElementById('abaco-resumo');
  const lista = document.getElementById('abaco-livros');
  if (!resumo || !lista) return;

  for (const livro of LEITURA_DA_MATILDE) {
    // Move as sementes da ponta direita da vareta, uma por décimo lido.
    const sementes = [...document.querySelectorAll(`.abaco-semente[data-livro="${livro.livro}"]`)];
    const lidas = sementesLidas(livro.porcentagem);
    sementes.slice(sementes.length - lidas).forEach((semente) => {
      semente.setAttribute('transform', `translate(${PASSO_DA_SEMENTE} 0)`);
      semente.setAttribute('fill', livro.cor);
    });
    const item = document.createElement('li');
    item.textContent = fraseDoLivro(livro);
    lista.append(item);
  }

  const lidos = LEITURA_DA_MATILDE.reduce((soma, livro) => soma + livro.lidos, 0);
  const total = LEITURA_DA_MATILDE.reduce((soma, livro) => soma + livro.total, 0);
  resumo.textContent =
    `Na parede da toca, o ábaco de sementes conta o quanto a Matilde já leu: ` +
    `${lidos} de ${total} textos da biblioteca. Cada vareta é um livro, e cada semente ` +
    `vale um décimo dos textos dele.`;
}
