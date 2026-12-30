/**
 * Nomes dos bichos
 * ----------------
 * Aqui você batiza os bichos do sítio. Escreva o nome entre as aspas:
 *
 *     'Lobo-guará': 'Pipoca',
 *
 * Com nome, ele aparece no site como "Pipoca, o lobo-guará". Com '' (aspas vazias), aparece
 * só a espécie. Dá para batizar um, vários ou nenhum. O nome do personagem que cuida do
 * sítio fica em js/dados/meu-sitio.js.
 */
export const nomesDosBichos = {
  // Casinha
  'Gato-do-mato-pequeno': '',

  // Quintal
  'Arara-azul-de-lear': '',
  'Tatu-bola': '',
  'Lobo-guará': '',
  'Tamanduá-bandeira': '',
  'Mico-leão-dourado': '',
  'Preguiça-de-coleira': '',

  // Poleiro, de dia
  Carcará: '',
  Harpia: '',
  'Gavião-caboclo': '',
  // Poleiro, à noite
  Caburé: '',
  'Coruja-buraqueira': '',
  'Murucututu-de-barriga-amarela': '',

  // Lagoa, nos três biomas
  Jaçanã: '',
  Irerê: '',
  'Jacaré-de-papo-amarelo': '',
  // Lagoa, na Caatinga
  Curimatã: '',
  'Cágado-do-nordeste': '',
  'Rã-pimenta': '',
  // Lagoa, no Cerrado
  Traíra: '',
  'Cágado-de-barbicha': '',
  'Sapo-cururu': '',
  // Lagoa, na Mata Atlântica
  Lambari: '',
  'Cágado-pescoço-de-cobra': '',
  'Sapo-ferreiro': '',

  // Praça, na Caatinga
  'Galo-de-campina': '',
  'Rolinha-picuí': '',
  Corrupião: '',
  // Praça, no Cerrado
  'Canário-da-terra': '',
  'Tico-tico': '',
  'Bem-te-vi': '',
  // Praça, na Mata Atlântica
  'Saíra-sete-cores': '',
  'Tiê-sangue': '',
  'Sanhaço-cinzento': '',

  // Visita da noite: a raposa de cada bioma
  'Cachorro-do-mato': '',
  'Raposinha-do-campo': '',
  'Graxaim-do-campo': '',

  // Galinheiro
  'Galinha-d’angola 1': '',
  'Galinha-d’angola 2': '',
  'Galinha-d’angola 3': '',
  'Galinha branca 1': '',
  'Galinha branca 2': '',
  'Galinha pintada de marrom': '',
  Galo: '',
};

/** O nome que você deu a um bicho, ou '' se ele ainda não tem. */
export const nomeProprio = (especie) => (nomesDosBichos[especie] || '').trim();
