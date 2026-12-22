/**
 * Placas do mapa: mostrar ou esconder
 * -----------------------------------
 * Botão da placa (desenhada em SVG no index.html) no cabeçalho, no computador e no celular (#154).
 * Sem escolha guardada, vale o jeito de sempre: com mouse, as placas dos lugares
 * ficam escondidas até o mouse passar pelo desenho; no toque, ficam à vista.
 * O botão inverte o que a pessoa está vendo e guarda a escolha neste navegador
 * (localStorage, chave "sitio-placas"), como o bioma e o modo.
 * A escolha vira o atributo data-placas no <html> ("visiveis" ou "escondidas"),
 * que o css/componentes/pontos-clicaveis.css usa. Escondidas, as placas continuam
 * no Tab e aparecem no foco; o desenho do lugar segue clicável (js/mapa/legendas.js).
 */

const CHAVE = 'sitio-placas';
const COM_MOUSE = matchMedia('(hover: hover) and (pointer: fine)');

/** As placas estão escondidas agora? (pela escolha guardada ou pelo jeito de sempre) */
export function placasEscondidas() {
  const escolha = document.documentElement.dataset.placas;
  if (escolha) return escolha === 'escondidas';
  return COM_MOUSE.matches;
}

export function iniciarPlacasDoMapa() {
  const raiz = document.documentElement;
  const botao = document.getElementById('placas-do-mapa');
  let guardado = null;
  try {
    guardado = localStorage.getItem(CHAVE);
  } catch {
    // Sem armazenamento (modo privado, por exemplo): vale o jeito de sempre.
  }
  if (guardado === 'visiveis' || guardado === 'escondidas') raiz.dataset.placas = guardado;
  atualizar();
  COM_MOUSE.addEventListener('change', atualizar);
  if (!botao) return;
  botao.addEventListener('click', () => {
    const escolha = placasEscondidas() ? 'visiveis' : 'escondidas';
    raiz.dataset.placas = escolha;
    try {
      localStorage.setItem(CHAVE, escolha);
    } catch {
      // Sem armazenamento, a escolha vale só até a página ser recarregada.
    }
    atualizar();
    const aviso = document.getElementById('veu-status');
    if (aviso)
      aviso.textContent =
        escolha === 'escondidas'
          ? 'Placas escondidas: o nome de cada lugar aparece ao passar o mouse, no foco ou no primeiro toque.'
          : 'Placas à vista: o nome de cada lugar fica sempre no mapa.';
  });

  /** O botão fica "apertado" quando as placas estão escondidas. */
  function atualizar() {
    if (botao) botao.setAttribute('aria-pressed', String(placasEscondidas()));
  }
}
