/**
 * Miniatura de uma espécie em pixel art
 * -------------------------------------
 * O desenho pequeno de cada espécie, o mesmo no Caderno de achados e na ficha que abre ao
 * clicar no mapa: a fruta do Pomar, a fileira da Horta ou do Canteiro de Ervas, ou o
 * desenho 16 × 16 (plantas, borboletas, bichos, aves, abelhas, moradores do lago,
 * passarinhos da praça).
 * Só funções auxiliares, sem `iniciar…()`.
 */

import { speciesByBiome, especiesDoOrquidario, borboletasDaEstufa } from '../dados/especies.js';
import { desenhosDePlantas, desenhosDeBorboletas } from '../dados/plantas-pixel.js';
import { desenhosDoCaderno } from '../dados/caderno-pixel.js';
import { desenhosDoLago } from '../dados/lago.js';
import { desenhosDasRaposas } from '../dados/raposas.js';
import { desenhosDaPraca } from '../dados/praca.js';
import { frutasPixel, miniaturasDaHorta } from '../dados/pomar-e-horta.js';
import { miniaturasDasErvas } from '../dados/canteiro-de-ervas.js';
import { desenharPlanta } from './desenho-pixel.js';
import { desenharHortalica } from './desenho-pomar-horta.js';

/**
 * A miniatura conforme o tipo: fruta do Pomar (#306), fileira da Horta ou do Canteiro, ou 16 × 16.
 * Devolve null quando a espécie não tem desenho.
 */
export function miniatura(tipo, cientifico) {
  // Fileiras: sem forma própria, usam a forma padrão do desenho.
  if (tipo === 'frutifera')
    return frutasPixel[cientifico] ? desenharPlanta(frutasPixel[cientifico]) : null;
  if (tipo === 'hortalica') return desenharHortalica(miniaturasDaHorta[cientifico]);
  if (tipo === 'erva') return desenharHortalica(miniaturasDasErvas[cientifico]);
  const desenho =
    desenhosDePlantas[cientifico] ||
    desenhosDeBorboletas[cientifico] ||
    desenhosDoCaderno[cientifico] ||
    desenhosDoLago[cientifico] ||
    desenhosDasRaposas[cientifico] ||
    desenhosDaPraca[cientifico];
  return desenho ? desenharPlanta(desenho) : null;
}

// Tipo de cada espécie (pelo nome científico), para quem só sabe o nome científico.
let registros;
function registroDe(cientifico) {
  if (!registros) {
    registros = new Map();
    const todos = [
      ...Object.values(speciesByBiome).flat(),
      ...especiesDoOrquidario,
      ...Object.values(borboletasDaEstufa).flat(),
    ];
    for (const r of todos) if (!registros.has(r[2])) registros.set(r[2], r);
  }
  return registros.get(cientifico);
}

/** A miniatura de uma espécie só pelo nome científico (a ficha usa esta). */
export function miniaturaDaEspecie(cientifico) {
  const registro = registroDe(cientifico);
  return miniatura(registro?.[0] || '', cientifico);
}
