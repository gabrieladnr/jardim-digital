/**
 * Som da água do Banho de Mangueira
 * ---------------------------------
 * Um chiado suave de água, feito na hora com a Web Audio API (a API de som do
 * navegador): um ruído aleatório passa por um filtro que tira os agudos, e o volume
 * sobe e desce devagar. Não há arquivo de áudio para baixar.
 * O som começa desligado e só liga quando a pessoa aperta "Ligar som".
 * Só funções auxiliares: o jogo (banho-de-mangueira.js) decide quando usar.
 */

/** Cria o som da água. Nada toca até `ligar()` ser chamado por um clique. */
export function criarSomDaAgua() {
  let audio = null,
    gain = null;

  /**
   * Prepara o som (na primeira vez) e retoma o áudio do navegador. Devolve false se o
   * navegador não tiver Web Audio. Precisa vir de um clique: os navegadores só deixam
   * tocar som depois de uma ação da pessoa.
   */
  async function ligar() {
    if (!audio) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      audio = new Audio();
      gain = audio.createGain();
      gain.gain.value = 0;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
        data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      source.start();
    }
    await audio.resume();
    return true;
  }

  /** Sobe ou baixa o volume devagar: tocando só com a torneira aberta e o som ligado. */
  function volume(tocando) {
    if (gain) gain.gain.setTargetAtTime(tocando ? 0.055 : 0, audio.currentTime, 0.15);
  }

  return { ligar, volume };
}
