/**
 * Meu Quintal: ajudantes das telas
 * --------------------------------
 * Criar elementos, botões e barras, mostrar as listas de plantas e avisar o leitor de tela.
 * Só funções auxiliares: quem usa são os outros arquivos desta pasta.
 */
import { plantasPara, nomesDosBiomas, biomaDaTela, desenhoInteiro } from './plantas.js';

/** Cria um elemento com propriedades e filhos (textos ou elementos; o que for vazio não entra). */
export function criar(tag, props = {}, ...filhos) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...filhos.filter((f) => f || f === 0));
  return el;
}

/** Um botão. `foco` é um nome fixo: depois que a tela se redesenha, o foco volta para ele. */
export function botao(texto, aoClicar, { foco, rotulo, classe = '' } = {}) {
  const el = criar('button', { type: 'button', className: classe, textContent: texto });
  if (foco) el.dataset.foco = foco;
  if (rotulo) el.setAttribute('aria-label', rotulo);
  el.addEventListener('click', aoClicar);
  return el;
}

/** Uma barra de progresso com o nome para o leitor de tela. */
export function barra(valor, total, rotulo) {
  const el = criar('progress', { max: Math.max(total, 1), value: Math.min(valor, total) });
  el.setAttribute('aria-label', rotulo);
  return el;
}

/** Troca o conteúdo de um lugar sem perder o foco de quem usa o teclado. */
export function redesenhar(lugar, ...filhos) {
  const foco = lugar.contains(document.activeElement) && document.activeElement.dataset.foco;
  lugar.replaceChildren(...filhos.filter(Boolean));
  if (foco) lugar.querySelector(`[data-foco="${CSS.escape(foco)}"]`)?.focus();
}

/** Diz uma frase na faixa de avisos, lida também pelo leitor de tela. */
export function avisar(frase) {
  document.getElementById('quintal-aviso').textContent = frase;
}

/**
 * Apagar em dois passos: o primeiro toque muda o texto do botão para "Apagar mesmo?" e o
 * segundo apaga. Sair do botão desiste.
 */
export function botaoDeApagar(texto, apagar, { rotulo, pergunta = 'Apagar mesmo?' } = {}) {
  const el = criar('button', { type: 'button', className: 'discreto', textContent: texto });
  if (rotulo) el.setAttribute('aria-label', rotulo);
  let pediu = false;
  const voltar = () => {
    pediu = false;
    el.textContent = texto;
    if (rotulo) el.setAttribute('aria-label', rotulo);
  };
  el.addEventListener('click', () => {
    if (pediu) return apagar();
    pediu = true;
    el.textContent = pergunta;
    if (rotulo) el.setAttribute('aria-label', `${pergunta} ${rotulo}`);
  });
  el.addEventListener('blur', voltar);
  return el;
}

/**
 * A lista de plantas para escolher, com a miniatura de cada uma, e o seletor de bioma. Os
 * campos se chamam "planta" e "bioma" no formulário. A lista já vem com `marcada` escolhida ou,
 * sem ela, com a primeira. Se `marcada` é de outro bioma, abre nele; se não é desta parte (um
 * canteiro antigo), nenhuma vem escolhida.
 */
export function escolherPlanta(lugar, parte, marcada = '') {
  const seletor = criar('select', { name: 'bioma' });
  for (const [id, nome] of Object.entries(nomesDosBiomas))
    seletor.append(criar('option', { value: id, textContent: nome }));
  const daLista = (bioma) =>
    plantasPara(parte, bioma).some((g) => g.plantas.some((p) => p.cientifico === marcada));
  const biomas = [biomaDaTela(), ...Object.keys(nomesDosBiomas)];
  seletor.value = biomas.find(daLista) || biomas[0];
  const grade = criar('div', { className: 'escolha-de-planta' });
  const encher = (trocouDeBioma) => {
    const grupos = plantasPara(parte, seletor.value);
    const todas = grupos.flatMap((g) => g.plantas.map((p) => p.cientifico));
    const sobra = marcada && !trocouDeBioma ? '' : todas[0];
    const escolhida = todas.includes(marcada) ? marcada : sobra;
    grade.replaceChildren(
      ...grupos.flatMap(({ titulo, plantas }) =>
        [
          grupos.length > 1 && criar('p', { className: 'grupo-de-plantas', textContent: titulo }),
          criar(
            'div',
            { className: 'plantas' },
            ...plantas.map(({ nome, cientifico }) =>
              criar(
                'label',
                { title: cientifico },
                criar('input', {
                  type: 'radio',
                  name: 'planta',
                  value: cientifico,
                  required: !!escolhida,
                  checked: cientifico === escolhida,
                }),
                desenhoInteiro(cientifico),
                criar('span', { textContent: nome })
              )
            )
          ),
        ].filter(Boolean)
      )
    );
  };
  seletor.addEventListener('change', encher);
  encher(false);
  lugar.replaceChildren(criar('label', { className: 'campo-curto' }, 'Bioma ', seletor), grade);
}
