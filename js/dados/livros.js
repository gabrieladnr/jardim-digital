/**
 * Livros da estante da Biblioteca
 * -------------------------------
 * Cada livro é um botão na estante da cena (até 15: três prateleiras de cinco). Troque
 * pelos seus: `titulo`, `cor` da lombada, `sobre` (um resumo) e `textos`, a lista do que há
 * dentro. Um texto com `link` vira um link; sem `link`, aparece só o nome.
 */
export const livros = [
  {
    titulo: 'Livro de exemplo: primeiras notas',
    cor: '#c0453a',
    sobre: 'Um lugar para juntar textos sobre o mesmo assunto.',
    textos: [
      { nome: 'Como escolhi o nome do meu sítio' },
      { nome: 'O que quero aprender este ano' },
      {
        nome: 'Conhecer o Sítio Tapiti, de onde veio este modelo',
        link: 'https://sitio-tapiti.pages.dev',
      },
    ],
  },
  {
    titulo: 'Livro de exemplo: leituras',
    cor: '#4f8fa8',
    sobre: 'Livros, artigos e páginas que valem a pena.',
    textos: [{ nome: 'Um livro que me marcou' }, { nome: 'Três artigos para ler com calma' }],
  },
  {
    titulo: 'Livro de exemplo: receitas',
    cor: '#7a9a4e',
    sobre: 'O caderno de receitas da casa.',
    textos: [{ nome: 'Bolo de fubá' }, { nome: 'Chá de hortelã' }],
  },
];
