/**
 * Exportar as espécies do site
 * ----------------------------
 * Imprime, em JSON, todas as espécies que o site mostra (o mapa, o Pomar, a Horta, o Canteiro,
 * o Orquidário, a Estufa, o Apiário, o Galinheiro, a paisagem, os cogumelos e o gato da Casinha
 * e a tapiti), já juntando a mesma espécie de biomas diferentes. Quem usa é o
 * scripts/espelhar_site.py, que escreve uma nota por espécie no espelho do site no Obsidian.
 * As aves do Poleiro ficam no index.html e são lidas pelo próprio espelhar_site.py.
 *
 * Uso: node scripts/exportar_especies.mjs > especies.json
 */
import {
  speciesByBiome,
  especiesDoOrquidario,
  orquidario,
  borboletasDaEstufa,
  galinhasDoGalinheiro,
  categorias,
  conservacao,
} from '../js/dados/especies.js';
import { paisagemClicavel } from '../js/dados/paisagem-clicavel.js';
import { notas } from '../js/dados/notas.js';
import { abelhasDoBioma } from '../js/especies/apiario.js';
import { TAPITI } from '../js/lugares/caderno-de-achados.js';

const BIOMAS = { caatinga: 'Caatinga', cerrado: 'Cerrado', mata: 'Mata Atlântica' };
const TODOS = Object.values(BIOMAS);
// Onde cada tipo aparece no Sítio, para a nota dizer em que lugar procurar a espécie.
const ONDE = {
  animal: 'Mapa (pistas dos bichos)',
  orquidea: 'Mapa e Orquidário',
  cacto: 'Mapa e Jardim Seco',
  suculenta: 'Mapa e Jardim Seco',
  florifera: 'Mapa',
  frutifera: 'Pomar de Pixels',
  semente: 'Banco de Sementes',
  hortalica: 'Horta de Bits',
  erva: 'Canteiro de Ervas',
  arbusto: 'Mapa',
  flor: 'Mapa',
  borboleta: 'Estufa',
};

const porNome = new Map();
/** Junta uma espécie à lista; se ela já estiver lá (outro bioma ou outro lugar), soma. */
function juntar({ nome, cientifico, tipo, bioma, curiosidade, fonte, link, onde }) {
  const atual = porNome.get(cientifico) || {
    nome,
    cientifico,
    tipos: [],
    biomas: [],
    onde: [],
    curiosidades: [],
    fontes: [],
    ameaca: conservacao[cientifico] ? categorias[conservacao[cientifico][0]] : '',
  };
  for (const [lista, valor] of [
    [atual.tipos, tipo],
    [atual.onde, onde],
    [atual.curiosidades, curiosidade],
  ])
    if (valor && !lista.includes(valor)) lista.push(valor);
  for (const b of [].concat(bioma)) if (b && !atual.biomas.includes(b)) atual.biomas.push(b);
  if (fonte && !atual.fontes.some((f) => f.link === link)) atual.fontes.push({ fonte, link });
  porNome.set(cientifico, atual);
}

for (const [chave, bioma] of Object.entries(BIOMAS)) {
  for (const [tipo, nome, cientifico, curiosidade, fonte, link] of speciesByBiome[chave])
    juntar({ nome, cientifico, tipo, bioma, curiosidade, fonte, link, onde: ONDE[tipo] });
  for (const [tipo, nome, cientifico, curiosidade, fonte, link] of borboletasDaEstufa[chave])
    juntar({ nome, cientifico, tipo, bioma, curiosidade, fonte, link, onde: 'Estufa' });
  for (const [nome, cientifico, curiosidade, fonte, link] of abelhasDoBioma[chave])
    juntar({ nome, cientifico, tipo: 'abelha', bioma, curiosidade, fonte, link, onde: 'Apiário' });
  for (const ponto of paisagemClicavel[chave])
    if (ponto.cientifico)
      juntar({
        nome: ponto.nome,
        cientifico: ponto.cientifico,
        tipo: 'paisagem',
        bioma,
        curiosidade: ponto.curiosidade,
        fonte: ponto.fonte,
        link: ponto.link,
        onde: 'Mapa (paisagem)',
      });
}
for (const [chave, cientifico] of orquidario) {
  const r = especiesDoOrquidario.find((x) => x[2] === cientifico);
  if (r)
    juntar({
      nome: r[1],
      cientifico,
      tipo: 'orquidea',
      bioma: BIOMAS[chave],
      curiosidade: r[3],
      fonte: r[4],
      link: r[5],
      onde: 'Orquidário',
    });
}
const [angola] = galinhasDoGalinheiro;
juntar({
  nome: 'Galinha-d’angola',
  cientifico: 'Numida meleagris',
  tipo: 'ave',
  bioma: TODOS,
  curiosidade: angola.fact,
  fonte: angola.source,
  link: angola.url,
  onde: 'Galinheiro',
});
const galinha = galinhasDoGalinheiro.find((g) => g.cientifico === 'Gallus gallus domesticus');
juntar({
  nome: 'Galinha',
  cientifico: galinha.cientifico,
  tipo: 'ave',
  bioma: TODOS,
  curiosidade: galinha.fact,
  fonte: galinha.source,
  link: galinha.url,
  onde: 'Galinheiro',
});
for (const [cientifico, nota] of Object.entries(notas))
  juntar({
    nome: nota.nome,
    cientifico,
    tipo: nota.grupo,
    bioma: nota.biomas,
    curiosidade: nota.curiosidades.join(' '),
    fonte: nota.fonte,
    link: nota.link,
    onde: nota.grupo === 'fungo' ? 'Toca da Matilde' : 'Casinha',
  });
juntar({
  nome: TAPITI.name,
  cientifico: TAPITI.scientific,
  tipo: 'animal',
  bioma: TODOS,
  curiosidade: TAPITI.fact,
  fonte: TAPITI.source,
  link: TAPITI.url,
  onde: 'Quintal da Matilde (a Matilde)',
});

process.stdout.write(JSON.stringify([...porNome.values()], null, 1));
