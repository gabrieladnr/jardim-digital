/**
 * Jogo Banho de Mangueira
 * -----------------------
 * Liga as partes do jogo do Quintal da Matilde: o estado compartilhado, os controles
 * (mouse, toque, teclado e os botões de Brincadeiras), a física das gotas, as
 * descobertas e avisos, e o laço de animação. O som só liga por escolha da pessoa.
 *
 * As outras partes ficam em módulos vizinhos de js/jogo/:
 * - paisagens.js: nomes, cores e bichos de cada bioma, pontos do quintal e descobertas;
 * - pincel.js: as peças básicas da pixel art;
 * - cenario.js: céu, chão, árvores, bichos e torneira;
 * - quintal.js: rede, café, plantas, Matilde e as reações à água;
 * - som.js: o chiado da água, feito com a Web Audio API.
 */

import { apelidos, nomeComApelido } from '../dados/especies.js';
import { landscapes, spots, FOUND, HOT } from './paisagens.js';
import { criarPincel } from './pincel.js';
import { criarCenario } from './cenario.js';
import { criarQuintal } from './quintal.js';
import { criarSomDaAgua } from './som.js';
import { registrarAchado, foiAchado } from '../especies/achados.js';

export function iniciarBanhoDeMangueira() {
  // ===== ESTADO DO JOGO =====
  // Estado que o desenho (cenario.js) e os controles (este arquivo) compartilham.
  // Fica num objeto só para que os dois módulos vejam sempre os mesmos valores.
  const estado = {
    running: false,
    width: 600,
    height: 350,
    aim: { x: 330, y: 120 },
    steam: 0,
    sprout: 0,
    afasta: [0, 0],
    bloom: 0,
    harvest: 0,
    joy: 0,
    bounce: 0,
    treeWet: 0,
    rabbitJoy: 0,
    desertBloom: 0,
    matildeOut: false,
    matildeRise: 0,
    landscape: landscapes[document.documentElement.dataset.biome] || landscapes.mata,
  };
  // <canvas> é uma área de desenho; ctx (contexto 2D) é o "pincel" usado para pintar nela.
  // As variáveis com let mudam a cada quadro da animação; as com const ficam fixas.
  const canvas = document.getElementById('water-canvas'),
    ctx = canvas.getContext('2d');
  const tap = document.getElementById('tap'),
    sound = document.getElementById('water-sound'),
    status = document.getElementById('water-status');
  let audible = false,
    frame = 0,
    last = 0,
    rainbow = 0;
  let drops = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const discovery = document.getElementById('garden-discovery');

  let lastNote = '';
  const found = new Set(),
    hints = { on: false, aimed: false },
    // O total é o tamanho da lista de descobertas (antes era 14 fixo, com 13 itens na lista).
    TOTAL = Object.keys(FOUND).length;
  // Nome curto para as dicas do desenho e os avisos: o apelido, se o bicho tiver um.
  const apelido = (b) => apelidos[b.nome]?.[0];
  const foundList = document.getElementById('found-list'),
    hintBtn = document.getElementById('hint-btn');
  document.getElementById('found-bar').max = TOTAL;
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
  /**
   * A chave da descoberta no registro de achados: o nome científico, quando é uma espécie
   * do mapa (árvore, cacto, orquídea, semente, florífera, bichos, Matilde), ou
   * "jogo:<id>" para o resto (fruto, flores do canteiro, arco-íris, rede, café).
   */
  const chaveDoAchado = (id) => estado.landscape.especies[id] || 'jogo:' + id;
  // ===== DESCRIÇÃO EM TEXTO (#100) =====
  // Quem não enxerga o desenho ouve, ao chegar nele, o que há no quintal e onde,
  // e, ao mirar com as setas, em que ponto a mira está.
  const cena = document.getElementById('jogo-cena'),
    mira = document.getElementById('jogo-mira');
  let ultimaMira = '';
  /** Nome de um ponto do quintal para ler em voz alta. */
  const nomeDoPonto = (id) => (id === 'tap' ? 'Torneira' : FOUND[id][1]);
  /** Escreve a descrição da cena: cada ponto, da esquerda para a direita, e se já foi achado. */
  function descreverCena() {
    const lado = (x) => (x < 0.33 ? 'à esquerda' : x < 0.66 ? 'no meio' : 'à direita');
    const pontos = Object.entries(spots)
      .sort(([, a], [, b]) => a[0] - b[0])
      .map(
        ([id, [x]]) => `${nomeDoPonto(id)} (${lado(x)}${found.has(id) ? ', já descoberto' : ''})`
      );
    cena.textContent =
      'No quintal: torneira (no canto de baixo, à esquerda); ' + pontos.join('; ') + '.';
  }
  /** Diz onde a mira está, só quando ela muda de ponto (para não repetir a cada tecla). */
  function anunciarMira(id) {
    const chave = id || 'nada';
    if (chave === ultimaMira) return;
    ultimaMira = chave;
    mira.textContent = id
      ? `Mira: ${nomeDoPonto(id)}. Enter para interagir.`
      : 'Mira: nenhum ponto aqui.';
  }
  /** Pinta um item do painel como descoberto e atualiza a contagem (sem aviso). */
  function marcar(id) {
    found.add(id);
    const li = document.getElementById('found-' + id);
    li.classList.add('on');
    li.querySelector('.sr').textContent = '(descoberto)';
    document.getElementById('found-count').textContent =
      'Descobertas: ' + found.size + ' de ' + TOTAL;
    document.getElementById('found-bar').value = found.size;
    descreverCena();
  }
  /**
   * Monta o painel com o que já foi achado neste bioma (#76): cada bioma tem as próprias
   * descobertas, guardadas no navegador, e o painel muda quando o bioma muda.
   */
  function restaurarDescobertas() {
    found.clear();
    for (const li of foundList.children) {
      li.classList.remove('on');
      li.querySelector('.sr').textContent = '(ainda não descoberto)';
    }
    for (const id of Object.keys(FOUND)) if (foiAchado(chaveDoAchado(id))) marcar(id);
    descreverCena();
    document.getElementById('found-count').textContent =
      'Descobertas: ' + found.size + ' de ' + TOTAL;
    document.getElementById('found-bar').value = found.size;
  }
  /** Marca uma descoberta no painel, guarda no registro de achados e anuncia o total. */
  function discover(id) {
    if (!id || found.has(id)) return;
    marcar(id);
    registrarAchado(chaveDoAchado(id));
    toast(
      found.size === TOTAL
        ? '🎉 Quintal completo! Você descobriu tudo.'
        : '✨ Descoberta: ' + FOUND[id][1] + '!'
    );
  }
  restaurarDescobertas();
  function setHintBtn() {
    hintBtn.setAttribute('aria-pressed', String(hints.on));
    hintBtn.textContent = hints.on ? 'Esconder dicas' : 'Mostrar dicas';
  }
  hintBtn.onclick = () => {
    hints.on = !hints.on;
    setHintBtn();
    start();
  };
  /** Descobre qual ponto do quintal está sob a mira (para dar dicas). */
  function hotspot() {
    if (estado.aim.x < 42 && estado.aim.y > estado.height - 72) return 'tap';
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
          estado.aim.x -
            pos[0] * estado.width -
            (kind === 'bicho0'
              ? estado.afasta[0] * 40
              : kind === 'bicho1'
                ? estado.afasta[1] * 40
                : 0),
          estado.aim.y - pos[1]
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
    if (!estado.running && (hints.aimed || hints.on)) {
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(estado.aim.x, estado.aim.y, 9, 0, 7);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(45,70,80,.7)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(estado.aim.x, estado.aim.y, 9, 0, 7);
      ctx.stroke();
    }
    if (hints.on) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      const all = Object.assign({}, HOT);
      const pts = Object.entries(spots).map(([k, p]) => [k, p[0] * estado.width, p[1], HOT[k]]);
      pts.push(['tap', 20, estado.height - 44, 'Mangueira']);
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
          lx = Math.max(w / 2 + 2, Math.min(estado.width - w / 2 - 2, x)),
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
      discovery.textContent = message + ' · Frutos colhidos: ' + estado.harvest;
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
      florifera: ['florifera', estado.landscape.florOrdem],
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
      note(estado.landscape.semente + ': abra a torneira e regue a semente para ver o broto.');
    if (kind === 'orquidea') note(estado.landscape.orquidea + ' cresce presa ao tronco da árvore.');
    if (kind === 'florifera') note(estado.landscape.florifera + ' em flor no fundo do quintal.');
    if (kind === 'bicho0' || kind === 'bicho1') {
      const b = estado.landscape.bichos[kind === 'bicho0' ? 0 : 1];
      // Com apelido, a frase ganha vírgula: "Guaraná, o lobo-guará, passeia…".
      note(
        nomeComApelido(b.nome) +
          (apelido(b) ? ',' : '') +
          ' passeia pelo quintal. Observe de longe!'
      );
    }
    if (kind === 'cafe') {
      estado.steam = 1;
      note('Café passado na mesa do quintal. Sente um pouco!');
    }

    if (kind === 'matilde') {
      estado.matildeOut = !estado.matildeOut;
      estado.rabbitJoy = estado.matildeOut ? 1 : 0;
      if (estado.matildeOut) discover('matilde');
      const button = document.querySelector('[data-garden="matilde"]');
      button.textContent = estado.matildeOut ? 'Esconder Matilde' : 'Chamar Matilde da toca';
      button.setAttribute('aria-pressed', String(estado.matildeOut));
      note(
        estado.matildeOut
          ? 'Matilde pula para fora da toca com seu livro!'
          : 'Matilde voltou para a toca. Clique no buraco para chamá-la.'
      );
    }
    if (kind === 'desert') {
      note(estado.landscape.cactus + ' no canteiro. Abra a torneira para ver a flor.');
    }
    if (kind === 'fruit') {
      estado.harvest++;
      note(estado.landscape.fruit + ' na cesta!');
    }
    if (kind === 'rede') {
      estado.joy = 1;
      note('A rede balança devagar. Pode ficar um pouco.');
    }
    start();
  }
  // Os botões de Brincadeiras fazem o mesmo que mirar com a água: acessível sem mouse.
  document.querySelectorAll('[data-garden]').forEach(
    (button) =>
      (button.onclick = () => {
        const kind = button.dataset.garden;
        estado.aim = { x: spots[kind][0] * estado.width, y: spots[kind][1] };
        if (kind === 'flowers' || kind === 'tree') {
          if (!estado.running) {
            note('Abra a torneira para regar este cantinho.');
            return;
          }
        }
        interact(kind);
      })
  );
  // ===== DESENHO =====
  // O desenho fica em três módulos: pincel.js (peças básicas), cenario.js (céu, chão,
  // árvores, bichos e torneira) e quintal.js (rede, café, plantas e Matilde).
  // sceneColors guarda as cores do tema (lidas do CSS), usadas pelo desenho.
  const sceneColors = { sky: '#d4ece5', ground: '#88ad73', light: '#f8df90', night: false };
  const pincel = criarPincel(ctx);
  const { background, nightSky, tree, bicho, faucet } = criarCenario({
    ctx,
    estado,
    reduced,
    sceneColors,
    pincel,
  });
  const { scenery } = criarQuintal({
    ctx,
    estado,
    reduced,
    apelido,
    discover,
    note,
    pincel,
    tree,
    bicho,
  });
  const som = criarSomDaAgua();
  function audioLevel() {
    som.volume(estado.running && audible);
  }
  function labels() {
    tap.textContent = estado.running ? 'Fechar a torneira' : 'Abrir a torneira';
    tap.setAttribute('aria-pressed', String(estado.running));
    sound.textContent = audible ? 'Desligar som' : 'Ligar som';
    sound.setAttribute('aria-pressed', String(audible));
    status.textContent =
      (estado.running ? 'Torneira aberta' : 'Torneira fechada') +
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
    estado.width = box.width;
    estado.height = 350;
    canvas.width = Math.round(estado.width * ratio);
    canvas.height = estado.height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    estado.aim.x = Math.min(estado.aim.x, estado.width - 15);
    if (!frame) draw(performance.now());
  }
  /**
   * Põe no jogo o bioma e o modo escolhidos: paisagem, nomes do painel e dos botões.
   * Roda a cada troca de bioma e também logo que o jogo começa, porque o jogo é
   * carregado depois (#90) e pode ter perdido o primeiro aviso "sitio-ambiente".
   */
  function aplicarAmbiente() {
    const root = document.documentElement,
      styles = getComputedStyle(root);
    estado.landscape = landscapes[root.dataset.biome] || landscapes.mata;
    for (const [kind, text] of Object.entries({
      tree: estado.landscape.tree,
      fruit: estado.landscape.fruit,
      desert: estado.landscape.cactus,
      semente: estado.landscape.semente,
      orquidea: estado.landscape.orquidea,
      florifera: estado.landscape.florifera,
      bicho0: nomeComApelido(estado.landscape.bichos[0].nome),
      bicho1: nomeComApelido(estado.landscape.bichos[1].nome),
    })) {
      HOT[kind] = text;
      FOUND[kind][1] = text;
      document.querySelector('#found-' + kind + ' .found-name').textContent =
        FOUND[kind].join(' ') + ' ';
    }
    // Nas dicas desenhadas no quintal, o apelido basta (cabe melhor no desenho).
    estado.landscape.bichos.forEach((b, i) => {
      if (apelido(b)) HOT['bicho' + i] = apelido(b);
    });
    document.querySelector('[data-garden="tree"]').textContent =
      'Refrescar ' + estado.landscape.tree.toLowerCase();
    document.querySelector('[data-garden="fruit"]').textContent =
      'Colher ' + estado.landscape.fruit.toLowerCase();
    document.querySelector('[data-garden="desert"]').textContent =
      'Visitar ' + estado.landscape.cactus.toLowerCase();
    document.querySelector('[data-garden="semente"]').textContent =
      'Ver a semente de ' + estado.landscape.semente.toLowerCase();
    document.querySelector('[data-garden="orquidea"]').textContent =
      'Ver a ' + estado.landscape.orquidea.toLowerCase();
    document.querySelector('[data-garden="florifera"]').textContent =
      'Ver o ' + estado.landscape.florifera.toLowerCase();
    const observar = (b) => (apelido(b) ? nomeComApelido(b.nome) : b.nome.toLowerCase());
    document.querySelector('[data-garden="bicho0"]').textContent =
      'Observar: ' + observar(estado.landscape.bichos[0]);
    document.querySelector('[data-garden="bicho1"]').textContent =
      'Observar: ' + observar(estado.landscape.bichos[1]);
    spots.bicho0 = [estado.landscape.bichos[0].x, estado.landscape.bichos[0].y];
    spots.bicho1 = [estado.landscape.bichos[1].x, estado.landscape.bichos[1].y];
    estado.afasta = [0, 0];
    restaurarDescobertas();
    sceneColors.sky = styles.getPropertyValue('--garden-sky').trim();
    sceneColors.light = styles.getPropertyValue('--garden-sun').trim();
    sceneColors.night = root.dataset.mode === 'night';
    sceneColors.ground = sceneColors.night
      ? '#3b5443'
      : styles.getPropertyValue('--garden-ground').trim();
    if (!document.getElementById('quintal-da-matilde').hidden) start();
  }
  document.addEventListener('sitio-ambiente', aplicarAmbiente);
  /**
   * Desenha um quadro. requestAnimationFrame chama esta função cerca de 60 vezes por
   * segundo enquanto a torneira está aberta; cada chamada move as gotas e repinta a cena.
   */
  function draw(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.04);
    last = now;
    ctx.clearRect(0, 0, estado.width, estado.height);
    background(now);
    rainbow = Math.max(0, Math.min(1, rainbow + (estado.running ? dt : -dt * 0.65)));
    if (rainbow >= 0.99) discover('rainbow');
    const colors = ['#e99393', '#edb176', '#ead68a', '#91ba91', '#8fbcca', '#a79ac7'];
    ctx.save();
    ctx.globalAlpha = rainbow * 0.65;
    ctx.lineWidth = 9;
    colors.forEach((color, i) => {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.arc(
        estado.width * 0.6,
        estado.height - 20,
        Math.min(estado.width * 0.39, 210) - i * 9,
        Math.PI,
        2 * Math.PI
      );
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
      ctx.fillRect(0, 0, estado.width, estado.height);
      ctx.restore();
      nightSky();
    }
    if (estado.running) {
      const ox = 25,
        oy = estado.height - 41;
      ctx.strokeStyle = '#75bfd4';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ox + 45, estado.aim.y - 65, estado.aim.x, estado.aim.y);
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
        ctx.ellipse(estado.aim.x, estado.aim.y + 4, r, r * 0.4, 0, 0, 7);
        ctx.stroke();
      }
      ctx.restore();
      if (!reduced)
        for (let i = 0; i < 3; i++)
          drops.push({
            x: estado.aim.x,
            y: estado.aim.y,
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
      estado.running ||
      hints.on ||
      drops.length ||
      rainbow > 0 ||
      estado.joy > 0 ||
      estado.steam > 0 ||
      estado.bounce > 0 ||
      estado.treeWet > 0 ||
      estado.rabbitJoy > 0 ||
      estado.matildeRise !== (estado.matildeOut ? 1 : 0)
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
    if (!estado.running) {
      estado.running = true;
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
    estado.running = !estado.running;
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
      if (!(await som.ligar())) throw Error();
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
    estado.aim = {
      x: Math.max(10, Math.min(estado.width - 10, e.clientX - box.left)),
      y: Math.max(15, Math.min(estado.height - 40, e.clientY - box.top)),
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
    estado.aim.x = Math.max(10, Math.min(estado.width - 10, estado.aim.x + moves[e.key][0]));
    estado.aim.y = Math.max(15, Math.min(estado.height - 40, estado.aim.y + moves[e.key][1]));
    anunciarMira(hotspot());
  });
  /** Fecha a torneira e para a animação (também ao sair do Quintal ou trocar de aba). */
  function stop() {
    hints.on = false;
    setHintBtn();
    estado.running = false;
    labels();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    drops = [];
    rainbow = 0;
    estado.joy = 0;
    estado.steam = 0;
    estado.bounce = 0;
    estado.treeWet = 0;
    estado.rabbitJoy = 0;
    estado.matildeRise = estado.matildeOut ? 1 : 0;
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
  // O jogo é carregado só quando o Quintal aparece (#90): aplica já o bioma escolhido.
  aplicarAmbiente();
}
