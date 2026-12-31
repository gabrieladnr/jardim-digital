/**
 * Meu Quintal: ligar à planilha do Google da própria pessoa
 * ---------------------------------------------------------
 * A parte da página Ajustes: copiar o código, colar o endereço, desligar e trazer o que só
 * existe na planilha. Os pedidos e a sincronia ficam no conversa.js.
 */
import { quintal, mudar, novoId } from './dados.js';
import { diaDe } from './contas.js';
import { plantasPara } from './plantas.js';
import { criar, botao, redesenhar, avisar } from './pagina.js';
import { enderecoValido, tipoPeloNome } from './sincronia.js';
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

/** Planta no site os nomes que só existem na planilha, cada um com uma planta do bioma. */
function trazerDaPlanilha() {
  const nomes = soNaPlanilha();
  mudar((q) =>
    nomes.forEach(({ nome, tipo: nomeDoTipo, vezes }) => {
      // A planilha não diz quanto tempo leva: projeto longo é planta grande, e o resto, média.
      const tipo = tipoPeloNome(nomeDoTipo);
      const porte = tipo === 'estudo' ? 'grande' : 'media';
      const plantas = plantasPara(porte).flatMap((g) => g.plantas);
      q.canteiros.push({
        id: novoId(),
        nome,
        tipo,
        porte,
        planta: plantas[q.canteiros.length % plantas.length].cientifico,
        vezes: vezes >= 1 && vezes <= 7 ? vezes : 3,
        falha: 'segue',
        pousioMax: 2,
        criado: diaDe(),
        ate: '',
        arquivado: false,
        regas: [],
        pousios: [],
      });
    })
  );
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
