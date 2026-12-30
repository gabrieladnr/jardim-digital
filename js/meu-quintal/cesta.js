/**
 * Meu Quintal: a Cesta da Estação
 * -------------------------------
 * Tudo o que a pessoa cultivou numa estação: os dias, os números e cada canteiro. Dá para ver
 * as estações passadas e baixar a cesta como imagem, feita aqui mesmo, num canvas.
 */
import { personagemAtual } from '../meu-sitio.js';
import { meuSitio } from '../escolhas.js';
import { quintal } from './dados.js';
import {
  diaDe,
  diaCurto,
  diasEntre,
  semanaDe,
  estacaoDe,
  estacoesEntre,
  resumoDoPeriodo,
  emHoras,
} from './contas.js';
import { nomeDaPlanta } from './plantas.js';
import { miniaturaDaEspecie } from '../especies/miniatura.js';
import { criar, redesenhar, avisar } from './pagina.js';

const el = (id) => document.getElementById(id);
let escolhida = '';

/** As estações com alguma coisa guardada, e sempre a de agora. */
function estacoesComHistoria() {
  const dias = [
    ...quintal.canteiros.flatMap((c) => [...c.regas, ...c.pousios]),
    ...quintal.sessoes.map((s) => s.dia),
  ].sort();
  return estacoesEntre(dias[0] || diaDe(), diaDe()).reverse();
}

/** As plantas que entram na cesta, sem repetir: canteiros, pomar, cactos e orquídeas. */
function plantasDaCesta(resumo) {
  const regadas = new Set(
    quintal.sessoes.filter((s) => s.dia >= resumo.inicio && s.dia <= resumo.fim).map((s) => s.alvo)
  );
  return [
    ...new Set([
      ...resumo.canteiros.map((c) => c.canteiro.planta),
      ...[...quintal.pomar, ...quintal.cactos]
        .filter((x) => regadas.has(x.id))
        .map((x) => x.planta),
      ...resumo.metas.map((m) => m.orquidea).filter(Boolean),
    ]),
  ];
}

const numeros = (r) => [
  [r.regas, r.regas === 1 ? 'rega' : 'regas'],
  [emHoras(r.minutos), 'de cultivo'],
  [r.blocos, r.blocos === 1 ? 'bloco no pomar' : 'blocos no pomar'],
  [r.cactos, r.cactos === 1 ? 'rega de cacto' : 'regas de cacto'],
  [r.metas.length, r.metas.length === 1 ? 'orquídea' : 'orquídeas'],
  [r.pousios, r.pousios === 1 ? 'dia de pousio' : 'dias de pousio'],
];

/** Os dias da estação em colunas de semanas; mais regas no dia, mais escuro o quadradinho. */
function calendario(estacao, porDia) {
  const hoje = diaDe();
  const semanas = new Map();
  for (const dia of diasEntre(estacao.inicio, estacao.fim)) {
    const s = semanaDe(dia);
    if (!semanas.has(s)) semanas.set(s, []);
    const quantas = porDia[dia] || 0;
    const quadro = criar('i', { title: `${diaCurto(dia)}: ${quantas}` });
    quadro.dataset.regas = dia > hoje ? 'futuro' : Math.min(quantas, 3);
    semanas.get(s).push(quadro);
  }
  const grade = criar('div', { className: 'dias-da-estacao' });
  grade.setAttribute('role', 'img');
  const dias = Object.keys(porDia).length;
  grade.setAttribute('aria-label', `Dias com alguma rega nesta estação: ${dias}`);
  for (const quadros of semanas.values()) grade.append(criar('span', {}, ...quadros));
  return grade;
}

