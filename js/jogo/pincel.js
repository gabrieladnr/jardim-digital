/**
 * Pincel do Banho de Mangueira
 * ----------------------------
 * As peças básicas da pixel art do jogo, usadas pelo cenário e pelo quintal:
 * retângulo (o "pixel"), círculo, elipse em degraus (copas) e folhas soltas.
 * Cada "pixel" do desenho tem P = 3 px de tela. `seed()` dá números "aleatórios"
 * que se repetem sempre iguais, para o desenho não mudar a cada quadro.
 * Só funções auxiliares: não tem `iniciar…()`.
 */

/** Cria as funções de pintura para um canvas (ctx é o contexto 2D, o "pincel"). */
export function criarPincel(ctx) {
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

  return { P, seed, rect, circle, blob, speckle };
}
