/**
 * Itens do sítio
 * --------------
 * Tudo o que dá para ter ou não ter, um a um. O formulário "Comece aqui" mostra esta lista, e o
 * que a pessoa desmarca vai para `foraDoSitio`, no js/dados/meu-sitio.js.
 *
 * Cada item é [id, nome, itens de dentro]. O id é o da seção (o que vem depois do # no
 * endereço). Quando um lugar sai, os de dentro saem junto. Os de `Enfeites do mapa` não são
 * lugares: quem os esconde é o css/componentes/fora-do-sitio.css.
 */
export const itensDoSitio = {
  Casa: [
    [
      'casinha',
      'Casinha',
      [
        ['sobre', 'Quem sou eu'],
        ['escritorio', 'Escritório'],
        ['tarefas-do-sitio', 'Tarefas'],
        ['calendario', 'Calendário'],
      ],
    ],
    [
      'biblioteca',
      'Biblioteca',
      [
        ['notas-que-se-ligam', 'Notas que se ligam'],
        ['caderno-de-achados', 'Caderno de achados'],
      ],
    ],
    [
      'fale-comigo',
      'Fale comigo (caixa de correio)',
      [['correio', 'Correio do sítio (newsletter)']],
    ],
  ],
  Canteiros: [
    [
      'estufa',
      'Estufa de Protótipos',
      [
        ['banco-de-sementes', 'Banco de Sementes'],
        ['orquidario', 'Orquidário'],
        ['borboletario', 'Borboletário'],
      ],
    ],
    ['oficina', 'Oficina'],
    ['horta-de-bits', 'Horta de Bits'],
    ['canteiro-de-ervas', 'Canteiro de Ervas'],
  ],
  Colheitas: [
    ['pomar-de-pixels', 'Pomar de Pixels'],
    ['jardim-seco', 'Jardim Seco'],
    [
      'lojinha',
      'Lojinha',
      [
        ['apoie', 'Apoie o sítio'],
        ['vizinhanca', 'Vizinhança'],
      ],
    ],
  ],
  'Ao ar livre': [
    ['quintal', 'Quintal (a brincadeira e o personagem)'],
    ['praca', 'Praça central'],
    ['lagoa-jacana', 'Lagoa'],
    ['poleiro', 'Poleiro'],
    ['apiario', 'Apiário'],
    ['rede-de-descanso', 'Rede de Descanso'],
    ['cabana-mistica', 'Cabana Mística'],
  ],
  Cafezinho: [
    ['cafe-virtual', 'Café Virtual'],
    ['varanda', 'Varanda'],
    ['cesta-da-estacao', 'Cesta da Estação'],
    ['galinheiro', 'Galinheiro'],
  ],
  'Enfeites do mapa': [
    ['flores-e-arbustos', 'Flores e arbustos na grama'],
    ['floriferas', 'Árvores floridas perto do Quintal'],
    ['pistas-dos-bichos', 'Pistas dos bichos escondidos'],
    ['raposa-da-noite', 'Raposa que aparece à noite'],
  ],
};

/** O id de cada item de dentro → o do lugar que o contém. */
export const parteDe = Object.fromEntries(
  Object.values(itensDoSitio)
    .flat()
    .flatMap(([lugar, , dentro = []]) => dentro.map(([id]) => [id, lugar]))
);
