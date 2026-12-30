/**
 * Comece aqui
 * -----------
 * A página para quem acabou de copiar o modelo: mostra os personagens, deixa experimentar
 * cada um e escreve a linha que vai para js/dados/meu-sitio.js. Some do site (com os links
 * dela) quando `mostrarComeceAqui` é false.
 */
import { meuSitio } from '../dados/meu-sitio.js';
import { personagens } from '../dados/personagens.js';
import { experimentarPersonagem, personagemAtual } from '../meu-sitio.js';

export function iniciarComeceAqui() {
  if (!meuSitio.mostrarComeceAqui) {
    for (const el of document.querySelectorAll('[data-comece-aqui]')) el.remove();
    return;
  }
  const lista = document.getElementById('escolha-do-personagem');
  const linha = document.getElementById('linha-do-personagem');
  if (!lista) return;
  const mostrarLinha = () => {
    linha.textContent = `personagem: '${personagemAtual().id}',`;
  };
  lista.replaceChildren(
    ...personagens.map((p) => {
      const rotulo = document.createElement('label');
      const opcao = Object.assign(document.createElement('input'), {
        type: 'radio',
        name: 'personagem',
        value: p.id,
        checked: p.id === personagemAtual().id,
      });
      const desenho = Object.assign(document.createElement('img'), {
        src: `assets/personagens/${p.id}.svg`,
        alt: '',
        width: 96,
        height: 112,
        loading: 'lazy',
      });
      const nome = document.createElement('b');
      nome.textContent = p.especie.charAt(0).toUpperCase() + p.especie.slice(1);
      const objeto = document.createElement('small');
      objeto.textContent = p.objeto;
      opcao.addEventListener('change', () => {
        experimentarPersonagem(p.id);
        mostrarLinha();
      });
      rotulo.append(opcao, desenho, nome, objeto);
      return rotulo;
    })
  );
  mostrarLinha();
}
