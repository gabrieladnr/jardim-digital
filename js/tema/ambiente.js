/**
 * Bioma e modo
 * ------------
 * Liga os seletores de bioma e de modo, salva a escolha neste navegador e
 * avisa o resto do site com o evento "sitio-ambiente".
 */

export function iniciarAmbiente() {
  const root = document.documentElement;
  const biome = document.getElementById('bioma-sitio');
  const mode = document.getElementById('modo-sitio');
  const descriptions = {
    caatinga:
      'Caatinga · Um cenário de tons de areia e verde seco, inspirado nas paisagens de pedra e cactos.',
    cerrado: 'Cerrado · Uma versão de verdes dourados, com clima visual de campo aberto.',
    mata: 'Mata Atlântica · Uma versão de verdes mais fechados, inspirada na sombra da floresta.',
  };
  try {
    const savedBiome = localStorage.getItem('sitio-bioma');
    const savedMode = localStorage.getItem('sitio-modo');
    if (Object.hasOwn(descriptions, savedBiome)) biome.value = savedBiome;
    mode.value = ['system', 'day', 'night'].includes(savedMode) ? savedMode : 'system';
  } catch {
    mode.value = 'system';
  }
  // "Sistema" segue o tema claro/escuro do aparelho e acompanha mudanças feitas lá.
  const systemDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const effectiveMode = () =>
    mode.value === 'system' ? (systemDark?.matches ? 'night' : 'day') : mode.value;
  /** Aplica bioma e modo no <html> (data-biome, data-mode), salva a escolha e avisa o site. */
  function setScene() {
    root.dataset.biome = biome.value;
    root.dataset.modePref = mode.value;
    root.dataset.mode = effectiveMode();
    // A frase do bioma fica no Guia, que só existe na página inicial.
    const descricao = document.getElementById('ambiente-descricao');
    if (descricao) descricao.textContent = descriptions[biome.value];
    try {
      localStorage.setItem('sitio-bioma', biome.value);
      localStorage.setItem('sitio-modo', mode.value);
    } catch {}
    document.dispatchEvent(new Event('sitio-ambiente'));
  }
  biome.addEventListener('change', setScene);
  mode.addEventListener('change', setScene);
  systemDark?.addEventListener?.('change', () => {
    if (mode.value === 'system') setScene();
  });
  setScene();
}
