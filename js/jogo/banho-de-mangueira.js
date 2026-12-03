/**
 * Jogo Banho de Mangueira
 * -----------------------
 * Desenha o Quintal da Matilde num <canvas> e anima a água. Partes: paletas
 * por bioma, desenho do cenário e dos bichos, física das gotas, controles
 * (mouse, toque e teclado) e descobertas. O som só liga por escolha da
 * pessoa.
 */

import { apelidos, nomeComApelido } from '../dados/especies.js';

export function iniciarBanhoDeMangueira() {
  // ===== ESTADO DO JOGO =====
  // <canvas> é uma área de desenho; ctx (contexto 2D) é o "pincel" usado para pintar nela.
  // As variáveis com let mudam a cada quadro da animação; as com const ficam fixas.
  const canvas = document.getElementById('water-canvas'),
    ctx = canvas.getContext('2d');
  const tap = document.getElementById('tap'),
    sound = document.getElementById('water-sound'),
    status = document.getElementById('water-status');
  let running = false,
    audible = false,
    audio = null,
    gain = null,
    source = null,
    frame = 0,
    last = 0,
    rainbow = 0;
  let width = 600,
    height = 350,
    aim = { x: 330, y: 120 },
    drops = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const discovery = document.getElementById('garden-discovery');

  // Posição de cada descoberta: [fração da largura do canvas, altura em pixels].
  const spots = {
    flowers: [0.38, 295],
    tree: [0.14, 170],
    rede: [0.59, 246],
    fruit: [0.14, 130],
    semente: [0.7, 302],
    orquidea: [0.165, 194],
    florifera: [0.9, 122],
    bicho0: [0.9, 76],
    bicho1: [0.84, 306],
    matilde: [0.28, 247],
    desert: [0.76, 194],
    cafe: [0.45, 256],
  };
  let steam = 0,
    sprout = 0,
    afasta = [0, 0],
    bloom = 0,
    harvest = 0,
    joy = 0,
    bounce = 0,
    treeWet = 0,
    rabbitJoy = 0,
    desertBloom = 0,
    matildeOut = false,
    matildeRise = 0,
    lastNote = '';
  const found = new Set(),
    hints = { on: false, aimed: false },
    TOTAL = 14;
  // ===== PAISAGENS POR BIOMA =====
  // Nomes, cores e bichos de cada bioma. A troca de bioma (evento "sitio-ambiente")
  // escolhe qual paisagem o desenho usa.
  const landscapes = {
    caatinga: {
      tree: 'Umbuzeiro',
      fruit: 'Umbu',
      cactus: 'Mandacaru',
      color: '#d4d77e',
      flower: '#fff2db',
      orquidea: 'Catleia-roxa',
      orqCor: '#b664cd',
      semente: 'Umburana-de-cheiro',
      semCor: '#a96643',
      florifera: 'Ipê-roxo',
      florOrdem: 1,
      bichos: [
        { nome: 'Arara-azul-de-lear', tipo: 'arara', x: 0.9, y: 76 },
        { nome: 'Tatu-bola', tipo: 'tatu', x: 0.84, y: 306 },
      ],
    },
    cerrado: {
      tree: 'Pequizeiro',
      fruit: 'Pequi',
      cactus: 'Cacto-do-campo-rupestre',
      color: '#e9bf4a',
      flower: '#fff7e5',
      orquidea: 'Catleia nobilior',
      orqCor: '#d17aab',
      semente: 'Baru',
      semCor: '#956342',
      florifera: 'Ipê-amarelo-do-cerrado',
      florOrdem: 0,
      bichos: [
        { nome: 'Lobo-guará', tipo: 'lobo', x: 0.84, y: 296 },
        { nome: 'Tamanduá-bandeira', tipo: 'tamandua', x: 0.55, y: 330 },
      ],
    },
    mata: {
      tree: 'Cambucizeiro',
      fruit: 'Cambuci',
      cactus: 'Flor-de-maio',
      color: '#a7cc76',
      flower: '#df739e',
      orquidea: 'Catleia intermedia',
      orqCor: '#d983bd',
      semente: 'Pau-brasil',
      semCor: '#ad7046',
      florifera: 'Manacá-da-serra',
      florOrdem: 0,
      bichos: [
        { nome: 'Mico-leão-dourado', tipo: 'mico', x: 0.9, y: 96 },
        { nome: 'Muriqui-do-sul', tipo: 'muriqui', x: 0.095, y: 176 },
      ],
    },
  };
  let landscape = landscapes.mata;
  // Nome curto para as dicas do desenho e os avisos: o apelido, se o bicho tiver um.
  const apelido = (b) => apelidos[b.nome]?.[0];
  // Lista de descobertas: id → [emoji, nome]. Ela monta o painel "Descobertas".
  const FOUND = {
    flowers: ['🌼', 'Flores'],
    tree: ['🌳', 'Árvore frutífera'],
    rainbow: ['🌈', 'Arco-íris'],
    rede: ['😌', 'Rede'],
    cafe: ['☕', 'Café'],
    semente: ['🌰', 'Semente'],
    orquidea: ['🌸', 'Orquídea'],
    florifera: ['🌺', 'Árvore florida'],
    bicho0: ['🐾', 'Bicho'],
    bicho1: ['🐾', 'Bicho'],
    matilde: ['🐇', 'Matilde'],
    desert: ['🌵', 'Cacto'],
    fruit: ['🟡', 'Fruto'],
  };
  const foundList = document.getElementById('found-list'),
    hintBtn = document.getElementById('hint-btn');
  for (const [id, [e, n]] of Object.entries(FOUND)) {
    const li = document.createElement('li');
    li.id = 'found-' + id;
    const label = document.createElement('span');
    label.className = 'found-name';
    label.textContent = e + ' ' + n + ' ';
    li.append(label);
    const s = document.createElement('span');
    s.className = 'sr';
    s.textContent = '(ainda não descoberto)';
    li.append(s);
    foundList.append(li);
  }
  let toastT = 0;
  // ===== DESCOBERTAS E AVISOS =====
  /** Mostra um aviso curto que some sozinho. */
  function toast(m) {
    const el = document.getElementById('found-toast');
    el.textContent = m;
    el.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }
  /** Marca uma descoberta no painel, anuncia para leitores de tela e conta o total. */
  function discover(id) {
    if (!id || found.has(id)) return;
    found.add(id);
    const li = document.getElementById('found-' + id);
    li.classList.add('on');
    li.querySelector('.sr').textContent = '(descoberto)';
    document.getElementById('found-count').textContent =
      'Descobertas: ' + found.size + ' de ' + TOTAL;
    document.getElementById('found-bar').value = found.size;
    toast(
      found.size === TOTAL
        ? '🎉 Quintal completo! Você descobriu tudo.'
        : '✨ Descoberta: ' + FOUND[id][1] + '!'
    );
  }
  function setHintBtn() {
    hintBtn.setAttribute('aria-pressed', String(hints.on));
    hintBtn.textContent = hints.on ? 'Esconder dicas' : 'Mostrar dicas';
  }
  hintBtn.onclick = () => {
    hints.on = !hints.on;
    setHintBtn();
    start();
  };
  const HOT = {
    flowers: 'Flores',
    tree: 'Árvore frutífera',
    rede: 'Rede',
    fruit: 'Fruto',
    semente: 'Semente',
    orquidea: 'Orquídea',
    florifera: 'Árvore florida',
    bicho0: 'Bicho',
    bicho1: 'Bicho',
    matilde: 'Matilde',
    desert: 'Cacto',
    cafe: 'Café',
  };
  /** Descobre qual ponto do quintal está sob a mira (para dar dicas). */
  function hotspot() {
    if (aim.x < 42 && aim.y > height - 72) return 'tap';
    let best = null,
      dist = 45;
    for (const kind of [
      'fruit',
      'semente',
      'orquidea',
      'florifera',
      'bicho0',
      'bicho1',
      'rede',
      'matilde',
      'desert',
      'cafe',
    ]) {
      const pos = spots[kind],
        d = Math.hypot(
          aim.x -
            pos[0] * width -
            (kind === 'bicho0' ? afasta[0] * 40 : kind === 'bicho1' ? afasta[1] * 40 : 0),
          aim.y - pos[1]
        );
      if (d < dist) {
        dist = d;
        best = kind;
      }
    }
    return best;
  }
  function overlay(now) {
    const t = reduced ? 0 : now / 380;
    ctx.save();
    if (!running && (hints.aimed || hints.on)) {
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(aim.x, aim.y, 9, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(45,70,80,.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(aim.x, aim.y, 9, 0, 7);
      ctx.stroke();
    }
    if (hints.on) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const all = Object.assign({}, HOT);
      const pts = Object.entries(spots).map(([k, p]) => [k, p[0] * width, p[1], HOT[k]]);
      pts.push(['tap', 20, height - 44, 'Mangueira']);
      for (const [k, x, y, name] of pts) {
        const r = 15 + (Math.sin(t + x) + 1) * 2;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(255,255,255,.95)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(45,70,80,.75)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 7);
        ctx.stroke();
        const w = ctx.measureText(name).width + 12,
          lx = Math.max(w / 2 + 2, Math.min(width - w / 2 - 2, x)),
          ly = k === 'rede' || k === 'tree' ? y + 34 : y - 26;
        ctx.fillStyle = 'rgba(255,255,255,.94)';
        ctx.fillRect(lx - w / 2, ly - 12, w, 17);
        ctx.fillStyle = '#2d4650';
        ctx.fillText(name, lx, ly);
      }
    }
    ctx.restore();
  }
  function note(message) {
    if (lastNote !== message) {
      lastNote = message;
      discovery.textContent = message + ' · Frutos colhidos: ' + harvest;
    }
  }
  /** O que acontece quando a água (ou um botão de Brincadeiras) chega em cada ponto. */
  function interact(kind) {
    discover(
      {
        fruit: 'fruit',
        rede: 'rede',
        cafe: 'cafe',
        semente: 'semente',
        orquidea: 'orquidea',
        florifera: 'florifera',
        bicho0: 'bicho0',
        bicho1: 'bicho1',
        desert: 'desert',
      }[kind]
    );
    const ficha = {
      semente: ['semente', 0],
      orquidea: ['orquidea', 0],
      florifera: ['florifera', landscape.florOrdem],
      bicho0: ['animal', 0],
      bicho1: ['animal', 1],
      desert: ['cacto', 0],
      fruit: ['frutifera', 0],
    }[kind];
    if (ficha && kind !== 'fruit')
      document.dispatchEvent(
        new CustomEvent('sitio-ficha', { detail: { kind: ficha[0], ordem: ficha[1] } })
      );
    if (kind === 'semente')
      note(landscape.semente + ': abra a torneira e regue a semente para ver o broto.');
    if (kind === 'orquidea') note(landscape.orquidea + ' cresce presa ao tronco da árvore.');
    if (kind === 'florifera') note(landscape.florifera + ' em flor no fundo do quintal.');
    if (kind === 'bicho0' || kind === 'bicho1') {
      const b = landscape.bichos[kind === 'bicho0' ? 0 : 1];
      // Com apelido, a frase ganha vírgula: "Guaraná, o lobo-guará, passeia…".
      note(
        nomeComApelido(b.nome) +
          (apelido(b) ? ',' : '') +
          ' passeia pelo quintal. Observe de longe!'
      );
    }
    if (kind === 'cafe') {
      steam = 1;
      note('Café passado na mesa do quintal. Sente um pouco!');
    }

    if (kind === 'matilde') {
      matildeOut = !matildeOut;
      rabbitJoy = matildeOut ? 1 : 0;
      if (matildeOut) discover('matilde');
      const button = document.querySelector('[data-garden="matilde"]');
      button.textContent = matildeOut ? 'Esconder Matilde' : 'Chamar Matilde da toca';
      button.setAttribute('aria-pressed', String(matildeOut));
      note(
        matildeOut
          ? 'Matilde pula para fora da toca com seu livro!'
          : 'Matilde voltou para a toca. Clique no buraco para chamá-la.'
      );
    }
    if (kind === 'desert') {
      note(landscape.cactus + ' no canteiro. Abra a torneira para ver a flor.');
    }
    if (kind === 'fruit') {
      harvest++;
      note(landscape.fruit + ' na cesta!');
    }
    if (kind === 'rede') {
      joy = 1;
      note('A rede balança devagar. Pode ficar um pouco.');
    }
    start();
  }
  // Os botões de Brincadeiras fazem o mesmo que mirar com a água: acessível sem mouse.
  document.querySelectorAll('[data-garden]').forEach(
    (button) =>
      (button.onclick = () => {
        const kind = button.dataset.garden;
        aim = { x: spots[kind][0] * width, y: spots[kind][1] };
        if (kind === 'flowers' || kind === 'tree') {
          if (!running) {
            note('Abra a torneira para regar este cantinho.');
            return;
          }
        }
        interact(kind);
      })
  );
  // ===== DESENHO DO CENÁRIO EM PIXEL ART =====
  // Cada "pixel" do desenho tem 3 px de tela. As posições das descobertas (spots) não mudam.
  const P = 3;
  const seed = (i) => {
    const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  /** Pinta um retângulo. É o "pixel" básico de toda a pixel art do jogo. */
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Elipse em degraus: base, luz no alto à esquerda e sombra embaixo à direita.
  function blob(cx, cy, rx, ry, base, light, dark) {
    cx = Math.round(cx / P) * P;
    cy = Math.round(cy / P) * P;
    for (let y = -ry; y < ry; y += P) {
      const k = 1 - ((y + P / 2) / ry) ** 2;
      if (k <= 0) continue;
      const hw = Math.max(P, Math.round((rx * Math.sqrt(k)) / P) * P);
      rect(cx - hw, cy + y, hw * 2, P, base);
      if (light && y < -ry * 0.15)
        rect(cx - hw + P, cy + y, Math.round((hw * 0.55) / P) * P, P, light);
      if (dark && y > ry * 0.3)
        rect(cx - Math.round((hw * 0.1) / P) * P, cy + y, Math.round((hw * 1.1) / P) * P, P, dark);
    }
  }
  // Folhas soltas que quebram o contorno das copas.
  function speckle(cx, cy, rx, ry, n, colors, salt) {
    for (let i = 0; i < n; i++) {
      const a = seed(i + salt) * Math.PI * 2,
        r = Math.sqrt(seed(i * 3 + salt)) * 0.95;
      rect(
        Math.round((cx + Math.cos(a) * rx * r) / P) * P,
        Math.round((cy + Math.sin(a) * ry * r) / P) * P,
        P,
        P,
        colors[i % colors.length]
      );
    }
  }
  const palettes = {
    mata: {
      skyTop: '#a9d8d6',
      skyLow: '#e1f2e6',
      far: '#8db69a',
      farDark: '#6f9c80',
      canopy: '#4f8655',
      canopyLight: '#6fa165',
      canopyDark: '#3a6a43',
      ground: '#6f9e58',
      groundFar: '#7fae62',
      front: '#5b8a48',
      tuft: '#95c271',
      tuftDark: '#4b7a3d',
      detail: '#8a6a42',
      sun: '#f8df90',
    },
    cerrado: {
      skyTop: '#bcd9e6',
      skyLow: '#f1ebcf',
      far: '#c4b585',
      farDark: '#a8976a',
      canopy: '#7c8c45',
      canopyLight: '#9aa957',
      canopyDark: '#5e6c33',
      ground: '#b9ac62',
      groundFar: '#c8bc72',
      front: '#9e9450',
      tuft: '#e0c977',
      tuftDark: '#8a7f3e',
      detail: '#a87a4a',
      sun: '#f3ce78',
    },
    caatinga: {
      skyTop: '#ecd09c',
      skyLow: '#f8ead0',
      far: '#cfa67b',
      farDark: '#b68b62',
      canopy: '#8c8a62',
      canopyLight: '#a5a477',
      canopyDark: '#6d6b4b',
      ground: '#d3b27c',
      groundFar: '#dcbf8c',
      front: '#b99559',
      tuft: '#a2a46c',
      tuftDark: '#8a7a5c',
      detail: '#9f9483',
      sun: '#f0c366',
    },
  };
  const biomeKey = () =>
    document.documentElement.dataset.biome in palettes
      ? document.documentElement.dataset.biome
      : 'mata';

  /** Céu, morros e chão do bioma. now é o tempo em milissegundos, usado nas animações. */
  function background(now) {
    const k = biomeKey(),
      pal = palettes[k],
      night = sceneColors.night,
      horizon = 210;
    // Céu em faixas, como em pixel art.
    const top = night ? '#26365e' : pal.skyTop,
      low = night ? '#3e5079' : pal.skyLow;
    const mix = (a, b) =>
      '#' +
      [1, 3, 5]
        .map((i) =>
          Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
    const mid = mix(top, low),
      b1 = Math.round((horizon * 0.36) / P) * P,
      b2 = Math.round((horizon * 0.62) / P) * P;
    rect(0, 0, width, b1, top);
    rect(0, b1, width, b2 - b1, mid);
    rect(0, b2, width, horizon - b2, low);
    for (const [y, c] of [
      [b1, top],
      [b2, mid],
    ])
      for (let x = 0; x < width; x += P * 4) {
        rect(x, y, P, P, c);
        rect(x + P * 2, y + P * 2, P, P, c);
      }
    if (!night) {
      blob(width - 55, 47, 24, 24, pal.sun, '#fff3c4', null);
      const drift = reduced ? 0 : ((now / 1000) * 6) % (width + 160);
      for (const [cx, cy, s] of [
        [0.22, 46, 1],
        [0.55, 30, 0.8],
        [0.8, 86, 0.7],
      ]) {
        const x = ((cx * width + drift) % (width + 160)) - 80;
        blob(x, cy, 30 * s, 9, '#ffffff', null, '#e6eef0');
        blob(x - 14 * s, cy - 6, 15 * s, 8, '#ffffff', null, null);
        blob(x + 12 * s, cy - 4, 13 * s, 7, '#ffffff', null, null);
      }
    }
    // Paisagem distante de cada bioma.
    if (k === 'mata') {
      blob(width * 0.25, horizon + 6, width * 0.32, 48, pal.far, null, pal.farDark);
      blob(width * 0.72, horizon + 6, width * 0.36, 60, pal.farDark, pal.far, null);
      for (let i = 0; i < 16; i++) {
        const x = ((i + 0.5) * width) / 16 + seed(i) * 18 - 9,
          r = 15 + seed(i + 40) * 10;
        blob(x, horizon - 4, r, r * 0.8, pal.canopy, pal.canopyLight, pal.canopyDark);
      }
      for (const fx of [0.36, 0.62, 0.98]) {
        const x = width * fx; // árvores emergentes acima do dossel
        rect(x - P, horizon - 46, P * 2, 30, '#6e5c47');
        rect(x - P * 4, horizon - 40, P * 3, P, '#6e5c47');
        rect(x + P, horizon - 36, P * 3, P, '#6e5c47');
        blob(x, horizon - 54, 26, 13, pal.canopyDark, pal.canopy, null);
        blob(x - 14, horizon - 46, 13, 8, pal.canopy, pal.canopyLight, null);
        blob(x + 15, horizon - 44, 12, 7, pal.canopy, null, pal.canopyDark);
      }
    } else if (k === 'cerrado') {
      // Chapada de topo plano e campo aberto.
      rect(width * 0.48, horizon - 34, width * 0.34, 34, pal.far);
      rect(width * 0.45, horizon - 22, width * 0.42, 22, pal.far);
      rect(width * 0.48, horizon - 34, width * 0.34, P, '#d8ca98');
      rect(width * 0.5, horizon - 28, width * 0.3, P * 2, pal.farDark);
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.3) * width) / 9 + seed(i + 7) * 30,
          h = 10 + seed(i + 9) * 12; // arvoretas tortas
        rect(x, horizon - h, P, h, '#6f5638');
        rect(x + P, horizon - h - P, P * 2, P, '#6f5638');
        blob(x + P, horizon - h - 5, 10 + seed(i) * 6, 6, pal.canopy, pal.canopyLight, null);
      }
      const cx = width * 0.37;
      rect(cx - 6, horizon - 22, 12, 22, '#b98a58');
      rect(cx - 3, horizon - 28, 6, 6, '#b98a58');
      rect(cx - 6, horizon - 22, 3, 22, '#cf9f6a');
      rect(cx + 3, horizon - 14, 3, 14, '#9b7046'); // cupinzeiro
      for (let i = 0; i < 40; i++)
        rect(
          (i * 53 + seed(i) * 20) % width,
          horizon - P * (1 + Math.floor(seed(i + 3) * 3)),
          P,
          P * (1 + Math.floor(seed(i + 3) * 3)),
          i % 2 ? pal.tuft : pal.tuftDark
        );
    } else {
      // Chapada, lajedo e arbustos secos da Caatinga.
      rect(0, horizon - 38, width * 0.3, 38, pal.far);
      rect(0, horizon - 38, width * 0.3, P, '#e2bf96');
      rect(width * 0.3, horizon - 26, width * 0.08, 26, pal.farDark);
      for (const [x, r] of [
        [0.46, 26],
        [0.53, 18],
        [0.63, 14],
      ])
        blob(width * x, horizon, r, r * 0.7, '#b5ab9a', '#cdc4b2', '#968c7d');
      for (let i = 0; i < 11; i++) {
        const x = ((i + 0.5) * width) / 11 + seed(i + 5) * 24,
          h = 12 + seed(i + 2) * 10;
        rect(x, horizon - h * 0.45, P, h * 0.45, '#7d6e5c');
        for (let s = 0; s < Math.round(h / P); s++) {
          rect(x - P - s * P * 0.8, horizon - h * 0.45 - s * P, P, P, '#8a7a66');
          rect(x + P + s * P * 0.8, horizon - h * 0.45 - s * P, P, P, '#8a7a66');
          if (s % 2) rect(x, horizon - h * 0.45 - s * P, P, P, '#7d6e5c');
        }
        speckle(x, horizon - h, 10, 5, 6, [pal.canopy, pal.canopyLight], i * 9);
      }
      for (const fx of [0.4, 0.88]) {
        const x = width * fx;
        rect(x, horizon - 24, P * 2, 24, '#5f8a5b');
        rect(x - 9, horizon - 15, 9, P, '#5f8a5b');
        rect(x - 9, horizon - 21, P, 9, '#5f8a5b');
        rect(x + P * 2, horizon - 12, 6, P, '#5f8a5b');
        rect(x + P * 2 + 3, horizon - 18, P, 9, '#5f8a5b');
      } // xique-xique
    }
    // Chão com textura e bordas em degraus.
    rect(0, horizon, width, height - horizon, pal.ground);
    rect(0, horizon, width, 9, pal.groundFar);
    rect(0, 310, width, height - 310, pal.front);
    for (let x = 0; x < width; x += P * 4)
      rect(x, 307 + (seed(x) > 0.5 ? 0 : P), P * 2, P, pal.front);
    for (let i = 0; i < 70; i++) {
      const x = Math.round((seed(i + 100) * width) / P) * P,
        y = Math.round((horizon + 12 + seed(i + 200) * 130) / P) * P;
      if (k === 'caatinga' && i % 3 === 0) {
        rect(x, y, P * 2, P, pal.detail);
        rect(x + P, y - P, P, P, '#c2b8a6');
      } else if (k === 'mata' && i % 4 === 0) {
        rect(x, y, P, P, pal.detail);
        rect(x + P, y + P, P, P, '#a77d4d');
      } else {
        rect(x, y, P, P * 2, i % 2 ? pal.tuft : pal.tuftDark);
        rect(x + P, y - P, P, P * 2, pal.tuft);
      }
    }
  }
  /** Estrelas e tom escuro do modo noturno. */
  function nightSky() {
    // Depois do escurecimento: estrelas e lua continuam brilhantes.
    for (let i = 0; i < 34; i++) {
      const x = Math.round((seed(i + 500) * width) / P) * P,
        y = Math.round((6 + seed(i + 600) * 54) / P) * P;
      rect(x, y, i % 5 ? P / 1.5 : P, i % 5 ? P / 1.5 : P, i % 3 ? '#f4f0d8' : '#c9d6ff');
    }
    blob(width - 55, 47, 22, 22, '#efedd6', '#fffbe8', '#d6d3b8');
    rect(width - 62, 40, P * 2, P * 2, '#d2cfb3');
    rect(width - 48, 52, P, P, '#d2cfb3');
  }
  /** Desenha uma árvore (frutífera ou florida) na posição x. */
  function tree(kind, x) {
    const pal = palettes[biomeKey()];
    if (kind === 'left') {
      const k = biomeKey();
      if (k === 'caatinga') {
        // umbuzeiro: tronco curto e grosso, copa larga e baixa
        rect(x - 9, 170, 18, 58, '#7c6a55');
        rect(x - 6, 170, 6, 58, '#94826b');
        rect(x + 9, 168, P * 3, P * 2, '#7c6a55');
        rect(x - 21, 165, P * 4, P * 2, '#7c6a55');
        rect(x - 12, 225, 24, P, '#6a5946');
        blob(x, 140, 64, 28, '#7f9a5a', '#a3b87a', '#5f7a45');
        blob(x - 18, 124, 40, 16, '#8ca665', '#b2c587', null);
        blob(x + 26, 130, 30, 14, '#7f9a5a', null, '#6a8650');
        speckle(x, 138, 60, 26, 26, ['#a3b87a', '#5f7a45', '#c4d39a'], 11);
      } else if (k === 'cerrado') {
        // pequizeiro: tronco retorcido e casca grossa
        rect(x - 6, 196, 12, 32, '#6f4f34');
        rect(x - 3, 178, 12, 20, '#6f4f34');
        rect(x - 9, 160, 12, 20, '#6f4f34');
        rect(x - 6, 196, P, 32, '#8c6a49');
        rect(x, 178, P, 20, '#8c6a49');
        rect(x + 6, 166, 15, P * 2, '#6f4f34');
        rect(x - 21, 170, 12, P * 2, '#6f4f34');
        for (let i = 0; i < 5; i++) rect(x - 6 + (i % 2) * 6, 184 + i * 9, P, P, '#4f3826');
        blob(x, 118, 40, 30, '#6d8a3a', '#8faa4e', '#506b2c');
        blob(x - 28, 138, 27, 19, '#7a9844', '#98b55a', '#55722f');
        blob(x + 28, 135, 29, 21, '#6d8a3a', null, '#506b2c');
        speckle(x, 124, 52, 32, 22, ['#98b55a', '#4a6328', '#b4c96f'], 23);
      } else {
        // cambucizeiro: tronco reto, copa fechada de mata
        rect(x - 7, 140, 14, 88, '#7d5a3a');
        rect(x - 4, 140, P, 88, '#9b7650');
        rect(x + 7, 175, 12, P * 2, '#7d5a3a');
        rect(x - 19, 165, 12, P * 2, '#7d5a3a');
        blob(x, 112, 42, 38, '#3f7a46', '#5f9a5a', '#2c5c35');
        blob(x - 27, 140, 28, 21, '#47844c', '#68a160', '#2f6038');
        blob(x + 27, 138, 30, 23, '#3f7a46', null, '#2c5c35');
        speckle(x, 120, 54, 40, 30, ['#68a160', '#2a5532', '#7fb56f'], 37);
      }
      // Frutos nas mesmas posições usadas pela brincadeira.
      for (let i = 0; i < 4; i++) {
        const fx = x - 25 + i * 16,
          fy = 124 + (i % 2) * 22;
        if (biomeKey() === 'mata') {
          rect(fx - 6, fy - 3, 12, 6, landscape.color);
          rect(fx - 3, fy - 5, 6, P, '#c3e08f');
          rect(fx - 6, fy + P, 12, P, '#7da54e');
          rect(fx - 1, fy - 9, P, 4, '#486a42');
        } else if (biomeKey() === 'cerrado') {
          blob(fx, fy, 7, 7, '#86a63b', '#b9cf6a', '#5f7d2a');
          rect(fx, fy - 10, P, 4, '#486a42');
        } else {
          blob(fx, fy, 6, 6, landscape.color, '#eef08a', '#a9ad52');
          rect(fx, fy - 9, P, 4, '#5d6a42');
        }
      }
    } else {
      const k = biomeKey();
      const sets = {
        caatinga: ['#b45f98', '#dd8cc4', '#8a4476', '#f2c6e2', '#7b6d5c'],
        cerrado: ['#e5c53a', '#f4dc62', '#c9a52a', '#fff0a3', '#8a6a4c'],
        mata: ['#5f8f58', '#7eab6d', '#46744a', '#f6f0fa', '#7d5a3a'],
      };
      const [base, light, dark, spark, bark] = sets[k];
      rect(x - 9, 135, 18, 92, bark);
      rect(x - 6, 135, P * 2, 92, '#a98b61');
      rect(x + 9, 160, 12, P * 2, bark);
      rect(x - 21, 150, 12, P * 2, bark);
      blob(x, 112, 44, 36, base, light, dark);
      blob(x - 26, 137, 29, 20, base, light, dark);
      blob(x + 26, 135, 33, 22, base, light, dark);
      if (k === 'mata') {
        speckle(x, 120, 56, 38, 46, ['#f6f0fa', '#e7a6cf', '#9d6bb8'], 51);
      } // manacá-da-serra: flores brancas, rosas e roxas
      else speckle(x, 118, 56, 38, 30, [spark, light, dark], 61);
      for (let i = 0; i < 8; i++)
        rect(x - 30 + i * 9, 223 + (i % 2) * P, P, P, i % 2 ? light : base); // pétalas caídas
    }
  }

  /** Desenha um bicho do bioma. Os bichos só se observam: a água nunca é para eles. */
  function bicho(tipo, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.4, 1.4);
    ctx.translate(-x, -y);
    const sombra = (w) => {
      ctx.globalAlpha = 0.2;
      rect(x - w / 2, y + 6, w, P, '#2a2a1e');
      ctx.globalAlpha = 1;
    };
    if (tipo === 'arara') {
      // arara-azul-de-lear pousada
      rect(x - 4, y - 14, 10, 16, '#2f5fa8');
      rect(x - 2, y - 20, 8, 8, '#2f5fa8');
      rect(x - 2, y - 14, 4, 10, '#3f72bf');
      rect(x + 4, y - 18, 4, 4, '#f2d34a');
      rect(x + 6, y - 16, 3, 4, '#2a2a2a');
      rect(x - 2, y + 2, 4, 12, '#264f8c');
      rect(x + 2, y + 2, 2, 10, '#264f8c');
      rect(x - 1, y - 17, 2, 2, '#1e1a18');
    } else if (tipo === 'tatu') {
      sombra(22); // tatu-bola
      rect(x - 10, y - 8, 20, 12, '#a38a6a');
      for (let k = -8; k < 10; k += 5) rect(x + k, y - 8, 2, 12, '#8a7256');
      rect(x + 10, y - 4, 5, 5, '#b39b78');
      rect(x + 13, y - 3, 2, 2, '#2a2a2a');
      rect(x - 13, y - 2, 4, 3, '#a38a6a');
      rect(x - 8, y + 4, 3, 3, '#8a7256');
      rect(x + 5, y + 4, 3, 3, '#8a7256');
    } else if (tipo === 'lobo') {
      sombra(30); // lobo-guará
      rect(x - 12, y - 14, 24, 10, '#c4632b');
      rect(x + 10, y - 22, 10, 10, '#c4632b');
      rect(x + 11, y - 27, 3, 6, '#c4632b');
      rect(x + 16, y - 27, 3, 6, '#c4632b');
      rect(x + 18, y - 17, 4, 3, '#2a2a2a');
      rect(x + 14, y - 20, 2, 2, '#1e1a18');
      rect(x + 8, y - 16, 6, 4, '#2a2a2a');
      rect(x - 10, y - 4, 3, 10, '#2a2a2a');
      rect(x - 4, y - 4, 3, 10, '#2a2a2a');
      rect(x + 4, y - 4, 3, 10, '#2a2a2a');
      rect(x + 9, y - 4, 3, 10, '#2a2a2a');
      rect(x - 18, y - 14, 7, 4, '#c4632b');
      rect(x - 20, y - 12, 4, 3, '#f3ead6');
    } else if (tipo === 'tamandua') {
      sombra(40); // tamanduá-bandeira
      rect(x - 14, y - 12, 26, 12, '#6b5a4a');
      rect(x - 8, y - 12, 14, 4, '#2a2a2a');
      rect(x - 6, y - 9, 12, 2, '#f3ead6');
      rect(x + 12, y - 10, 14, 5, '#8a7a66');
      rect(x + 24, y - 9, 4, 3, '#6b5a4a');
      rect(x + 14, y - 11, 2, 2, '#1e1a18');
      rect(x - 24, y - 18, 12, 14, '#5a4a3c');
      rect(x - 22, y - 20, 8, 4, '#5a4a3c');
      rect(x - 10, y, 3, 6, '#4a3d32');
      rect(x + 6, y, 3, 6, '#4a3d32');
    } else if (tipo === 'mico') {
      // mico-leão-dourado na árvore
      rect(x - 6, y - 10, 12, 12, '#e8901f');
      rect(x - 9, y - 16, 18, 10, '#f0a833');
      rect(x - 4, y - 13, 8, 7, '#7a4a2a');
      rect(x - 3, y - 11, 2, 2, '#1e1a18');
      rect(x + 1, y - 11, 2, 2, '#1e1a18');
      rect(x + 4, y + 2, 3, 16, '#e8901f');
      rect(x - 6, y + 2, 3, 4, '#e8901f');
      rect(x + 3, y + 2, 3, 4, '#e8901f');
    } else if (tipo === 'muriqui') {
      // muriqui-do-sul pendurado
      const bal = reduced ? 0 : Math.round(Math.sin(t * 0.9) * 2);
      rect(x + bal, y - 24, 2, 12, '#a89276');
      rect(x - 6 + bal, y - 14, 12, 14, '#c9b494');
      rect(x - 4 + bal, y - 20, 8, 7, '#2f2823');
      rect(x - 2 + bal, y - 18, 1, 1, '#ffffff');
      rect(x + 1 + bal, y - 18, 1, 1, '#ffffff');
      rect(x - 10 + bal, y - 12, 4, 14, '#c9b494');
      rect(x + 6 + bal, y - 12, 4, 14, '#c9b494');
      rect(x - 4 + bal, y, 3, 10, '#b8a383');
      rect(x + 1 + bal, y, 3, 10, '#b8a383');
    }
    ctx.restore();
  }
  /** Desenha tudo o que fica no quintal: rede, mesa do café, plantas, Matilde e bichos. */
  function scenery(now, dt) {
    const t = reduced ? 0 : now / 350;
    tree('left', width * 0.14);
    tree('right', width * 0.9);
    // Matilde e o jardim seco: coordenadas proporcionais à largura da tela.
    // As reações são lúdicas; não representam recomendações de rega.
    const targetRise = matildeOut ? 1 : 0;
    matildeRise = reduced
      ? targetRise
      : Math.max(0, Math.min(1, matildeRise + (matildeOut ? 1 : -1) * dt * 2.8));
    const mx = width * 0.28;
    blob(mx, 249, 30, 12, '#91714d', '#a98a60', '#755a3c');
    blob(mx, 247, 20, 7, '#2e2a20', null, null);
    rect(mx - 15, 243, 30, P, '#4a3f2e');
    if (matildeRise > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(mx - 26, 165, 65, 82);
      ctx.clip();
      const hop = reduced ? 0 : Math.sin(matildeRise * Math.PI) * 22;
      const my = 246 + (1 - matildeRise) * 65 - hop;
      rect(mx - 14, my - 18, 28, 23, '#987653');
      rect(mx - 12, my - 35, 23, 21, '#ad906b');
      rect(mx + 5, my - 35, 6, 21, '#987653');
      rect(mx - 10, my - 48, 6, 16, '#ad906b');
      rect(mx + 4, my - 50, 6, 18, '#ad906b');
      rect(mx - 8, my - 45, 2, 9, '#c98f78');
      rect(mx + 6, my - 47, 2, 11, '#c98f78');
      rect(mx - 7, my - 28, 3, 3, '#2f2823');
      rect(mx + 4, my - 28, 3, 3, '#2f2823');
      rect(mx - 7, my - 28, 1, 1, '#fff');
      rect(mx + 4, my - 28, 1, 1, '#fff');
      rect(mx - 1, my - 23, 3, 2, '#c48d8a');
      rect(mx - 6, my - 20, 12, 4, '#cdb08a');
      rect(mx + 2, my - 17, 18, 23, '#894f59');
      rect(mx + 2, my - 17, 2, 23, '#6a3843');
      rect(mx + 6, my - 13, 11, 2, '#eed6a5');
      rect(mx + 6, my - 8, 9, 2, '#eed6a5');
      rect(mx - 1, my - 11, 6, 5, '#ad906b');
      rect(mx - 16, my + 3, 14, 5, '#ad906b');
      rect(mx - 19, my - 6, 6, 6, '#efe6d6');
      ctx.restore();
      if (rabbitJoy > 0) {
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        const lx = Math.max(4, mx - 40),
          ly = Math.max(14, my - 56);
        ctx.fillStyle = '#fffbeecc';
        ctx.fillRect(lx - 4, ly - 12, ctx.measureText('Livro a salvo!').width + 8, 16);
        ctx.fillStyle = '#554338';
        ctx.fillText('Livro a salvo!', lx, ly);
      }
    }
    for (const dx of [-27, -21, 18, 24]) rect(mx + dx, 237 + (dx % 2 ? P : 0), P, 9, '#6c8f4f');
    // Canteiro do cacto ou da flor-de-maio.
    const sx = width * 0.76,
      sy = 205,
      k = biomeKey();
    let flowerY = sy - 66;
    if (k === 'caatinga') {
      // mandacaru com gomos
      rect(sx - 5, sy - 64, 10, 54, '#4f825b');
      rect(sx - 2, sy - 64, P, 54, '#87af7c');
      rect(sx + 3, sy - 64, 2, 54, '#3c6a47');
      rect(sx - 21, sy - 42, 16, 6, '#4f825b');
      rect(sx - 21, sy - 54, 7, 18, '#4f825b');
      rect(sx - 19, sy - 54, 2, 18, '#87af7c');
      rect(sx + 5, sy - 34, 16, 6, '#4f825b');
      rect(sx + 15, sy - 46, 7, 18, '#4f825b');
      rect(sx + 17, sy - 46, 2, 18, '#87af7c');
      for (let i = 0; i < 9; i++) rect(sx + (i % 2 ? 6 : -7), sy - 60 + i * 6, 1, 1, '#f4ecc4');
    } else if (k === 'cerrado') {
      // cacto do campo rupestre entre pedras
      blob(sx - 14, sy - 6, 12, 8, '#a39b8a', '#c0b8a6', '#857e70');
      blob(sx + 16, sy - 5, 10, 7, '#a39b8a', '#c0b8a6', '#857e70');
      blob(sx, sy - 20, 16, 20, '#507651', '#6f9468', '#3c5c3e');
      for (const o of [-9, -3, 3, 9]) rect(sx + o, sy - 36, 1, 30, '#79a06e');
      for (let i = 0; i < 8; i++) rect(sx - 12 + i * 3, sy - 38 + (i % 3) * 9, 1, 1, '#efe6c2');
      flowerY = sy - 39;
    } else {
      // flor-de-maio pendente em vaso
      rect(sx - 20, sy - 42, 40, 4, '#76533c');
      rect(sx - 20, sy - 42, 40, 1, '#9a7253');
      for (const o of [-14, -7, 0, 7, 14]) {
        const len = 3 + Math.abs(o) / 4;
        for (let s = 0; s < len; s++) {
          rect(sx + o + (s % 2 ? 2 : 0), sy - 38 + s * 5, 5, 4, s % 2 ? '#729b65' : '#527d53');
          rect(sx + o + (s % 2 ? 2 : 0), sy - 38 + s * 5, 1, 4, '#3c6440');
        }
      }
      flowerY = sy - 15;
    }
    // Caixa de madeira com tábuas.
    rect(sx - 47, sy - 15, 94, 29, '#8b6a48');
    rect(sx - 44, sy - 12, 88, 23, '#b58f61');
    rect(sx - 44, sy - 12, 88, 4, '#5f4a33');
    for (let i = 0; i < 3; i++) rect(sx - 44, sy - 3 + i * 7, 88, 1, '#93714c');
    for (const nx of [-41, 38])
      for (let i = 0; i < 3; i++) rect(sx + nx, sy - 6 + i * 7, 2, 2, '#5c4734');
    const fr = 2 + desertBloom * 7;
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      rect(
        sx + Math.cos(a) * fr * 0.7 - 2 - desertBloom,
        flowerY + Math.sin(a) * fr * 0.55 - 2 - desertBloom,
        4 + desertBloom * 3,
        4 + desertBloom * 3,
        landscape.flower
      );
    }
    rect(sx - 2, flowerY - 2, 5, 5, '#f4d47f');
    for (const bx of [-30, 26]) {
      // bromélias em pixel
      for (let j = 0; j < 5; j++) {
        const a = -Math.PI / 2 + (j - 2) * 0.55;
        for (let s = 1; s < 6; s++)
          rect(
            sx + bx + Math.cos(a) * s * 3 - 1,
            sy + 4 + Math.sin(a) * s * 3,
            P,
            P,
            s < 3 ? '#4f7a40' : '#6f9e55'
          );
      }
      rect(sx + bx - 2, sy - 1, 5, 5, '#d9533e');
      rect(sx + bx - 1, sy - 1, 2, 2, '#f08a6c');
    }
    // Flores do canteiro (crescem quando regadas).
    for (let i = 0; i < 7; i++) {
      const x = Math.round(width * (0.25 + i * 0.035)),
        y = 307 - (i % 2) * 13,
        h = Math.round(12 + bloom * 15);
      rect(x, y - h, 3, h, '#487c48');
      rect(x - 6, y - 9, 6, 3, '#669450');
      rect(x + 3, y - 14, 6, 3, '#5c8a4b');
      const color = ['#fff3c9', '#f4d47f', '#e0563f'][i % 3],
        s = Math.round(4 + bloom * 2);
      rect(x + 1 - s - 2, y - h - s / 2, s, s, color);
      rect(x + 3, y - h - s / 2, s, s, color);
      rect(x + 1 - s / 2, y - h - s - 2, s, s, color);
      rect(x + 1 - s / 2, y - h + 2, s, s, color);
      rect(x - 1, y - h - 1, 5, 5, i % 3 === 2 ? '#f7d35a' : '#c98d2e');
    }
    // Rede entre dois mourões e mesa de café: substituem as crianças da versão anterior.
    {
      const x1 = Math.round(width * 0.52),
        x2 = Math.round(width * 0.66),
        mid = (x1 + x2) / 2,
        half = (x2 - x1) / 2 - 8;
      const swing = reduced ? 0 : Math.sin(t * 1.2) * joy * 5;
      for (const x of [x1, x2]) {
        rect(x - 4, 205, 8, 82, '#7d5a3a');
        rect(x - 4, 205, 3, 82, '#9b7650');
        rect(x - 7, 201, 14, 5, '#6a4a31');
        ctx.globalAlpha = 0.22;
        rect(x - 8, 286, 18, 3, '#2a2a1e');
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = '#c9a77a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1 + 4, 214);
      ctx.lineTo(x1 + 10, 228 + swing * 0.3);
      ctx.moveTo(x2 - 4, 214);
      ctx.lineTo(x2 - 10, 228 + swing * 0.3);
      ctx.stroke();
      const cores = ['#e8c289', '#d0694f', '#f4e5b6', '#4f8fa8'];
      for (let x = x1 + 10; x <= x2 - 13; x += 3) {
        const k = 1 - ((x + 1.5 - mid) / half) ** 2,
          y = Math.round(228 + Math.max(0, k) * 20 + swing * Math.max(0, k));
        rect(x, y, 3, 3, cores[Math.floor((x - x1) / 6) % 4]);
        rect(x, y + 3, 3, 3, cores[(Math.floor((x - x1) / 6) + 1) % 4]);
        rect(x, y + 6, 3, 2, '#b0764f');
      }
      rect(x1 + 12, 226 + swing * 0.2, 14, 6, '#fff3d2');
      rect(x1 + 12, 226 + swing * 0.2, 14, 2, '#ffffff');
      ctx.globalAlpha = 0.18;
      rect(x1 + 14, 262, x2 - x1 - 28, 4, '#2a2a1e');
      ctx.globalAlpha = 1;
    }
    {
      const cx = Math.round(width * 0.45);
      ctx.globalAlpha = 0.22;
      rect(cx - 26, 286, 52, 3, '#2a2a1e');
      ctx.globalAlpha = 1;
      rect(cx - 24, 258, 48, 6, '#9a6b45');
      rect(cx - 24, 258, 48, 2, '#b98a5c');
      rect(cx - 20, 264, 4, 22, '#7a5236');
      rect(cx + 16, 264, 4, 22, '#7a5236');
      rect(cx - 24, 256, 48, 3, '#f3ead6');
      for (let i = 0; i < 8; i++) rect(cx - 24 + i * 6, 256, 3, 3, '#d0694f');
      rect(cx - 18, 248, 8, 8, '#f3ead6');
      rect(cx - 10, 250, 3, 4, '#f3ead6');
      rect(cx - 17, 248, 6, 2, '#6b3f22');
      rect(cx - 4, 246, 8, 10, '#f3ead6');
      rect(cx + 4, 248, 3, 4, '#f3ead6');
      rect(cx - 3, 246, 6, 2, '#6b3f22');
      rect(cx + 9, 240, 11, 16, '#c0453a');
      rect(cx + 10, 240, 4, 16, '#d9665a');
      rect(cx + 11, 236, 7, 4, '#8f2f27');
      rect(cx + 20, 244, 5, 3, '#c0453a');
      rect(cx - 36, 270, 10, 4, '#9a6b45');
      rect(cx - 34, 274, 2, 12, '#7a5236');
      rect(cx - 30, 274, 2, 12, '#7a5236');
      rect(cx + 26, 270, 10, 4, '#9a6b45');
      rect(cx + 28, 274, 2, 12, '#7a5236');
      rect(cx + 32, 274, 2, 12, '#7a5236');
      const vap = reduced ? 0 : now / 500;
      for (let i = 0; i < 3; i++) {
        const ph = (vap + i / 3) % 1;
        ctx.globalAlpha = (0.25 + steam * 0.5) * (1 - ph);
        rect(cx - 15 + Math.round(Math.sin((ph + i) * 6) * 2), 244 - ph * 18, 2, 3, '#ffffff');
        rect(cx + 13 + Math.round(Math.cos((ph + i) * 6) * 2), 232 - ph * 16, 2, 3, '#ffffff');
      }
      ctx.globalAlpha = 1;
    }
    // Semente do bioma: brota quando é regada.
    {
      const sx = Math.round(width * 0.7),
        sy = 304;
      ctx.globalAlpha = 0.22;
      rect(sx - 12, 311, 24, P, '#2a2a1e');
      ctx.globalAlpha = 1;
      blob(sx, 309, 12, 4, '#7a5a3a', '#94704f', null);
      rect(sx - 5, 300, 10, 7, landscape.semCor);
      rect(sx - 3, 299, 6, 2, landscape.semCor);
      rect(sx - 3, 301, 3, 2, '#ffffff55');
      if (sprout > 0) {
        const h = Math.round(4 + sprout * 22);
        rect(sx - 1, 300 - h, 3, h, '#4f8a4c');
        rect(sx - 8, 300 - h + 2, 7, 4, '#6fa070');
        rect(sx + 2, 300 - h - 2, 7, 4, '#6fa070');
        if (sprout > 0.8) {
          rect(sx - 4, 300 - h - 8, 4, 5, '#86bd72');
          rect(sx + 1, 300 - h - 10, 4, 5, '#86bd72');
        }
      }
    }
    // Orquídea presa ao tronco da árvore da esquerda.
    {
      const ox = Math.round(width * 0.14) + 8,
        oy = 196;
      rect(ox - 2, oy, 8, 3, '#5f9a5a');
      rect(ox + 4, oy - 2, 6, 3, '#4f8a4c');
      rect(ox - 6, oy + 2, 6, 2, '#4f8a4c');
      const c = landscape.orqCor;
      rect(ox, oy - 8, 4, 4, c);
      rect(ox + 5, oy - 7, 4, 4, c);
      rect(ox + 2, oy - 11, 4, 4, c);
      rect(ox + 3, oy - 6, 2, 2, '#fff2bd');
      rect(ox + 6, oy - 14, 3, 3, c);
    }
    // Bichos do bioma: só observar; se a água chega perto, eles se afastam com calma.
    landscape.bichos.forEach((b, i) => {
      const bx = Math.round(width * b.x + afasta[i] * 40),
        by = b.y + (reduced ? 0 : Math.round(Math.sin(t * 0.8 + i * 2) * 1.5));
      bicho(b.tipo, bx, by, t);
    });
    afasta = afasta.map((v) => Math.max(0, v - dt * 0.15));
    // Cesto de palha.
    const cx = width * 0.22;
    rect(cx, 321, 27, 15, '#a5743f');
    for (let i = 0; i < 3; i++) rect(cx, 323 + i * 4, 27, 1, '#c99a5e');
    for (let i = 0; i < 5; i++) rect(cx + 2 + i * 6, 321, 1, 15, '#7d552c');
    rect(cx - 2, 319, 31, 4, '#d6a668');
    rect(cx + 3, 311, P, 9, '#8f6435');
    rect(cx + 21, 311, P, 9, '#8f6435');
    rect(cx + 3, 310, 21, P, '#8f6435');
    for (let i = 0; i < Math.min(harvest, 4); i++)
      blob(cx + 5 + i * 6, 318 - (i % 2) * 4, 4, 4, landscape.color, null, null);
    // Reações à água dependem do tempo decorrido, não da taxa de quadros.
    if (running) {
      if (matildeOut && Math.abs(aim.x - width * 0.28) < 23 && aim.y > 185 && aim.y < 255) {
        rabbitJoy = 1;
        discover('matilde');
        note('Matilde abraça o livro e deixa só as patinhas na chuva!');
      }
      if (Math.abs(aim.x - width * 0.76) < 48 && aim.y > 155 && aim.y < 220) {
        desertBloom = Math.min(1, desertBloom + dt * 0.7);
        if (desertBloom >= 1) discover('desert');
        note('Uma flor abriu no cacto do cenário!');
      }
      if (Math.abs(aim.x - width * 0.38) < width * 0.15 && aim.y > 265) {
        bloom = Math.min(1, bloom + dt * 0.6);
        if (bloom >= 1) discover('flowers');
        note('As flores do canteiro se abriram!');
      }
      if (Math.abs(aim.x - width * 0.14) < 45 && aim.y < 215) {
        treeWet = 1;
        discover('tree');
        note('Folhas fresquinhas! Toque nos frutos para colher.');
      }
      if (Math.abs(aim.x - width * 0.45) < 26 && aim.y > 235 && aim.y < 285) {
        steam = 1;
        discover('cafe');
        note('Ops, respingou na mesa do café! A xícara ficou a salvo.');
      }
      if (Math.abs(aim.x - width * 0.59) < width * 0.07 && aim.y > 210 && aim.y < 275) {
        joy = 1;
        discover('rede');
        note('A rede balança com o jato de água!');
      }
      if (Math.hypot(aim.x - width * 0.7, aim.y - 302) < 26) {
        sprout = Math.min(1, sprout + dt * 0.5);
        if (sprout >= 1) {
          discover('semente');
          note('A semente de ' + landscape.semente.toLowerCase() + ' brotou!');
        }
      }
      landscape.bichos.forEach((b, i) => {
        if (Math.hypot(aim.x - (width * b.x + afasta[i] * 40), aim.y - b.y) < 40) {
          afasta[i] = Math.min(1.5, afasta[i] + dt * 1.2);
          note(
            'Melhor não molhar os bichos: ' +
              (apelido(b) || b.nome.toLowerCase()) +
              ' se afasta devagar.'
          );
        }
      });
    }
    if (treeWet > 0) {
      for (const [dx, dy] of [
        [-20, 165],
        [23, 177],
        [-4, 186],
      ])
        rect(width * 0.14 + dx, dy, P, P * 2, '#bdebf2');
    }
    rabbitJoy = Math.max(0, rabbitJoy - dt * 0.3);
    joy = Math.max(0, joy - dt * 0.3);
    steam = Math.max(0, steam - dt * 0.25);
    bounce = Math.max(0, bounce - dt * 0.25);
    treeWet = Math.max(0, treeWet - dt * 0.2);
  }
  // Torneira de metal num poste de madeira, com a mangueira enrolada no chão.
  function faucet() {
    const b = height;
    ctx.save();
    ctx.translate(9, b - 26);
    ctx.scale(0.7, 0.7);
    ctx.translate(-9, -(b - 26));
    rect(9, b - 80, 12, 48, '#8a6a4c');
    rect(9, b - 80, P, 48, '#a8875f');
    rect(18, b - 80, P, 48, '#6c5139');
    rect(9, b - 82, 12, P, '#6c5139');
    rect(21, b - 72, 6, 24, '#8e9ea3');
    rect(21, b - 72, 2, 24, '#c7d3d6');
    rect(21, b - 50, 10, 6, '#8e9ea3');
    rect(21, b - 50, 10, 2, '#c7d3d6');
    rect(28, b - 47, 4, 5, '#6f7e83');
    const handle = running ? '#4fa3c7' : '#c85f5f';
    rect(17, b - 76, 14, P, handle);
    rect(22, b - 80, 4, 8, handle);
    rect(22, b - 80, 4, P, '#ffffff55');
    ctx.strokeStyle = '#3f8a4d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(30, b - 42);
    ctx.quadraticCurveTo(44, b - 34, 34, b - 30);
    ctx.stroke();
    for (const [cx, cy, rx] of [
      [30, b - 26, 16],
      [34, b - 23, 13],
    ]) {
      ctx.strokeStyle = '#3f8a4d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 4, 0, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = '#6dbb6f';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 1, rx, 4, 0, Math.PI, 2 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  function audioLevel() {
    if (gain) gain.gain.setTargetAtTime(running && audible ? 0.055 : 0, audio.currentTime, 0.15);
  }
  function labels() {
    tap.textContent = running ? 'Fechar a torneira' : 'Abrir a torneira';
    tap.setAttribute('aria-pressed', String(running));
    sound.textContent = audible ? 'Desligar som' : 'Ligar som';
    sound.setAttribute('aria-pressed', String(audible));
    status.textContent =
      (running ? 'Torneira aberta' : 'Torneira fechada') +
      ' · ' +
      (audible ? 'som ligado' : 'som desligado');
    audioLevel();
  }
  // ===== TAMANHO, BIOMA E LAÇO DE ANIMAÇÃO =====
  /** Ajusta o canvas ao tamanho da tela, sem borrar os pixels. */
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = 350;
    canvas.width = Math.round(width * ratio);
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    aim.x = Math.min(aim.x, width - 15);
    if (!frame) draw(performance.now());
  }
  const sceneColors = { sky: '#d4ece5', ground: '#88ad73', light: '#f8df90', night: false };
  document.addEventListener('sitio-ambiente', () => {
    const root = document.documentElement,
      styles = getComputedStyle(root);
    landscape = landscapes[root.dataset.biome] || landscapes.mata;
    for (const [kind, text] of Object.entries({
      tree: landscape.tree,
      fruit: landscape.fruit,
      desert: landscape.cactus,
      semente: landscape.semente,
      orquidea: landscape.orquidea,
      florifera: landscape.florifera,
      bicho0: nomeComApelido(landscape.bichos[0].nome),
      bicho1: nomeComApelido(landscape.bichos[1].nome),
    })) {
      HOT[kind] = text;
      FOUND[kind][1] = text;
      document.querySelector('#found-' + kind + ' .found-name').textContent =
        FOUND[kind].join(' ') + ' ';
    }
    // Nas dicas desenhadas no quintal, o apelido basta (cabe melhor no desenho).
    landscape.bichos.forEach((b, i) => {
      if (apelido(b)) HOT['bicho' + i] = apelido(b);
    });
    document.querySelector('[data-garden="tree"]').textContent =
      'Refrescar ' + landscape.tree.toLowerCase();
    document.querySelector('[data-garden="fruit"]').textContent =
      'Colher ' + landscape.fruit.toLowerCase();
    document.querySelector('[data-garden="desert"]').textContent =
      'Visitar ' + landscape.cactus.toLowerCase();
    document.querySelector('[data-garden="semente"]').textContent =
      'Ver a semente de ' + landscape.semente.toLowerCase();
    document.querySelector('[data-garden="orquidea"]').textContent =
      'Ver a ' + landscape.orquidea.toLowerCase();
    document.querySelector('[data-garden="florifera"]').textContent =
      'Ver o ' + landscape.florifera.toLowerCase();
    const observar = (b) => (apelido(b) ? nomeComApelido(b.nome) : b.nome.toLowerCase());
    document.querySelector('[data-garden="bicho0"]').textContent =
      'Observar: ' + observar(landscape.bichos[0]);
    document.querySelector('[data-garden="bicho1"]').textContent =
      'Observar: ' + observar(landscape.bichos[1]);
    spots.bicho0 = [landscape.bichos[0].x, landscape.bichos[0].y];
    spots.bicho1 = [landscape.bichos[1].x, landscape.bichos[1].y];
    afasta = [0, 0];
    sceneColors.sky = styles.getPropertyValue('--garden-sky').trim();
    sceneColors.light = styles.getPropertyValue('--garden-sun').trim();
    sceneColors.night = root.dataset.mode === 'night';
    sceneColors.ground = sceneColors.night
      ? '#3b5443'
      : styles.getPropertyValue('--garden-ground').trim();
    if (!document.getElementById('quintal-da-matilde').hidden) start();
  });
  /**
   * Desenha um quadro. requestAnimationFrame chama esta função cerca de 60 vezes por
   * segundo enquanto a torneira está aberta; cada chamada move as gotas e repinta a cena.
   */
  function draw(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.04);
    last = now;
    ctx.clearRect(0, 0, width, height);
    background(now);
    rainbow = Math.max(0, Math.min(1, rainbow + (running ? dt : -dt * 0.65)));
    if (rainbow >= 0.99) discover('rainbow');
    const colors = ['#e99393', '#edb176', '#ead68a', '#91ba91', '#8fbcca', '#a79ac7'];
    ctx.save();
    ctx.globalAlpha = rainbow * 0.65;
    ctx.lineWidth = 9;
    colors.forEach((color, i) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(width * 0.6, height - 20, Math.min(width * 0.39, 210) - i * 9, Math.PI, 2 * Math.PI);
      ctx.stroke();
    });
    ctx.restore();
    scenery(now, dt);
    faucet();
    if (sceneColors.night) {
      // escurece a cena e devolve o brilho à lua e às estrelas
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#7d8cc4';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      nightSky();
    }
    if (running) {
      const ox = 25,
        oy = height - 41;
      ctx.strokeStyle = '#75bfd4';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + 45, aim.y - 65, aim.x, aim.y);
      ctx.stroke();
      ctx.strokeStyle = '#e9ffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.save();
      for (let k = 0; k < 2; k++) {
        const ph = reduced ? 0.5 : (now / 450 + k * 0.5) % 1,
          r = 6 + ph * 20;
        ctx.globalAlpha = (1 - ph) * 0.85;
        ctx.strokeStyle = '#e9ffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(aim.x, aim.y + 4, r, r * 0.4, 0, 0, 7);
        ctx.stroke();
      }
      ctx.restore();
      if (!reduced)
        for (let i = 0; i < 3; i++)
          drops.push({
            x: aim.x,
            y: aim.y,
            vx: (Math.random() - 0.5) * 140,
            vy: Math.random() * -110,
            life: 1,
          });
    }
    drops = drops.filter((d) => d.life > 0);
    for (const d of drops) {
      d.life -= dt * 0.8;
      d.vy += dt * 170;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      ctx.fillStyle = 'rgba(71,152,184,' + Math.max(0, d.life * 0.6) + ')';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    overlay(now);
    if (
      running ||
      hints.on ||
      drops.length ||
      rainbow > 0 ||
      joy > 0 ||
      steam > 0 ||
      bounce > 0 ||
      treeWet > 0 ||
      rabbitJoy > 0 ||
      matildeRise !== (matildeOut ? 1 : 0)
    )
      frame = requestAnimationFrame(draw);
  }
  /** Abre a torneira e começa a animação. */
  function start() {
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  const controles = document.getElementById('jogo-controles'),
    comecar = document.getElementById('comecar-jogo');
  /** Mostra os controles do jogo (eles começam escondidos, com o quintal calmo). */
  function comecarJogo() {
    controles.hidden = false;
    comecar.hidden = true;
    if (!running) {
      running = true;
      labels();
      start();
    }
  }
  comecar.onclick = () => {
    comecarJogo();
    tap.focus({ preventScroll: true });
  };
  tap.onclick = () => {
    controles.hidden = false;
    comecar.hidden = true;
    running = !running;
    labels();
    start();
  };
  addEventListener('hashchange', () => {
    if (['#banho-de-mangueira', '#banho'].includes(location.hash)) comecarJogo();
  });
  if (['#banho-de-mangueira', '#banho'].includes(location.hash)) setTimeout(comecarJogo, 300);
  sound.onclick = async () => {
    if (audible) {
      audible = false;
      labels();
      return;
    }
    try {
      if (!audio) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw Error();
        audio = new Audio();
        gain = audio.createGain();
        gain.gain.value = 0;
        const filter = audio.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1800;
        const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
          data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(audio.destination);
        source.start();
      }
      await audio.resume();
      audible = true;
      labels();
    } catch {
      audible = false;
      labels();
      status.textContent += ' · áudio indisponível neste navegador';
    }
  };
  // ===== CONTROLES: MOUSE, TOQUE E TECLADO =====
  /** Converte a posição do toque ou do mouse em coordenadas do canvas. */
  function point(e) {
    const box = canvas.getBoundingClientRect();
    aim = {
      x: Math.max(10, Math.min(width - 10, e.clientX - box.left)),
      y: Math.max(15, Math.min(height - 40, e.clientY - box.top)),
    };
    hints.aimed = true;
    canvas.style.cursor = hotspot() ? 'pointer' : 'crosshair';
    start();
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    point(e);
    activatePoint();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' || e.buttons) point(e);
  });
  function activatePoint() {
    const k = hotspot();
    if (k === 'tap') {
      if (controles.hidden) comecarJogo();
      else tap.click();
    } else if (k) interact(k);
  }
  // Setas movem a mira; Enter ou Espaço molham o ponto mirado.
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activatePoint();
      return;
    }
    const moves = {
      ArrowLeft: [-15, 0],
      ArrowRight: [15, 0],
      ArrowUp: [0, -15],
      ArrowDown: [0, 15],
    };
    if (!moves[e.key]) return;
    e.preventDefault();
    hints.aimed = true;
    aim.x = Math.max(10, Math.min(width - 10, aim.x + moves[e.key][0]));
    aim.y = Math.max(15, Math.min(height - 40, aim.y + moves[e.key][1]));
  });
  /** Fecha a torneira e para a animação (também ao sair do Quintal ou trocar de aba). */
  function stop() {
    hints.on = false;
    setHintBtn();
    running = false;
    labels();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    drops = [];
    rainbow = 0;
    joy = 0;
    steam = 0;
    bounce = 0;
    treeWet = 0;
    rabbitJoy = 0;
    matildeRise = matildeOut ? 1 : 0;
    draw(performance.now());
  }
  addEventListener('hashchange', () => {
    if (!['#quintal-da-matilde', '#banho-de-mangueira', '#banho'].includes(location.hash)) stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  new ResizeObserver(resize).observe(canvas);
  labels();
}
