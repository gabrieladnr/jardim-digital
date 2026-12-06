/**
 * Cenário do Banho de Mangueira
 * -----------------------------
 * O fundo e as peças grandes do desenho do jogo, no <canvas>: céu, morros e chão do
 * bioma, o céu noturno, as árvores, os bichos e a torneira. O quintal (rede, café,
 * plantas, Matilde) fica em js/jogo/quintal.js, e as peças básicas em js/jogo/pincel.js.
 *
 * `criarCenario()` recebe o contexto do canvas (ctx), o pincel e o `estado` que o jogo
 * compartilha (tamanho, mira, quem já floriu) e devolve as funções de desenho.
 */

import { palettes, biomeKey } from './paisagens.js';

/** Monta as funções de desenho do cenário. */
export function criarCenario({ ctx, estado, reduced, sceneColors, pincel }) {
  const { P, seed, rect, blob, speckle } = pincel;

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
    rect(0, 0, estado.width, b1, top);
    rect(0, b1, estado.width, b2 - b1, mid);
    rect(0, b2, estado.width, horizon - b2, low);
    for (const [y, c] of [
      [b1, top],
      [b2, mid],
    ])
      for (let x = 0; x < estado.width; x += P * 4) {
        rect(x, y, P, P, c);
        rect(x + P * 2, y + P * 2, P, P, c);
      }
    if (!night) {
      blob(estado.width - 55, 47, 24, 24, pal.sun, '#fff3c4', null);
      const drift = reduced ? 0 : ((now / 1000) * 6) % (estado.width + 160);
      for (const [cx, cy, s] of [
        [0.22, 46, 1],
        [0.55, 30, 0.8],
        [0.8, 86, 0.7],
      ]) {
        const x = ((cx * estado.width + drift) % (estado.width + 160)) - 80;
        blob(x, cy, 30 * s, 9, '#ffffff', null, '#e6eef0');
        blob(x - 14 * s, cy - 6, 15 * s, 8, '#ffffff', null, null);
        blob(x + 12 * s, cy - 4, 13 * s, 7, '#ffffff', null, null);
      }
    }
    // Paisagem distante de cada bioma.
    if (k === 'mata') {
      blob(estado.width * 0.25, horizon + 6, estado.width * 0.32, 48, pal.far, null, pal.farDark);
      blob(estado.width * 0.72, horizon + 6, estado.width * 0.36, 60, pal.farDark, pal.far, null);
      for (let i = 0; i < 16; i++) {
        const x = ((i + 0.5) * estado.width) / 16 + seed(i) * 18 - 9,
          r = 15 + seed(i + 40) * 10;
        blob(x, horizon - 4, r, r * 0.8, pal.canopy, pal.canopyLight, pal.canopyDark);
      }
      for (const fx of [0.36, 0.62, 0.98]) {
        const x = estado.width * fx; // árvores emergentes acima do dossel
        rect(x - P, horizon - 46, P * 2, 30, '#6e5c47');
        rect(x - P * 4, horizon - 40, P * 3, P, '#6e5c47');
        rect(x + P, horizon - 36, P * 3, P, '#6e5c47');
        blob(x, horizon - 54, 26, 13, pal.canopyDark, pal.canopy, null);
        blob(x - 14, horizon - 46, 13, 8, pal.canopy, pal.canopyLight, null);
        blob(x + 15, horizon - 44, 12, 7, pal.canopy, null, pal.canopyDark);
      }
    } else if (k === 'cerrado') {
      // Chapada de topo plano e campo aberto.
      rect(estado.width * 0.48, horizon - 34, estado.width * 0.34, 34, pal.far);
      rect(estado.width * 0.45, horizon - 22, estado.width * 0.42, 22, pal.far);
      rect(estado.width * 0.48, horizon - 34, estado.width * 0.34, P, '#d8ca98');
      rect(estado.width * 0.5, horizon - 28, estado.width * 0.3, P * 2, pal.farDark);
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.3) * estado.width) / 9 + seed(i + 7) * 30,
          h = 10 + seed(i + 9) * 12; // arvoretas tortas
        rect(x, horizon - h, P, h, '#6f5638');
        rect(x + P, horizon - h - P, P * 2, P, '#6f5638');
        blob(x + P, horizon - h - 5, 10 + seed(i) * 6, 6, pal.canopy, pal.canopyLight, null);
      }
      const cx = estado.width * 0.37;
      rect(cx - 6, horizon - 22, 12, 22, '#b98a58');
      rect(cx - 3, horizon - 28, 6, 6, '#b98a58');
      rect(cx - 6, horizon - 22, 3, 22, '#cf9f6a');
      rect(cx + 3, horizon - 14, 3, 14, '#9b7046'); // cupinzeiro
      for (let i = 0; i < 40; i++)
        rect(
          (i * 53 + seed(i) * 20) % estado.width,
          horizon - P * (1 + Math.floor(seed(i + 3) * 3)),
          P,
          P * (1 + Math.floor(seed(i + 3) * 3)),
          i % 2 ? pal.tuft : pal.tuftDark
        );
    } else {
      // Chapada, lajedo e arbustos secos da Caatinga.
      rect(0, horizon - 38, estado.width * 0.3, 38, pal.far);
      rect(0, horizon - 38, estado.width * 0.3, P, '#e2bf96');
      rect(estado.width * 0.3, horizon - 26, estado.width * 0.08, 26, pal.farDark);
      for (const [x, r] of [
        [0.46, 26],
        [0.53, 18],
        [0.63, 14],
      ])
        blob(estado.width * x, horizon, r, r * 0.7, '#b5ab9a', '#cdc4b2', '#968c7d');
      for (let i = 0; i < 11; i++) {
        const x = ((i + 0.5) * estado.width) / 11 + seed(i + 5) * 24,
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
        const x = estado.width * fx;
        rect(x, horizon - 24, P * 2, 24, '#5f8a5b');
        rect(x - 9, horizon - 15, 9, P, '#5f8a5b');
        rect(x - 9, horizon - 21, P, 9, '#5f8a5b');
        rect(x + P * 2, horizon - 12, 6, P, '#5f8a5b');
        rect(x + P * 2 + 3, horizon - 18, P, 9, '#5f8a5b');
      } // xique-xique
    }
    // Chão com textura e bordas em degraus.
    rect(0, horizon, estado.width, estado.height - horizon, pal.ground);
    rect(0, horizon, estado.width, 9, pal.groundFar);
    rect(0, 310, estado.width, estado.height - 310, pal.front);
    for (let x = 0; x < estado.width; x += P * 4)
      rect(x, 307 + (seed(x) > 0.5 ? 0 : P), P * 2, P, pal.front);
    for (let i = 0; i < 70; i++) {
      const x = Math.round((seed(i + 100) * estado.width) / P) * P,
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
      const x = Math.round((seed(i + 500) * estado.width) / P) * P,
        y = Math.round((6 + seed(i + 600) * 54) / P) * P;
      rect(x, y, i % 5 ? P / 1.5 : P, i % 5 ? P / 1.5 : P, i % 3 ? '#f4f0d8' : '#c9d6ff');
    }
    blob(estado.width - 55, 47, 22, 22, '#efedd6', '#fffbe8', '#d6d3b8');
    rect(estado.width - 62, 40, P * 2, P * 2, '#d2cfb3');
    rect(estado.width - 48, 52, P, P, '#d2cfb3');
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
          rect(fx - 6, fy - 3, 12, 6, estado.landscape.color);
          rect(fx - 3, fy - 5, 6, P, '#c3e08f');
          rect(fx - 6, fy + P, 12, P, '#7da54e');
          rect(fx - 1, fy - 9, P, 4, '#486a42');
        } else if (biomeKey() === 'cerrado') {
          blob(fx, fy, 7, 7, '#86a63b', '#b9cf6a', '#5f7d2a');
          rect(fx, fy - 10, P, 4, '#486a42');
        } else {
          blob(fx, fy, 6, 6, estado.landscape.color, '#eef08a', '#a9ad52');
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
  // Torneira de metal num poste de madeira, com a mangueira enrolada no chão.
  function faucet() {
    const b = estado.height;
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
    const handle = estado.running ? '#4fa3c7' : '#c85f5f';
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

  return { background, nightSky, tree, bicho, faucet };
}
