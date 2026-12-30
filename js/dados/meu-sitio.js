/**
 * MEU SÍTIO: comece por este arquivo
 * ----------------------------------
 * Tudo o que é só seu fica aqui: nome do sítio, seu nome, e-mail, personagem, datas e bichos.
 * O jeito mais fácil de preencher é o formulário da página "Comece aqui": ele cria este
 * arquivo pronto. Se preferir, troque o que está entre aspas, salve e recarregue a página.
 * O js/meu-sitio.js leva estas escolhas para todos os lugares do site.
 */
export const meuSitio = {
  // O nome que aparece no alto da página, na aba do navegador e no rodapé.
  nome: 'Meu Sítio',

  // Como você quer ser chamado ou chamada.
  quemCuida: 'Seu nome',

  // O e-mail do Fale comigo. Ele fica público: prefira um endereço só do site.
  email: 'voce@exemplo.com',

  // Quem cuida do sítio com você. Escolha um destes:
  // 'gato-do-mato', 'cachorro-do-mato', 'tamandua-bandeira', 'jacare-de-papo-amarelo',
  // 'sapo-cururu', 'cagado-de-barbicha' ou 'jacana'.
  personagem: 'gato-do-mato',

  // O nome do seu personagem. Deixe '' para ele aparecer só com o nome da espécie.
  nomeDoPersonagem: '',

  // Onde ele mora: 'agua', 'terra' ou 'toca'. Deixe '' para a que mais combina com ele.
  morada: '',
  // Um texto seu sobre a morada. Deixe '' para usar o que já vem.
  textoDaMorada: '',
  // A morada que você pintou no quadriculado do "Comece aqui" (substitui a de cima).
  moradaPintada: [],

  // Os bichos que você batizou: { 'Lobo-guará': 'Pipoca' }. Sem nome, aparece só a espécie.
  // A lista de todos está em js/dados/nomes-dos-bichos.js.
  nomesDosBichos: {},

  // O que você não quer no sítio, pelo id: ['lojinha', 'cafe-virtual']. Some do mapa, do menu e
  // do guia, sem apagar nada. A lista de ids está em js/dados/itens-do-sitio.js.
  foraDoSitio: [],

  // Mostra a página "Comece aqui", com o passo a passo e a escolha do personagem.
  // Quando o seu sítio estiver pronto para receber visitas, troque para false.
  mostrarComeceAqui: true,

  // Datas que aparecem no calendário: [ano-mês-dia, tipo, texto].
  datas: [
    ['2027-03-20', 'Exemplo', 'Começo do outono · troque por uma data sua'],
    ['2027-06-21', 'Exemplo', 'Começo do inverno · troque por uma data sua'],
    ['2027-09-22', 'Exemplo', 'Começo da primavera · troque por uma data sua'],
    ['2027-12-21', 'Exemplo', 'Começo do verão · troque por uma data sua'],
  ],
};