/** A cartinha: uma frase para cada tipo de estação, sem cobrança. */
function cartinha(r, terminou) {
  if (!r.regas && !r.sessoes)
    return 'A cesta ainda está vazia, e tudo bem. A terra também precisa de sossego.';
  const partes = [];
  if (r.blocos) partes.push('o pomar cresceu');
  if (r.metas.length) partes.push('teve orquídea florindo');
  if (r.regas) partes.push(`você cuidou dos canteiros em ${Object.keys(r.porDia).length} dias`);
  if (r.pousios) partes.push('soube a hora de descansar');
  const lista =
    partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}` : partes[0];
  const comeco = terminou ? 'Nesta estação' : 'Até agora';
  return `${comeco}, ${lista || 'você tirou um tempo para cultivar'}. Guardei tudo aqui na cesta.`;
}

function atual() {
  const estacao = estacoesComHistoria().find((e) => e.id === escolhida) || estacaoDe(diaDe());
  return { estacao, r: { ...resumoDoPeriodo(quintal, estacao.inicio, estacao.fim), ...estacao } };
}

function mostrar() {
  const lista = estacoesComHistoria();
  const { estacao, r } = atual();
  const terminou = estacao.fim < diaDe();
  const seletor = el('estacao-da-cesta');
  seletor.replaceChildren(
    ...lista.map((e) => criar('option', { value: e.id, textContent: e.nome }))
  );
  seletor.value = estacao.id;
  redesenhar(
    el('cesta'),
    criar('p', {
      className: 'miudo',
      textContent: `${diaCurto(estacao.inicio, true)} a ${diaCurto(estacao.fim, true)}${terminou ? '' : ' · ainda enchendo'}`,
    }),
    criar(
      'div',
      { className: 'cesta-em-duas' },
      criar(
        'div',
        {},
        criar('div', { className: 'cesta-plantas' }, ...plantasDaCesta(r).map(miniaturaDaEspecie)),
        calendario(estacao, r.porDia),
        criar(
          'dl',
          { className: 'cesta-numeros' },
          ...numeros(r).map(([valor, nome]) =>
            criar(
              'div',
              {},
              criar('dt', { textContent: nome }),
              criar('dd', { textContent: String(valor) })
            )
          )
        )
      ),
      criar(
        'div',
        {},
        r.canteiros.length > 0 &&
          criar(
            'ul',
            {},
            ...r.canteiros.map((c) =>
              criar('li', {
                textContent: `${c.canteiro.nome} · ${nomeDaPlanta(c.canteiro.planta)} · ${c.regas} ${c.regas === 1 ? 'rega' : 'regas'}`,
              })
            )
          ),
        criar(
          'blockquote',
          { className: 'cartinha' },
          criar('p', { textContent: cartinha(r, terminou) }),
          criar('p', {
            textContent: `— ${personagemAtual().curto.replace(/^./, (letra) => letra.toUpperCase())}`,
          })
        )
      )
    )
  );
}

/** Um SVG da página como imagem, para desenhar no canvas. */
function comoImagem(svg, lado) {
  const copia = svg.cloneNode(true);
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', lado);
  copia.setAttribute('height', lado);
  const imagem = new Image(lado, lado);
  imagem.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copia))}`;
  return imagem.decode().then(() => imagem);
}

/** Desenha a cesta num cartão de 1080 × 1080 e baixa como PNG. */
async function baixarImagem() {
  const { estacao, r } = atual();
  const cor = (nome) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  const tela = criar('canvas', { width: 1080, height: 1080 });
  const p = tela.getContext('2d');
  const [papel, tinta, folha, moldura] = ['papel', 'terra-tinta', 'folha', 'terra-moldura'].map(
    (n) => cor(`--cor-${n}`)
  );
  p.fillStyle = papel;
  p.fillRect(0, 0, 1080, 1080);
  p.strokeStyle = moldura;
  p.lineWidth = 24;
  p.strokeRect(12, 12, 1056, 1056);
  p.textAlign = 'center';
  p.fillStyle = folha;
  p.font = '56px Silkscreen, monospace';
  p.fillText('Cesta da Estação', 540, 140);
  p.fillStyle = tinta;
  p.font = '700 44px "Atkinson Hyperlegible", sans-serif';
  p.fillText(estacao.nome, 540, 205);
  const desenhos = plantasDaCesta(r).slice(0, 10).map(miniaturaDaEspecie).filter(Boolean);
  const imagens = await Promise.all(desenhos.map((svg) => comoImagem(svg, 160)));
  imagens.forEach((imagem, i) => {
    const naLinha = Math.min(5, imagens.length - Math.floor(i / 5) * 5);
    p.drawImage(imagem, 540 - naLinha * 90 + (i % 5) * 180 + 10, 270 + Math.floor(i / 5) * 185);
  });
  numeros(r).forEach(([valor, nome], i) => {
    const x = 220 + (i % 3) * 320;
    const y = 740 + Math.floor(i / 3) * 140;
    p.fillStyle = folha;
    p.font = '48px Silkscreen, monospace';
    p.fillText(String(valor), x, y);
    p.fillStyle = tinta;
    p.font = '30px "Atkinson Hyperlegible", sans-serif';
    p.fillText(nome, x, y + 42);
  });
  p.font = '28px "Atkinson Hyperlegible", sans-serif';
  p.fillText(`Meu Quintal · ${meuSitio.nome}`, 540, 1020);
  const png = await new Promise((pronto) => tela.toBlob(pronto, 'image/png'));
  const endereco = URL.createObjectURL(png);
  criar('a', {
    href: endereco,
    download: `cesta-${estacao.nome.toLowerCase().replace(' ', '-')}.png`,
  }).click();
  setTimeout(() => URL.revokeObjectURL(endereco), 1000);
  avisar('Imagem da cesta baixada.');
}

export function iniciarCesta() {
  el('estacao-da-cesta').addEventListener('change', (e) => {
    escolhida = e.target.value;
    mostrar();
  });
  el('baixar-cesta').addEventListener('click', () =>
    baixarImagem().catch(() => avisar('Não deu para criar a imagem neste navegador.'))
  );
  document.addEventListener('quintal-mudou', mostrar);
  mostrar();
}
