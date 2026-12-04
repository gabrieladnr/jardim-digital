/* ========================================================================
   Teia do Manuscrito: grafo de links navegável, como o do Obsidian
   ------------------------------------------------------------------------
   Usado só na página do livro 0 da Biblioteca da Matilde. Os dados (notas e
   ligações) vêm prontos no <script id="teia-dados">, escritos por
   scripts/gerar_biblioteca.py a partir do Obsidian.

   Como funciona:
   1. Cada nota vira uma bolinha e cada link vira uma linha, num SVG.
   2. Uma "simulação de forças" arruma o desenho: as bolinhas se empurram
      (repulsão), as linhas puxam como elásticos (molas) e tudo é atraído de
      leve para o centro. A cada quadro, as posições andam um pouco, até parar.
   3. Dá para arrastar bolinhas, arrastar o fundo (mover a vista), aproximar com
      a roda do mouse ou os botões e clicar num livro ou lugar para abri-lo.
   4. Teclado: Tab passa pelas bolinhas; ao focar uma, ela e as vizinhas se
      destacam; Enter abre o link (os termos do Vocabulário não abrem nada).
   5. Com "reduzir movimento" ligado, a teia é calculada de uma vez e aparece
      parada, sem animação.
   A mesma teia existe em lista, logo abaixo, para quem não usa o desenho.
   ======================================================================== */

const SVG = 'http://www.w3.org/2000/svg';
const GRUPOS = {
  manuscrito: 'este livro',
  biblioteca: 'livro da biblioteca',
  sitio: 'lugar do Sítio',
  vocabulario: 'termo do Vocabulário digital',
};

// Esta página não usa o js/main.js do mapa: o módulo se inicia sozinho ao carregar.
iniciarTeia();

