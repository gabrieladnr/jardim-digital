/**
 * Enfeites do mapa: mostrar ou esconder (#344)
 * -------------------------------------
 * Botão da flor, no cabeçalho: tira do mapa as flores, as árvores e os arbustos soltos, as
 * pistas dos bichos escondidos e as decorações. Ficam os lugares, com as plantas que são
 * deles, os caminhos e os bichos. A escolha fica no navegador ("sitio-enfeites").
 *
 * O mapa ganha a classe `sem-enfeites`, e o css/componentes/enfeites-do-mapa.css diz o que
 * some. Com display: none, o que some sai também do teclado e do leitor de tela.
 */

const CHAVE = 'sitio-enfeites';

export function iniciarEnfeitesDoMapa() {
  const mapa = document.querySelector('.map');
  const botao = document.getElementById('enfeites-do-mapa');
  if (!mapa || !botao) return;

  function aplicar(esconder) {
    mapa.classList.toggle('sem-enfeites', esconder);
    botao.setAttribute('aria-pressed', String(esconder));
    // O Caderno avisa que uma parte das espécies está fora do mapa.
    const nota = document.getElementById('caderno-sem-enfeites');
    if (nota) nota.hidden = !esconder;
  }

  let guardado = null;
  try {
    guardado = localStorage.getItem(CHAVE);
  } catch {
    // Sem armazenamento (modo privado, por exemplo): o mapa começa completo.
  }
  aplicar(guardado === 'escondidos');

  botao.addEventListener('click', () => {
    const esconder = !mapa.classList.contains('sem-enfeites');
    aplicar(esconder);
    try {
      if (esconder) localStorage.setItem(CHAVE, 'escondidos');
      else localStorage.removeItem(CHAVE);
    } catch {
      // Sem armazenamento, a escolha vale até recarregar a página.
    }
    const aviso = document.getElementById('veu-status');
    if (aviso)
      aviso.textContent = esconder
        ? 'Enfeites escondidos: no mapa ficam os lugares, os caminhos e os bichos.'
        : 'Enfeites à vista: as plantas, as pistas e as decorações voltaram ao mapa.';
  });
}
