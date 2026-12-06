/**
 * Quintal do Banho de Mangueira
 * -----------------------------
 * Desenha, a cada quadro, tudo o que fica no quintal: rede, mesa do café, plantas
 * (flores, semente, orquídea, cacto), a Matilde e os bichos, com as reações à água.
 * Quando a água chega em algo, avisa o jogo com `discover()` (marca a descoberta) e
 * `note()` (mostra a frase). As árvores e os bichos vêm de js/jogo/cenario.js.
 */

import { biomeKey } from './paisagens.js';

/** Monta a função que desenha o quintal. */
export function criarQuintal({
  ctx,
  estado,
  reduced,
  apelido,
  discover,
  note,
  pincel,
  tree,
  bicho,
}) {
  const { P, rect, blob } = pincel;
  /** Desenha tudo o que fica no quintal: rede, mesa do café, plantas, Matilde e bichos. */
  function scenery(now, dt) {
    const t = reduced ? 0 : now / 350;
    tree('left', estado.width * 0.14);
    tree('right', estado.width * 0.9);
    // Matilde e o jardim seco: coordenadas proporcionais à largura da tela.
    // As reações são lúdicas; não representam recomendações de rega.
    const targetRise = estado.matildeOut ? 1 : 0;
    estado.matildeRise = reduced
      ? targetRise
      : Math.max(0, Math.min(1, estado.matildeRise + (estado.matildeOut ? 1 : -1) * dt * 2.8));
    const mx = estado.width * 0.28;
    blob(mx, 249, 30, 12, '#91714d', '#a98a60', '#755a3c');
    blob(mx, 247, 20, 7, '#2e2a20', null, null);
    rect(mx - 15, 243, 30, P, '#4a3f2e');
    if (estado.matildeRise > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(mx - 26, 165, 65, 82);
      ctx.clip();
      const hop = reduced ? 0 : Math.sin(estado.matildeRise * Math.PI) * 22;
      const my = 246 + (1 - estado.matildeRise) * 65 - hop;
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
      if (estado.rabbitJoy > 0) {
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
    const sx = estado.width * 0.76,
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
    const fr = 2 + estado.desertBloom * 7;
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      rect(
        sx + Math.cos(a) * fr * 0.7 - 2 - estado.desertBloom,
        flowerY + Math.sin(a) * fr * 0.55 - 2 - estado.desertBloom,
        4 + estado.desertBloom * 3,
        4 + estado.desertBloom * 3,
        estado.landscape.flower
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
      const x = Math.round(estado.width * (0.25 + i * 0.035)),
        y = 307 - (i % 2) * 13,
        h = Math.round(12 + estado.bloom * 15);
      rect(x, y - h, 3, h, '#487c48');
      rect(x - 6, y - 9, 6, 3, '#669450');
      rect(x + 3, y - 14, 6, 3, '#5c8a4b');
      const color = ['#fff3c9', '#f4d47f', '#e0563f'][i % 3],
        s = Math.round(4 + estado.bloom * 2);
      rect(x + 1 - s - 2, y - h - s / 2, s, s, color);
      rect(x + 3, y - h - s / 2, s, s, color);
      rect(x + 1 - s / 2, y - h - s - 2, s, s, color);
      rect(x + 1 - s / 2, y - h + 2, s, s, color);
      rect(x - 1, y - h - 1, 5, 5, i % 3 === 2 ? '#f7d35a' : '#c98d2e');
    }
    // Rede entre dois mourões e mesa de café: substituem as crianças da versão anterior.
    {
      const x1 = Math.round(estado.width * 0.52),
        x2 = Math.round(estado.width * 0.66),
        mid = (x1 + x2) / 2,
        half = (x2 - x1) / 2 - 8;
      const swing = reduced ? 0 : Math.sin(t * 1.2) * estado.joy * 5;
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
      const cx = Math.round(estado.width * 0.45);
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
        ctx.globalAlpha = (0.25 + estado.steam * 0.5) * (1 - ph);
        rect(cx - 15 + Math.round(Math.sin((ph + i) * 6) * 2), 244 - ph * 18, 2, 3, '#ffffff');
        rect(cx + 13 + Math.round(Math.cos((ph + i) * 6) * 2), 232 - ph * 16, 2, 3, '#ffffff');
      }
      ctx.globalAlpha = 1;
    }
    // Semente do bioma: brota quando é regada.
    {
      const sx = Math.round(estado.width * 0.7),
        sy = 304;
      ctx.globalAlpha = 0.22;
      rect(sx - 12, 311, 24, P, '#2a2a1e');
      ctx.globalAlpha = 1;
      blob(sx, 309, 12, 4, '#7a5a3a', '#94704f', null);
      rect(sx - 5, 300, 10, 7, estado.landscape.semCor);
      rect(sx - 3, 299, 6, 2, estado.landscape.semCor);
      rect(sx - 3, 301, 3, 2, '#ffffff55');
      if (estado.sprout > 0) {
        const h = Math.round(4 + estado.sprout * 22);
        rect(sx - 1, 300 - h, 3, h, '#4f8a4c');
        rect(sx - 8, 300 - h + 2, 7, 4, '#6fa070');
        rect(sx + 2, 300 - h - 2, 7, 4, '#6fa070');
        if (estado.sprout > 0.8) {
          rect(sx - 4, 300 - h - 8, 4, 5, '#86bd72');
          rect(sx + 1, 300 - h - 10, 4, 5, '#86bd72');
        }
      }
    }
    // Orquídea presa ao tronco da árvore da esquerda.
    {
      const ox = Math.round(estado.width * 0.14) + 8,
        oy = 196;
      rect(ox - 2, oy, 8, 3, '#5f9a5a');
      rect(ox + 4, oy - 2, 6, 3, '#4f8a4c');
      rect(ox - 6, oy + 2, 6, 2, '#4f8a4c');
      const c = estado.landscape.orqCor;
      rect(ox, oy - 8, 4, 4, c);
      rect(ox + 5, oy - 7, 4, 4, c);
      rect(ox + 2, oy - 11, 4, 4, c);
      rect(ox + 3, oy - 6, 2, 2, '#fff2bd');
      rect(ox + 6, oy - 14, 3, 3, c);
    }
    // Bichos do bioma: só observar; se a água chega perto, eles se afastam com calma.
    estado.landscape.bichos.forEach((b, i) => {
      const bx = Math.round(estado.width * b.x + estado.afasta[i] * 40),
        by = b.y + (reduced ? 0 : Math.round(Math.sin(t * 0.8 + i * 2) * 1.5));
      bicho(b.tipo, bx, by, t);
    });
    estado.afasta = estado.afasta.map((v) => Math.max(0, v - dt * 0.15));
    // Cesto de palha.
    const cx = estado.width * 0.22;
    rect(cx, 321, 27, 15, '#a5743f');
    for (let i = 0; i < 3; i++) rect(cx, 323 + i * 4, 27, 1, '#c99a5e');
    for (let i = 0; i < 5; i++) rect(cx + 2 + i * 6, 321, 1, 15, '#7d552c');
    rect(cx - 2, 319, 31, 4, '#d6a668');
    rect(cx + 3, 311, P, 9, '#8f6435');
    rect(cx + 21, 311, P, 9, '#8f6435');
    rect(cx + 3, 310, 21, P, '#8f6435');
    for (let i = 0; i < Math.min(estado.harvest, 4); i++)
      blob(cx + 5 + i * 6, 318 - (i % 2) * 4, 4, 4, estado.landscape.color, null, null);
    // Reações à água dependem do tempo decorrido, não da taxa de quadros.
    if (estado.running) {
      if (
        estado.matildeOut &&
        Math.abs(estado.aim.x - estado.width * 0.28) < 23 &&
        estado.aim.y > 185 &&
        estado.aim.y < 255
      ) {
        estado.rabbitJoy = 1;
        discover('matilde');
        note('Matilde abraça o livro e deixa só as patinhas na chuva!');
      }
      if (
        Math.abs(estado.aim.x - estado.width * 0.76) < 48 &&
        estado.aim.y > 155 &&
        estado.aim.y < 220
      ) {
        estado.desertBloom = Math.min(1, estado.desertBloom + dt * 0.7);
        if (estado.desertBloom >= 1) discover('desert');
        note('Uma flor abriu no cacto do cenário!');
      }
      if (
        Math.abs(estado.aim.x - estado.width * 0.38) < estado.width * 0.15 &&
        estado.aim.y > 265
      ) {
        estado.bloom = Math.min(1, estado.bloom + dt * 0.6);
        if (estado.bloom >= 1) discover('flowers');
        note('As flores do canteiro se abriram!');
      }
      if (Math.abs(estado.aim.x - estado.width * 0.14) < 45 && estado.aim.y < 215) {
        estado.treeWet = 1;
        discover('tree');
        note('Folhas fresquinhas! Toque nos frutos para colher.');
      }
      if (
        Math.abs(estado.aim.x - estado.width * 0.45) < 26 &&
        estado.aim.y > 235 &&
        estado.aim.y < 285
      ) {
        estado.steam = 1;
        discover('cafe');
        note('Ops, respingou na mesa do café! A xícara ficou a salvo.');
      }
      if (
        Math.abs(estado.aim.x - estado.width * 0.59) < estado.width * 0.07 &&
        estado.aim.y > 210 &&
        estado.aim.y < 275
      ) {
        estado.joy = 1;
        discover('rede');
        note('A rede balança com o jato de água!');
      }
      if (Math.hypot(estado.aim.x - estado.width * 0.7, estado.aim.y - 302) < 26) {
        estado.sprout = Math.min(1, estado.sprout + dt * 0.5);
        if (estado.sprout >= 1) {
          discover('semente');
          note('A semente de ' + estado.landscape.semente.toLowerCase() + ' brotou!');
        }
      }
      estado.landscape.bichos.forEach((b, i) => {
        if (
          Math.hypot(
            estado.aim.x - (estado.width * b.x + estado.afasta[i] * 40),
            estado.aim.y - b.y
          ) < 40
        ) {
          estado.afasta[i] = Math.min(1.5, estado.afasta[i] + dt * 1.2);
          note(
            'Melhor não molhar os bichos: ' +
              (apelido(b) || b.nome.toLowerCase()) +
              ' se estado.afasta devagar.'
          );
        }
      });
    }
    if (estado.treeWet > 0) {
      for (const [dx, dy] of [
        [-20, 165],
        [23, 177],
        [-4, 186],
      ])
        rect(estado.width * 0.14 + dx, dy, P, P * 2, '#bdebf2');
    }
    estado.rabbitJoy = Math.max(0, estado.rabbitJoy - dt * 0.3);
    estado.joy = Math.max(0, estado.joy - dt * 0.3);
    estado.steam = Math.max(0, estado.steam - dt * 0.25);
    estado.bounce = Math.max(0, estado.bounce - dt * 0.25);
    estado.treeWet = Math.max(0, estado.treeWet - dt * 0.2);
  }

  return { scenery };
}
