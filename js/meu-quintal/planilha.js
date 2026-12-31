/**
 * Meu Quintal: ligar à planilha do Google da própria pessoa
 * ---------------------------------------------------------
 * A parte da página Ajustes: copiar o código, colar o endereço, desligar e plantar
 * as colunas soltas de uma planilha própria. Os pedidos e a sincronia ficam no conversa.js.
 */
import { quintal, mudar } from './dados.js';
import { criar, botao, redesenhar, avisar } from './pagina.js';
import { enderecoValido } from './sincronia.js';
import { canteiroDaPlanilha } from './trazer.js';
import { ligacao, ocupado, sincronizar, ligarPlanilha, desligarPlanilha } from './conversa.js';

const CODIGO = new URL('../../assets/modelos/meu-quintal-planilha.gs', import.meta.url);

const el = (id) => document.getElementById(id);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function dizer(frase, problema = false) {
  el('estado-da-planilha').textContent = frase;
  el('estado-da-planilha').classList.toggle('quintal-alerta', problema);
}

/** Os nomes que só existem na planilha, tirando os que a pessoa acabou de plantar. */
function soNaPlanilha() {
  const noSite = new Set(quintal.canteiros.map((c) => c.nome.toLowerCase()));
  return (ligacao?.soNaPlanilha || []).filter(({ nome }) => !noSite.has(nome.toLowerCase()));
}

/** Planta no site as colunas soltas de uma planilha própria, se a pessoa quiser. */
function trazerDaPlanilha() {
  const nomes = soNaPlanilha();
  mudar((q) => nomes.forEach((nome) => canteiroDaPlanilha(q, nome)));
  avisar(`${plural(nomes.length, 'canteiro veio', 'canteiros vieram')} da planilha.`);
  sincronizar();
}

function mostrar() {
  el('planilha-ligada').hidden = !ligacao;
  el('form-planilha').hidden = !!ligacao;
  el('sincronizar-agora').disabled = ocupado;
  if (ocupado) dizer('Conversando com a planilha…');
  else dizer(ligacao?.frase || '', ligacao?.problema);
  const nomes = soNaPlanilha()
    .map((n) => n.nome)
    .join(', ');
  redesenhar(
    el('so-na-planilha'),
    nomes &&
      criar(
        'p',
        {},
        `Só na planilha: ${nomes}. `,
        botao('Plantar no quintal', trazerDaPlanilha, { foco: 'trazer', classe: 'discreto' })
      )
  );
}

/** Mostra o código da planilha e tenta copiar. Se o navegador não deixar, ele fica selecionado. */
async function copiarCodigo() {
  const campo = el('codigo-da-planilha');
  try {
    if (!campo.value) {
      const resposta = await fetch(CODIGO);
      if (!resposta.ok) throw new Error('sem arquivo');
      campo.value = await resposta.text();
    }
  } catch {
    return avisar('Não consegui abrir o código agora. Tente de novo daqui a pouco.');
  }
  campo.closest('label').hidden = false;
  try {
    await navigator.clipboard.writeText(campo.value);
    avisar('Código copiado. Agora é colar no Apps Script.');
  } catch {
    campo.focus();
    campo.select();
    avisar('O código está selecionado: copie com Ctrl+C.');
  }
}

function ligar(form) {
  const digitado = form.elements.endereco.value;
  const url = enderecoValido(digitado);
  if (!url) {
    const teste = /\/dev\s*$/.test(digitado);
    return dizer(
      teste
        ? 'Esse é o endereço de teste, que termina em /dev. Use o da implantação, que termina em /exec.'
        : 'Esse não parece o endereço do App da Web. Ele começa com https://script.google.com/macros/s/ e termina em /exec.',
      true
    );
  }
  form.reset();
  ligarPlanilha(url);
  el('desligar-planilha').focus();
}

export function iniciarPlanilha() {
  el('copiar-codigo').addEventListener('click', copiarCodigo);
  el('form-planilha').addEventListener('submit', (e) => {
    e.preventDefault();
    ligar(e.target);
  });
  el('sincronizar-agora').addEventListener('click', sincronizar);
  el('desligar-planilha').addEventListener('click', () => {
    desligarPlanilha();
    dizer('Planilha desligada deste aparelho. As marcas continuam nos dois lugares.');
    el('form-planilha').elements.endereco.focus();
  });
  document.addEventListener('planilha-mudou', mostrar);
  mostrar();
}
