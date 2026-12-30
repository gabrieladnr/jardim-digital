/**
 * Meu Quintal: as plantas
 * -----------------------
 * Quais espécies do Sítio dá para plantar em cada parte do quintal, e o desenho de cada fase.
 * As plantas dos três biomas valem para todo mundo: a lista começa pelo bioma escolhido.
 */
import { speciesByBiome, orquidario, especiesDoOrquidario } from '../dados/especies.js';
import { nomesDosBiomas } from '../especies/ficha.js';
import { miniaturaDaEspecie } from '../especies/miniatura.js';
import { desenharPlanta } from '../especies/desenho-pixel.js';

/** Os tipos de planta de cada parte do quintal: [título, tipos de js/dados/especies.js]. */
export const GRUPOS = {
  canteiro: [
    ['Flores e arbustos', ['flor', 'arbusto', 'florifera']],
    ['Ervas medicinais', ['erva']],
    ['Horta', ['hortalica']],
  ],
  pomar: [['Árvores e frutas', ['frutifera']]],
  cacto: [['Cactos', ['cacto']]],
};

export const biomaDaTela = () => document.documentElement.dataset.biome || 'mata';

/** As plantas de uma parte do quintal num bioma: [{ titulo, plantas: [{ nome, cientifico }] }]. */
export function plantasPara(parte, bioma = biomaDaTela()) {
  return GRUPOS[parte].map(([titulo, tipos]) => ({
    titulo,
    plantas: speciesByBiome[bioma]
      .filter((r) => tipos.includes(r[0]) && miniaturaDaEspecie(r[2]))
      .map((r) => ({ nome: r[1], cientifico: r[2] })),
  }));
}

const nomes = new Map(
  [...Object.values(speciesByBiome).flat(), ...especiesDoOrquidario].map((r) => [r[2], r[1]])
);
/** O nome comum pelo nome científico. */
export const nomeDaPlanta = (cientifico) => nomes.get(cientifico) || cientifico;

/** O nome do que uma sessão regou: a meta, a árvore, o cacto ou o canteiro ("" se foi livre). */
export function nomeDaSessao(dados, { tipo, alvo }) {
  const lista = { meta: 'metas', pomar: 'pomar', cacto: 'cactos', canteiro: 'canteiros' }[tipo];
  const item = lista && dados[lista].find((x) => x.id === alvo);
  return item ? item.nome || nomeDaPlanta(item.planta) : '';
}

/** A próxima orquídea de um bioma que a pessoa ainda não ganhou (ou null, se já tem todas). */
export function proximaOrquidea(bioma, ganhas) {
  const doBioma = orquidario.filter(([b]) => b === bioma).map(([, cientifico]) => cientifico);
  return doBioma.find((c) => !ganhas.includes(c)) || null;
}
export { nomesDosBiomas };

const VAZIA = '................';
const linhas = (...desenho) => [...Array(16 - desenho.length).fill(VAZIA), ...desenho];
const FASES_INICIAIS = {
  semente: {
    cores: { t: '#7a5636', T: '#5f4028', s: '#e2c591' },
    linhas: linhas('......tttt......', '....ttttsttt....', '..TTtTTtTTtTTT..'),
  },
  broto: {
    cores: { g: '#5a9a4e', G: '#3f7a34', t: '#7a5636', T: '#5f4028' },
    linhas: linhas(
      '.....g....g.....',
      '....ggg..ggg....',
      '.....gggggg.....',
      '.......GG.......',
      '.......GG.......',
      '.....ttGGtt.....',
      '..TTtTTtTTtTTT..'
    ),
  },
  pousio: {
    cores: { t: '#7a5636', T: '#5f4028', p: '#d8c08a', P: '#b8a06a' },
    linhas: linhas(
      '..pP..p..Pp..p..',
      '.p.Pp..pP..pP.p.',
      '.tTttTttTtttTtt.',
      '.TtTTtTtTTtTtTT.',
      '.tttTtttTttTttt.'
    ),
  },
};

/** O desenho de uma planta na fase dela: semente, broto, ainda pequena (folhas) ou inteira. */
export function desenhoDaFase(cientifico, indice) {
  const figura = document.createElement('span');
  figura.className = 'quintal-planta';
  figura.dataset.fase = indice;
  figura.setAttribute('aria-hidden', 'true');
  figura.append(
    indice === 'pousio' || indice < 2
      ? desenharPlanta(
          FASES_INICIAIS[indice === 'pousio' ? 'pousio' : ['semente', 'broto'][indice]]
        )
      : miniaturaDaEspecie(cientifico) || desenharPlanta(FASES_INICIAIS.broto)
  );
  return figura;
}
