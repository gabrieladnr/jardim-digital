/**
 * Lugares futuros no mapa
 * -----------------------
 * Marca, no desenho do mapa, as construções dos lugares que ainda vão abrir.
 * Por padrão o Sítio aparece todo colorido; o botão "Ver o Sítio de verdade",
 * na página Tarefas do Sítio, tira o "véu" e deixa essas construções em cinza.
 * Cada parte do desenho de um lugar tem, no assets/cenas/mapa.svg, o
 * atributo data-lugar com o id do lugar (por exemplo, data-lugar="lojinha").
 * Quem diz se o lugar é futuro é a placa: <a class="pin" data-status="futuro">.
 * Assim, para abrir um lugar, basta tirar o data-status da placa. O visual fica
 * em css/componentes/status.css, e a escolha do botão fica guardada neste
 * navegador (localStorage, chave "sitio-veu").
 */

/** Marca com a classe "apagado" as partes do desenho de cada lugar futuro. */
export function iniciarLugaresFuturos() {
  const mapa = document.querySelector('.map');
  if (!mapa) return;
  for (const placa of mapa.querySelectorAll('.pin[data-status="futuro"]')) {
    const lugar = placa.getAttribute('href').slice(1);
    for (const parte of mapa.querySelectorAll(`[data-lugar="${lugar}"]`)) {
      parte.classList.add('apagado');
    }
  }
}

/** Botão "Ver o Sítio de verdade": liga e desliga o cinza dos lugares futuros. */
export function iniciarVeuDoSitio() {
  const raiz = document.documentElement;
  const botao = document.getElementById('veu-do-sitio');
  const rotulo = botao && botao.querySelector('.veu-rotulo');
  const aviso = document.getElementById('veu-status');
  let guardado = null;
  try {
    guardado = localStorage.getItem('sitio-veu');
  } catch {
    // Sem acesso ao armazenamento (modo privado, por exemplo): o Sítio fica colorido.
  }
  aplicar(guardado === 'tirado', false);
  if (!botao) return;
  botao.addEventListener('click', () => aplicar(raiz.dataset.veu !== 'tirado', true));

  /** Tira (true) ou põe de volta (false) o véu, e conta o que mudou. */
  function aplicar(tirado, avisar) {
    if (tirado) raiz.dataset.veu = 'tirado';
    else delete raiz.dataset.veu;
    if (rotulo) rotulo.textContent = tirado ? 'Voltar a sonhar' : 'Ver o Sítio de verdade';
    if (botao) botao.classList.toggle('veu-tirado', tirado);
    try {
      if (tirado) localStorage.setItem('sitio-veu', 'tirado');
      else localStorage.removeItem('sitio-veu');
    } catch {
      // Sem armazenamento, a escolha vale só até a página ser recarregada.
    }
    if (avisar && aviso) {
      aviso.textContent = tirado
        ? 'Véu tirado: no mapa, os lugares que ainda vão abrir estão em cinza.'
        : 'O Sítio voltou a sonhar: o mapa está todo colorido de novo.';
    }
  }
}
