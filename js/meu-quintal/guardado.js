/**
 * Meu Quintal: onde fica guardado
 * -------------------------------
 * A cópia de segurança (baixar e restaurar), a planilha com o histórico e o botão de apagar
 * tudo. Os arquivos são feitos no navegador: nada é enviado.
 */
import { quintal, guardou, conferir, trocarTudo, vazio } from './dados.js';
import { diaDe } from './contas.js';
import { nomeDaPlanta } from './plantas.js';
import { criar, avisar, botaoDeApagar } from './pagina.js';

const el = (id) => document.getElementById(id);

function baixar(nome, conteudo, tipo) {
  const endereco = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  criar('a', { href: endereco, download: nome }).click();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
}

/**
 * Uma célula de CSV. Aspas duplicadas e, se o texto começa com um sinal de fórmula, um
 * apóstrofo na frente, para a planilha não tentar calcular.
 */
export function celula(valor) {
  const texto = String(valor);
  const seguro = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replaceAll('"', '""')}"`;
}

/** O histórico em linhas: dia, o que foi, nome, minutos. Ponto e vírgula, como no Brasil. */
export function comoPlanilha(dados) {
  const nome = (tipo, id) => {
    const lista = { meta: 'metas', pomar: 'pomar', cacto: 'cactos', canteiro: 'canteiros' }[tipo];
    const item = lista && dados[lista].find((x) => x.id === id);
    return item ? item.nome || nomeDaPlanta(item.planta) : '';
  };
  const linhas = [
    ...dados.canteiros.flatMap((c) => [
      ...c.regas.map((d) => [d, 'rega', c.nome, '']),
      ...c.pousios.map((d) => [d, 'pousio', c.nome, '']),
    ]),
    ...dados.sessoes.map((s) => [s.dia, 'sessão', nome(s.tipo, s.alvo), s.minutos]),
  ].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return [['dia', 'o que foi', 'nome', 'minutos'], ...linhas]
    .map((linha) => linha.map(celula).join(';'))
    .join('\r\n');
}

async function restaurar(arquivo) {
  let novo = null;
  try {
    novo = conferir(JSON.parse(await arquivo.text()));
  } catch {
    novo = null; // não é um JSON
  }
  if (!novo) return avisar('Esse arquivo não é uma cópia do Meu Quintal. Nada mudou.');
  trocarTudo(novo);
  avisar('Cópia restaurada. O quintal voltou como estava.');
}

export function iniciarGuardado() {
  el('baixar-copia').addEventListener('click', () => {
    baixar(`meu-quintal-${diaDe()}.json`, JSON.stringify(quintal, null, 1), 'application/json');
    avisar('Cópia de segurança baixada. Guarde o arquivo num lugar seguro.');
  });
  el('baixar-planilha').addEventListener('click', () => {
    // O "\ufeff" no começo faz o Excel ler os acentos direito.
    baixar(`meu-quintal-${diaDe()}.csv`, '\ufeff' + comoPlanilha(quintal), 'text/csv');
    avisar('Planilha baixada.');
  });
  el('restaurar-copia').addEventListener('change', (e) => {
    const [arquivo] = e.target.files;
    if (arquivo) restaurar(arquivo);
    e.target.value = '';
  });
  el('apagar-tudo').append(
    botaoDeApagar(
      'Apagar tudo',
      () => {
        trocarTudo(vazio());
        avisar('Tudo apagado. O quintal começou de novo.');
      },
      { pergunta: 'Apagar tudo mesmo? Não dá para desfazer' }
    )
  );
  const mostrar = () => {
    el('nao-guardou').hidden = guardou;
  };
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
