/**
 * Comece aqui
 * -----------
 * A página para quem acabou de copiar o modelo. O formulário (#form-meu-sitio) recolhe o nome,
 * o e-mail, o personagem, as datas e os nomes dos bichos, mostra tudo no sítio na hora e, no
 * fim, cria o arquivo js/dados/meu-sitio.js pronto para baixar. Nada é enviado: o rascunho
 * fica neste navegador e o arquivo é feito aqui mesmo.
 * A página some do site (com os links dela) quando `mostrarComeceAqui` é false.
 */
import { meuSitio, guardarRascunho, apagarRascunho } from '../escolhas.js';
import { bichosPorLugar } from '../dados/nomes-dos-bichos.js';
import { personagens } from '../dados/personagens.js';
import { itensDoSitio } from '../dados/itens-do-sitio.js';
import { aplicarForaDoSitio } from '../fora-do-sitio.js';
import { atualizar } from '../meu-sitio.js';

const maiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
/** Cria um elemento com propriedades (Object.assign num createElement). */
const criar = (tag, props = {}) => Object.assign(document.createElement(tag), props);

/** O texto entre aspas simples, com o que quebraria o arquivo protegido. */
const aspas = (texto) =>
  "'" + String(texto).replace(/[\\']/g, '\\$&').replace(/\s+/g, ' ').trim() + "'";

/** O conteúdo do arquivo js/dados/meu-sitio.js, com as escolhas de agora. */
export function arquivoDoSitio(s = meuSitio) {
  const datas = s.datas.map((data) => `    [${data.map(aspas).join(', ')}],`);
  const bichos = Object.entries(s.nomesDosBichos)
    .filter(([, nome]) => nome.trim())
    .map(([especie, nome]) => `    ${aspas(especie)}: ${aspas(nome)},`);
  return `/**
 * MEU SÍTIO
 * ---------
 * Tudo o que é só seu fica aqui. Feito pelo formulário da página "Comece aqui".
 * Para mudar depois, troque o que está entre aspas, salve e recarregue a página.
 */
export const meuSitio = {
  // O nome que aparece no alto da página, na aba do navegador e no rodapé.
  nome: ${aspas(s.nome)},

  // Como você quer ser chamado ou chamada.
  quemCuida: ${aspas(s.quemCuida)},

  // O e-mail do Fale comigo. Ele fica público.
  email: ${aspas(s.email)},

  // Quem cuida do sítio com você (a lista está em js/dados/personagens.js) e o nome dele.
  personagem: ${aspas(s.personagem)},
  nomeDoPersonagem: ${aspas(s.nomeDoPersonagem)},

  // Os bichos que você batizou (a lista está em js/dados/nomes-dos-bichos.js).
  nomesDosBichos: {${bichos.length ? `\n${bichos.join('\n')}\n  ` : ''}},

  // O que ficou fora do sítio (a lista está em js/dados/itens-do-sitio.js).
  foraDoSitio: [${s.foraDoSitio.map(aspas).join(', ')}],

  // Quando o seu sítio estiver pronto para receber visitas, troque para false:
  // a página "Comece aqui" some.
  mostrarComeceAqui: true,

  // Datas que aparecem no calendário: [ano-mês-dia, tipo, texto].
  datas: [${datas.length ? `\n${datas.join('\n')}\n  ` : ''}],
};
`;
}

/** Os sete personagens, cada um com o desenho e um botão de opção. */
function mostrarPersonagens(lugar) {
  lugar.append(
    ...personagens.map((p) => {
      const rotulo = criar('label');
      rotulo.append(
        criar('input', {
          type: 'radio',
          name: 'personagem',
          value: p.id,
          checked: p.id === meuSitio.personagem,
        }),
        criar('img', {
          src: `assets/personagens/${p.id}.svg`,
          alt: '',
          width: 96,
          height: 112,
          loading: 'lazy',
        }),
        criar('b', { textContent: maiuscula(p.especie) }),
        criar('small', { textContent: p.objeto })
      );
      return rotulo;
    })
  );
}

/** Uma linha do formulário: o rótulo e o campo de texto dentro dele. */
function campo(rotulo, props) {
  const linha = criar('label', { className: 'campo', textContent: rotulo });
  linha.append(criar('input', { type: 'text', autocomplete: 'off', ...props }));
  return linha;
}

/** Quatro linhas de data: o dia e o que acontece nele. */
function mostrarDatas(lugar) {
  for (let i = 0; i < 4; i++) {
    const [dia = '', , texto = ''] = meuSitio.datas[i] || [];
    const linha = criar('div', { className: 'linha-de-data' });
    linha.append(
      campo(`Dia ${i + 1}`, { type: 'date', name: `dia-${i}`, value: dia }),
      campo('O que acontece', { name: `texto-${i}`, value: texto, maxLength: 120 })
    );
    lugar.append(linha);
  }
}

/** Um campo para o nome de cada bicho, em grupos por lugar. */
function mostrarBichos(lugar) {
  for (const [onde, bichos] of Object.entries(bichosPorLugar)) {
    const grupo = criar('fieldset', { className: 'grupo-de-bichos' });
    grupo.append(
      criar('legend', { textContent: onde }),
      ...bichos.map((especie) =>
        campo(especie, {
          name: `bicho:${especie}`,
          value: meuSitio.nomesDosBichos[especie] || '',
          maxLength: 40,
        })
      )
    );
    lugar.append(grupo);
  }
}

/** Uma caixinha de marcar para cada item do sítio, em grupos; os de dentro ficam recuados. */
function mostrarItens(lugar) {
  const caixa = ([id, nome], dentroDe = '') => {
    const rotulo = criar('label', { className: dentroDe ? 'item item-de-dentro' : 'item' });
    const marca = criar('input', {
      type: 'checkbox',
      name: 'item',
      value: id,
      checked: !meuSitio.foraDoSitio.includes(id),
    });
    if (dentroDe) marca.dataset.dentroDe = dentroDe;
    rotulo.append(marca, nome);
    return rotulo;
  };
  for (const [canto, itens] of Object.entries(itensDoSitio)) {
    const grupo = criar('fieldset', { className: 'grupo-de-itens' });
    grupo.append(
      criar('legend', { textContent: canto }),
      ...itens.flatMap((item) => [
        caixa(item),
        ...(item[2] || []).map((dentro) => caixa(dentro, item[0])),
      ])
    );
    lugar.append(grupo);
  }
}

/** Os itens de dentro só podem ser marcados quando o lugar que os contém está marcado. */
function ligarItensDeDentro(form) {
  for (const marca of form.querySelectorAll('[data-dentro-de]'))
    marca.disabled = !form.querySelector(`[name="item"][value="${marca.dataset.dentroDe}"]`)
      .checked;
}

/** O que está no formulário, com os mesmos campos do arquivo. */
function lerFormulario(form) {
  const dados = new FormData(form);
  const texto = (nome) => (dados.get(nome) || '').trim();
  const datas = [];
  for (let i = 0; i < 4; i++) {
    if (!texto(`dia-${i}`) || !texto(`texto-${i}`)) continue;
    const mesma = meuSitio.datas.find((d) => d[2] === texto(`texto-${i}`));
    datas.push([texto(`dia-${i}`), mesma ? mesma[1] : 'Data', texto(`texto-${i}`)]);
  }
  const nomesDosBichos = {};
  for (const [nome, valor] of dados)
    if (nome.startsWith('bicho:') && valor.trim()) nomesDosBichos[nome.slice(6)] = valor.trim();
  const foraDoSitio = [...form.querySelectorAll('[name="item"]:not(:checked)')].map((m) => m.value);
  return {
    nome: texto('nome') || 'Meu Sítio',
    quemCuida: texto('quemCuida') || 'Seu nome',
    email: texto('email') || 'voce@exemplo.com',
    personagem: texto('personagem') || personagens[0].id,
    nomeDoPersonagem: texto('nomeDoPersonagem'),
    datas,
    nomesDosBichos,
    foraDoSitio,
  };
}

/** Baixa um texto como arquivo, sem mandar nada para lugar nenhum. */
function baixar(nome, conteudo) {
  const endereco = URL.createObjectURL(new Blob([conteudo], { type: 'text/javascript' }));
  criar('a', { href: endereco, download: nome }).click();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
}

export function iniciarComeceAqui() {
  if (!meuSitio.mostrarComeceAqui) {
    for (const el of document.querySelectorAll('[data-comece-aqui]')) el.remove();
    return;
  }
  const form = document.getElementById('form-meu-sitio');
  if (!form) return;
  const aviso = document.getElementById('aviso-do-arquivo');
  mostrarPersonagens(document.getElementById('escolha-do-personagem'));
  mostrarDatas(document.getElementById('datas-do-sitio'));
  mostrarBichos(document.getElementById('nomes-dos-bichos'));
  mostrarItens(document.getElementById('itens-do-sitio'));
  ligarItensDeDentro(form);
  // Os textos de exemplo ficam como dica dentro do campo, para não precisar apagar.
  for (const [nome, exemplo] of [
    ['nome', 'Meu Sítio'],
    ['quemCuida', 'Seu nome'],
    ['email', 'voce@exemplo.com'],
    ['nomeDoPersonagem', ''],
  ])
    form.elements[nome].value = meuSitio[nome] === exemplo ? '' : meuSitio[nome];

  form.addEventListener('input', () => {
    ligarItensDeDentro(form);
    guardarRascunho(lerFormulario(form));
    atualizar();
    aplicarForaDoSitio();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    guardarRascunho(lerFormulario(form));
    baixar('meu-sitio.js', arquivoDoSitio());
    aviso.textContent =
      'Arquivo criado: meu-sitio.js. Ponha ele na pasta js/dados do seu sítio, no lugar do que já está lá.';
  });
  document.getElementById('ver-no-sitio').addEventListener('click', () => {
    location.hash = '#mapa';
    location.reload();
  });
  document.getElementById('apagar-rascunho').addEventListener('click', () => {
    apagarRascunho();
    location.reload();
  });
}
