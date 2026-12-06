/**
 * Apiário
 * -------
 * As abelhas nativas sem ferrão de cada bioma: a lista de fichas do Apiário e os
 * botões de bioma de lá (que trocam o bioma do site inteiro). `abelhasDoBioma` também
 * é usado pela lista de moradores do Guia (js/especies/especies.js).
 */

import { abrirFicha, biomaAtual } from './ficha.js';

const titulos = {
  caatinga: 'Abelhas da Caatinga',
  cerrado: 'Abelhas do Cerrado',
  mata: 'Abelhas da Mata Atlântica',
};
export const abelhasDoBioma = {
  caatinga: [
    [
      'Jandaíra',
      'Melipona subnitida',
      'Pesquisadores encontraram ninhos da jandaíra em troncos de umburana-de-cambão e catingueira. O oco da árvore serve de abrigo à colônia.',
      'UFERSA · Ninhos de abelhas no Semiárido',
      'https://ppgca.ufersa.edu.br/wp-content/uploads/sites/50/2019/04/Tese-Francim%C3%A1ria-Rodrigues.pdf#page=18',
    ],
    [
      'Mandaçaia-da-caatinga',
      'Melipona mandacaia',
      'A Embrapa registrou esta abelha visitando flores de aroeira. O nome mandaçaia também é usado para outra espécie, a Melipona quadrifasciata.',
      'Embrapa Semiárido · Visitantes florais',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/865240/1/Kiill.pdf#page=7',
    ],
    [
      'Moça-branca',
      'Frieseomelitta doederleini',
      'Também chamada abelha-branca, foi fotografada por pesquisadores da Embrapa em uma flor masculina de baraúna na Caatinga.',
      'Embrapa Semiárido · Visitantes florais',
      'https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/865240/1/Kiill.pdf#page=7',
    ],
  ],
  cerrado: [
    [
      'Uruçu-amarela-do-cerrado',
      'Melipona rufiventris',
      'Compartilha o nome uruçu-amarela com a bugia da Mata Atlântica. Estudos que compararam populações dos dois biomas encontraram diferenças genéticas.',
      'Genetics and Molecular Biology · Estudo comparativo',
      'https://www.scielo.br/j/gmb/a/NwxGZyXj8KRBcrYYsrQwZCh/?lang=en',
    ],
    [
      'Uruçu-do-chão',
      'Melipona quinquefasciata',
      'Seu ninho fica em cavidades subterrâneas. Um estudo registrou a espécie em áreas de cerrado e cerradão na Chapada do Araripe.',
      'Brazilian Journal of Biology · Ocorrência e ninhos',
      'https://www.scielo.br/j/bjb/a/KrKRfQrsTVmMjpdVnyKrmkq/?lang=en',
    ],
    [
      'Marmelada-amarela',
      'Frieseomelitta varia',
      'As células onde as larvas se desenvolvem ficam reunidas em cachos, como um pequeno cacho de uvas. A espécie foi registrada em um levantamento de ninhos no Cerrado mineiro.',
      'USP · Arquitetura do ninho',
      'https://sites.usp.br/jardimdabotanicausprp/marmelada-ou-mocinha-branca-frieseomelitta-varia/',
      [
        'Ocorrência no Cerrado · Levantamento de ninhos em Buritis',
        'https://educapes.capes.gov.br/bitstream/capes/739624/1/survey-and-distribution-of-native-stingless-be.pdf#page=2',
      ],
    ],
  ],
  mata: [
    [
      'Bugia',
      'Melipona mondury',
      'Também chamada uruçu-amarela, é registrada em fragmentos de Mata Atlântica. Em colônias estudadas na Bahia, o mel e o pólen ocupavam potes separados.',
      'Biota Neotropica · Estudo dos ninhos',
      'https://www.scielo.br/j/bn/a/RcyBTHCKpmJXW6q6yFvzj7x/?lang=en',
    ],
    [
      'Guaraipo',
      'Melipona bicolor',
      'Uma colônia pode ter mais de uma rainha ativa ao mesmo tempo. Pesquisadores acompanharam colônias com uma e com várias rainhas.',
      'Genetics and Molecular Biology · Estudo das colônias',
      'https://www.scielo.br/scielo.php?lng=en&pid=S1415-47572011000200028&script=sci_arttext&tlng=en',
      [
        'Ocorrência na Mata Atlântica · Instituto de Biociências da USP',
        'https://www.beesp.ib.usp.br/melipona_bicolor_bicolor.htm',
      ],
    ],
    [
      'Mandaçaia',
      'Melipona quadrifasciata',
      'A entrada do ninho pode ter raios de barro que convergem para uma abertura estreita, por onde passa uma abelha por vez.',
      'USP · Ficha da mandaçaia',
      'https://beesp.ib.usp.br/melipona_quadrifasciata_anthidioides.htm',
      [
        'Registros na Mata Atlântica de Santa Catarina · Epagri',
        'https://ciram.epagri.sc.gov.br/ciram_arquivos/apicultura/acervo/abelhas_sem_ferrao/folder-meliponicultura.pdf#page=2',
      ],
    ],
  ],
};

/** Mostra as abelhas do bioma no Apiário e marca o botão do bioma escolhido. */
function mostrarApiario() {
  const bioma = biomaAtual();
  const lista = document.getElementById('apiario-fichas');
  const titulo = document.getElementById('apiario-bioma-atual');
  if (!lista || !titulo) return;
  titulo.textContent = titulos[bioma];
  for (const botao of document.querySelectorAll('[data-apiario-bioma]'))
    botao.setAttribute('aria-pressed', String(botao.dataset.apiarioBioma === bioma));
  const fichas = abelhasDoBioma[bioma].map(([name, scientific, fact, source, url, extra]) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'apiario-ficha';
    button.setAttribute('aria-haspopup', 'dialog');
    const nome = document.createElement('strong'),
      latim = document.createElement('i');
    nome.textContent = name;
    latim.textContent = scientific;
    button.append(nome, latim);
    button.addEventListener('click', () =>
      abrirFicha({
        name,
        scientific,
        fact,
        source,
        url,
        button,
        category: 'Abelha nativa sem ferrão',
        extra,
      })
    );
    item.append(button);
    return item;
  });
  lista.replaceChildren(...fichas);
}

/** Liga os botões de bioma do Apiário ao seletor de bioma do site e mostra as abelhas. */
export function iniciarApiario() {
  const seletor = document.getElementById('bioma-sitio');
  for (const botao of document.querySelectorAll('[data-apiario-bioma]')) {
    botao.addEventListener('click', () => {
      seletor.value = botao.dataset.apiarioBioma;
      seletor.dispatchEvent(new Event('change'));
    });
  }
  mostrarApiario();
  document.addEventListener('sitio-ambiente', mostrarApiario);
}