/** Procura a teia na página, monta o desenho e liga os controles. */
export function iniciarTeia() {
  const quadro = document.getElementById('teia-quadro');
  const fonte = document.getElementById('teia-dados');
  if (!quadro || !fonte) return;
  const dados = JSON.parse(fonte.textContent);
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const caixaPasso2 = document.getElementById('teia-passo2');
  const vista = { x: 0, y: 0, escala: 1 };
  const tela = { largura: 800, altura: 500 }; // tamanho do desenho, em pixels de verdade
  let usuarioMexeu = false; // depois que a pessoa move ou aproxima, a vista não se ajusta sozinha
  let nos = [];
  let ligacoes = [];
  let calor = 0; // quanto a simulação ainda se mexe (0 = parada)
  let quadroPedido = false;

  const svg = criar('svg', {
    class: 'teia-svg',
    role: 'group',
    'aria-label': 'Teia do Manuscrito: notas ligadas por links',
  });
  const mundo = criar('g', { class: 'teia-mundo' });
  const camadaLinhas = criar('g', { class: 'teia-linhas', 'aria-hidden': 'true' });
  const camadaNos = criar('g', { class: 'teia-nos' });
  mundo.append(camadaLinhas, camadaNos);
  svg.append(mundo);
  quadro.append(svg);
  quadro.hidden = false;

  // O desenho usa a largura real do quadro (1 unidade = 1 pixel), para o texto
  // ter sempre o mesmo tamanho, no computador e no celular.
  function medir() {
    tela.largura = Math.max(280, quadro.clientWidth);
    tela.altura = Math.round(Math.max(340, Math.min(560, tela.largura * 0.62)));
    svg.setAttribute(
      'viewBox',
      `${-tela.largura / 2} ${-tela.altura / 2} ${tela.largura} ${tela.altura}`
    );
    svg.style.height = `${tela.altura}px`;
  }
  medir();
  new ResizeObserver(() => {
    medir();
    if (!usuarioMexeu) encaixar();
  }).observe(quadro);

  // Escolhe as notas visíveis (um ou dois passos) e desenha de novo.
  function montar() {
    const limite = caixaPasso2 && caixaPasso2.checked ? 2 : 1;
    const anteriores = new Map(nos.map((n) => [n.indice, n]));
    nos = dados.nos
      .map((n, indice) => ({ ...n, indice }))
      .filter((n) => n.passo <= limite)
      .map((n, i, lista) => {
        const antigo = anteriores.get(n.indice);
        if (antigo) return Object.assign(antigo, { vizinhos: new Set() });
        // Começa num círculo ao redor do centro, mais longe a cada passo.
        const angulo = (i / lista.length) * Math.PI * 2;
        const raio = n.passo * 120 + 10;
        return {
          ...n,
          x: Math.cos(angulo) * raio,
          y: Math.sin(angulo) * raio,
          vx: 0,
          vy: 0,
          vizinhos: new Set(),
        };
      });
    const porIndice = new Map(nos.map((n) => [n.indice, n]));
    ligacoes = dados.ligacoes
      .filter(([a, b]) => porIndice.has(a) && porIndice.has(b))
      .map(([a, b]) => ({ a: porIndice.get(a), b: porIndice.get(b) }));
    for (const { a, b } of ligacoes) {
      a.vizinhos.add(b);
      b.vizinhos.add(a);
    }
    desenhar();
    // Arruma a maior parte da teia antes de mostrar, para ela não "explodir" na tela.
    calor = 1;
    for (let i = 0; i < 220; i++) passo();
    usuarioMexeu = false;
    encaixar();
    aquecer(0.25);
  }

  /** Aproxima ou afasta a vista para a teia inteira caber no quadro. */
  function encaixar() {
    if (!nos.length) return;
    const xs = nos.map((n) => n.x);
    const ys = nos.map((n) => n.y);
    const margem = 70; // espaço para os nomes
    const largura = Math.max(...xs) - Math.min(...xs) + margem * 2;
    const altura = Math.max(...ys) - Math.min(...ys) + margem * 2;
    vista.escala = Math.min(
      1.6,
      Math.max(0.4, Math.min(tela.largura / largura, tela.altura / altura))
    );
    vista.x = -((Math.max(...xs) + Math.min(...xs)) / 2) * vista.escala;
    vista.y = -((Math.max(...ys) + Math.min(...ys)) / 2) * vista.escala;
    posicionar();
  }

  // Cria os elementos SVG das linhas e das bolinhas.
  function desenhar() {
    camadaLinhas.replaceChildren();
    camadaNos.replaceChildren();
    for (const l of ligacoes) {
      l.el = criar('line', { class: 'teia-linha' });
      camadaLinhas.append(l.el);
    }
    // Ordem de leitura do teclado: do centro para fora, em ordem alfabética.
    const ordem = [...nos].sort(
      (p, q) => p.passo - q.passo || p.nome.localeCompare(q.nome, 'pt-BR')
    );
    for (const n of ordem) {
      const ligados = [...n.vizinhos]
        .map((v) => v.nome)
        .sort((p, q) => p.localeCompare(q, 'pt-BR'));
      const rotulo = `${n.nome}, ${GRUPOS[n.grupo]}. Ligado a ${ligados.length}: ${ligados.join(', ')}.`;
      const abre = n.url && n.grupo !== 'manuscrito';
      n.el = abre
        ? criar('a', { href: n.url, class: `teia-no no-${n.grupo}`, 'aria-label': rotulo })
        : criar('g', {
            class: `teia-no no-${n.grupo}`,
            tabindex: '0',
            role: 'img',
            'aria-label': rotulo,
          });
      n.raio =
        5 + Math.min(9, Math.sqrt(n.vizinhos.size) * 2.2) + (n.grupo === 'manuscrito' ? 4 : 0);
      const circulo = criar('circle', { r: n.raio });
      const texto = criar('text', { y: n.raio + 14, 'aria-hidden': 'true' });
      texto.textContent = n.nome;
      n.el.append(circulo, texto);
      ligarNo(n);
      camadaNos.append(n.el);
    }
    posicionar();
  }

  // Destaque de vizinhas, arrasto e clique de cada bolinha.
  function ligarNo(n) {
    const destacar = () => marcar(n);
    n.el.addEventListener('pointerenter', destacar);
    n.el.addEventListener('focus', destacar);
    n.el.addEventListener('pointerleave', () => marcar(null));
    n.el.addEventListener('blur', () => marcar(null));

    let arrasto = null;
    n.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      n.el.setPointerCapture(e.pointerId);
      arrasto = { inicioX: e.clientX, inicioY: e.clientY, moveu: false };
      n.preso = true;
    });
    n.el.addEventListener('pointermove', (e) => {
      if (!arrasto) return;
      if (Math.hypot(e.clientX - arrasto.inicioX, e.clientY - arrasto.inicioY) > 4)
        arrasto.moveu = true;
      const p = paraMundo(e);
      n.x = p.x;
      n.y = p.y;
      n.vx = n.vy = 0;
      aquecer(0.3);
    });
    const soltar = () => {
      n.preso = false;
      if (arrasto) n.moveuAgora = arrasto.moveu;
      arrasto = null;
    };
    n.el.addEventListener('pointerup', soltar);
    n.el.addEventListener('pointercancel', soltar);
    // Se a bolinha foi arrastada, o soltar não conta como clique no link.
    n.el.addEventListener('click', (e) => {
      if (n.moveuAgora) e.preventDefault();
      n.moveuAgora = false;
    });
  }

  // Deixa a nota `alvo` e as vizinhas em destaque (null tira o destaque).
  function marcar(alvo) {
    svg.classList.toggle('com-destaque', Boolean(alvo));
    for (const n of nos)
      n.el.classList.toggle('destaque', Boolean(alvo) && (n === alvo || alvo.vizinhos.has(n)));
    for (const l of ligacoes)
      l.el.classList.toggle('destaque', Boolean(alvo) && (l.a === alvo || l.b === alvo));
  }

  // Um passo da simulação de forças.
  function passo() {
    const forca = 0.06 * calor;
    // Repulsão: cada par de bolinhas se empurra (mais forte quando estão perto).
    for (let i = 0; i < nos.length; i++) {
      for (let j = i + 1; j < nos.length; j++) {
        const a = nos[i];
        const b = nos[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) {
          dx = Math.random() - 0.5;
          dy = Math.random() - 0.5;
          d2 = 1;
        }
        const empurrao = (5200 / d2) * forca;
        const d = Math.sqrt(d2);
        a.vx -= (dx / d) * empurrao;
        a.vy -= (dy / d) * empurrao;
        b.vx += (dx / d) * empurrao;
        b.vy += (dy / d) * empurrao;
      }
    }
    // Molas: cada link puxa as duas pontas para uma distância de 90.
    for (const { a, b } of ligacoes) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const puxao = (d - 90) * 0.04 * forca;
      a.vx += (dx / d) * puxao;
      a.vy += (dy / d) * puxao;
      b.vx -= (dx / d) * puxao;
      b.vy -= (dy / d) * puxao;
    }
    // Gravidade leve para o centro, atrito e movimento.
    for (const n of nos) {
      n.vx -= n.x * 0.004 * forca;
      n.vy -= n.y * 0.004 * forca;
      n.vx *= 0.82;
      n.vy *= 0.82;
      if (!n.preso) {
        n.x += n.vx;
        n.y += n.vy;
      }
    }
    calor *= 0.985;
    if (calor < 0.02) calor = 0;
  }

  // Põe a simulação para andar (nível de 0 a 1).
  function aquecer(nivel) {
    calor = Math.max(calor, nivel);
    if (reduzir) {
      // Sem animação: calcula tudo de uma vez e mostra o resultado parado.
      for (let i = 0; i < 400 && calor > 0; i++) passo();
      posicionar();
      return;
    }
    if (!quadroPedido) {
      quadroPedido = true;
      requestAnimationFrame(animar);
    }
  }

  function animar() {
    quadroPedido = false;
    passo();
    posicionar();
    if (calor > 0) aquecer(0);
  }

  // Atualiza as posições no SVG.
  function posicionar() {
    for (const l of ligacoes) {
      definir(l.el, { x1: l.a.x, y1: l.a.y, x2: l.b.x, y2: l.b.y });
    }
    for (const n of nos)
      n.el.setAttribute('transform', `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`);
    mundo.setAttribute('transform', `translate(${vista.x} ${vista.y}) scale(${vista.escala})`);
    // Os nomes não encolhem demais quando a vista se afasta.
    mundo.style.setProperty('--rotulo', `${(12 / Math.max(vista.escala, 0.75)).toFixed(1)}px`);
  }

  // Converte a posição do mouse para as coordenadas da teia.
  function paraMundo(e) {
    const ponto = svg.createSVGPoint();
    ponto.x = e.clientX;
    ponto.y = e.clientY;
    const p = ponto.matrixTransform(svg.getScreenCTM().inverse());
    return { x: (p.x - vista.x) / vista.escala, y: (p.y - vista.y) / vista.escala };
  }

  // Aproxima ou afasta mantendo o ponto (cx, cy) no lugar.
  function zoom(fator, cx = 0, cy = 0) {
    const nova = Math.min(3, Math.max(0.4, vista.escala * fator));
    vista.x = cx - ((cx - vista.x) * nova) / vista.escala;
    vista.y = cy - ((cy - vista.y) * nova) / vista.escala;
    vista.escala = nova;
    usuarioMexeu = true;
    posicionar();
  }

  // Arrastar o fundo move a vista.
  let movendo = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    svg.setPointerCapture(e.pointerId);
    movendo = { x: e.clientX, y: e.clientY, vx: vista.x, vy: vista.y };
    svg.classList.add('movendo');
  });
  svg.addEventListener('pointermove', (e) => {
    if (!movendo) return;
    const escala = tela.largura / svg.getBoundingClientRect().width;
    usuarioMexeu = true;
    vista.x = movendo.vx + (e.clientX - movendo.x) * escala;
    vista.y = movendo.vy + (e.clientY - movendo.y) * escala;
    posicionar();
  });
  const pararDeMover = () => {
    movendo = null;
    svg.classList.remove('movendo');
  };
  svg.addEventListener('pointerup', pararDeMover);
  svg.addEventListener('pointercancel', pararDeMover);

  // Roda do mouse: aproxima ou afasta onde está o ponteiro.
  svg.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const ponto = svg.createSVGPoint();
      ponto.x = e.clientX;
      ponto.y = e.clientY;
      const p = ponto.matrixTransform(svg.getScreenCTM().inverse());
      zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, p.x, p.y);
    },
    { passive: false }
  );

  // Botões +, − e Centralizar.
  document.querySelectorAll('[data-teia]').forEach((botao) => {
    botao.addEventListener('click', () => {
      const acao = botao.dataset.teia;
      if (acao === 'mais') zoom(1.25);
      else if (acao === 'menos') zoom(1 / 1.25);
      else {
        usuarioMexeu = false;
        encaixar();
      }
    });
  });

  if (caixaPasso2) {
    caixaPasso2.addEventListener('change', montar);
  }

  montar();
}

// Cria um elemento SVG com atributos.
function criar(tag, atributos = {}) {
  const el = document.createElementNS(SVG, tag);
  definir(el, atributos);
  return el;
}

function definir(el, atributos) {
  for (const [nome, valor] of Object.entries(atributos)) el.setAttribute(nome, valor);
}
