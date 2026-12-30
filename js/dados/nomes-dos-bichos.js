/**
 * Os bichos que podem ter nome
 * ----------------------------
 * A lista dos bichos que moram no sítio, por lugar. Os nomes que você der ficam em
 * `nomesDosBichos`, no js/dados/meu-sitio.js. Com nome, o bicho aparece como "Pipoca, o
 * lobo-guará"; sem nome, aparece só a espécie. Dá para batizar um, vários ou nenhum.
 */
import { meuSitio } from '../escolhas.js';

export const bichosPorLugar = {
  Casinha: ['Gato-do-mato-pequeno'],
  Quintal: [
    'Arara-azul-de-lear',
    'Tatu-bola',
    'Lobo-guará',
    'Tamanduá-bandeira',
    'Mico-leão-dourado',
    'Preguiça-de-coleira',
  ],
  Poleiro: [
    'Carcará',
    'Harpia',
    'Gavião-caboclo',
    'Caburé',
    'Coruja-buraqueira',
    'Murucututu-de-barriga-amarela',
  ],
  Lagoa: [
    'Jaçanã',
    'Irerê',
    'Jacaré-de-papo-amarelo',
    'Curimatã',
    'Cágado-do-nordeste',
    'Rã-pimenta',
    'Traíra',
    'Cágado-de-barbicha',
    'Sapo-cururu',
    'Lambari',
    'Cágado-pescoço-de-cobra',
    'Sapo-ferreiro',
  ],
  'Praça central': [
    'Galo-de-campina',
    'Rolinha-picuí',
    'Corrupião',
    'Canário-da-terra',
    'Tico-tico',
    'Bem-te-vi',
    'Saíra-sete-cores',
    'Tiê-sangue',
    'Sanhaço-cinzento',
  ],
  Galinheiro: [
    'Galinha-d’angola 1',
    'Galinha-d’angola 2',
    'Galinha-d’angola 3',
    'Galinha branca 1',
    'Galinha branca 2',
    'Galinha pintada de marrom',
    'Galo',
  ],
  'Visita da noite': ['Cachorro-do-mato', 'Raposinha-do-campo', 'Graxaim-do-campo'],
};

/** O nome que você deu a um bicho, ou '' se ele ainda não tem. */
export const nomeProprio = (especie) => (meuSitio.nomesDosBichos?.[especie] || '').trim();
