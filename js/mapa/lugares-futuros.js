/**
 * Lugares futuros no mapa
 * -----------------------
 * Acinzenta, no desenho do mapa, só as construções dos lugares que ainda vão
 * abrir. Cada parte do desenho de um lugar tem, no assets/cenas/mapa.svg, o
 * atributo data-lugar com o id do lugar (por exemplo, data-lugar="lojinha").
 * Quem diz se o lugar é futuro é a placa: <a class="pin" data-status="futuro">.
 * Assim, para abrir um lugar, basta tirar o data-status da placa; o desenho
 * volta a ter cor sozinho. O visual fica em css/componentes/status.css.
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
