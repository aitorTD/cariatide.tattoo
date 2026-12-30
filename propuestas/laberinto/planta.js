// La planta del laberinto: una greca. Paredes con altura, sombras de sol y el hilo, todo en un lienzo 2D.
export function trazar(n) {
  const c = Math.ceil(Math.sqrt(n)), f = Math.ceil(n / c), visto = new Set(), celdas = [];
  let x = 0, y = 0, d = 0; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const libre = (a, b) => a >= 0 && b >= 0 && a < c && b < f && !visto.has(a + ',' + b);
  for (let i = 0; i < c * f; i++) {
    celdas.push([x, y]); visto.add(x + ',' + y);
    if (!libre(x + D[d][0], y + D[d][1])) d = (d + 1) % 4;
    x += D[d][0]; y += D[d][1];
  }
  return { c, f, celdas: celdas.slice(0, n) };
}
/** Muros: entre dos celdas vecinas que no van seguidas en el camino, y por fuera. La entrada queda abierta. */
export function muros({ c, f, celdas }) {
  const n = new Map(celdas.map(([x, y], i) => [x + ',' + y, i])), m = [];
  const cerca = (a, b) => a !== undefined && b !== undefined && Math.abs(a - b) === 1;
  for (let y = 0; y <= f; y++) for (let x = 0; x < c; x++) { const a = n.get(x + ',' + (y - 1)), b = n.get(x + ',' + y); if ((a ?? b) !== undefined && !cerca(a, b) && !(y === 0 && x === 0)) m.push([x, y, x + 1, y]); }
  for (let x = 0; x <= c; x++) for (let y = 0; y < f; y++) { const a = n.get((x - 1) + ',' + y), b = n.get(x + ',' + y); if ((a ?? b) !== undefined && !cerca(a, b)) m.push([x, y, x, y + 1]); }
  // Une los tramos alineados para dibujar menos piezas.
  const une = []; for (const t of m) { const u = une.find((v) => v[2] === t[0] && v[3] === t[1] && (v[0] === v[2]) === (t[0] === t[2])); if (u) { u[2] = t[2]; u[3] = t[3]; } else une.push([...t]); }
  return une;
}
const marco = (w, h, r) => { // punto del marco redondeado, en sentido horario desde arriba a la izquierda
  const a = w - 2 * r, b = h - 2 * r, q = Math.PI * r / 2, L = 2 * (a + b) + 4 * q;
  const p = (s) => { s = ((s % L) + L) % L; const X = w / 2, Y = h / 2;
    const arco = (cx, cy, g, t) => [cx + r * Math.cos(g + t / r), cy + r * Math.sin(g + t / r)];
    if (s < a) return [-X + r + s, -Y]; s -= a; if (s < q) return arco(X - r, -Y + r, -Math.PI / 2, s); s -= q;
    if (s < b) return [X, -Y + r + s]; s -= b; if (s < q) return arco(X - r, Y - r, 0, s); s -= q;
    if (s < a) return [X - r - s, Y]; s -= a; if (s < q) return arco(-X + r, Y - r, Math.PI / 2, s); s -= q;
    if (s < b) return [-X, Y - r - s]; s -= b; return arco(-X + r, -Y + r, Math.PI, s); };
  return { L, p, izq: 2 * a + 1.5 * b + 3 * q, der: a + q + b / 2, abajoDer: a + q + b, arribaDer: a + q, abajoIzq: 2 * a + b + 3 * q, arribaIzq: 2 * a + 2 * b + 3 * q };
};
/** El hilo entero como puntos con su distancia. Rodea cada foto y sigue hasta la siguiente. */
export function hilar({ celdas }, g) {
  const pts = [], fin = []; let L = 0;
  const pon = (x, y) => { const u = pts[pts.length - 1]; if (u) { const d = Math.hypot(x - u[0], y - u[1]); if (d < .5) return; L += d; } pts.push([x, y, L]); };
  const centro = (i) => [(celdas[i][0] + .5) * g.cw, (celdas[i][1] + .5) * g.ch + g.dy], n = celdas.length;
  const m = marco(g.fw + 16, g.fh + 16, 12), dir = (i) => [celdas[i + 1][0] - celdas[i][0], celdas[i + 1][1] - celdas[i][1]];
  const sale = ([x, y]) => (x > 0 ? m.der : x < 0 ? m.izq : y > 0 ? m.abajoDer : m.arribaIzq), entra = ([x, y]) => (x > 0 ? m.izq : x < 0 ? m.der : y > 0 ? m.arribaDer : m.abajoIzq);
  // Salida: el ovillo espera bajo el nombre.
  { const [cx, cy] = centro(0), y0 = cy + g.ini; for (let t = 0; t <= 40; t++) { const s = t / 40, a = -Math.PI * .5 + s * Math.PI * 3.2, r = 4 + s * 30; pon(cx + Math.cos(a) * r * (1 - s * .2), y0 + Math.sin(a) * r * .62 * (1 - s)); } fin.push(L); }
  for (let i = 1; i < n; i++) {
    const [cx, cy] = centro(i), u = pts[pts.length - 1], d = dir(i - 1);
    if (i === n - 1) { // Llega por debajo y dibuja el laberinto.
      const y = cy + g.labY, R = g.lab, k = d[0] ? -d[0] : 1;
      const curva = (...q) => { const [x0, y0] = pts[pts.length - 1]; for (let t = 1; t <= 34; t++) { const s = t / 34, m = 1 - s, f = (a, b, c, e) => m * m * m * a + 3 * m * m * s * b + 3 * m * s * s * c + s * s * s * e; pon(f(x0, q[0], q[2], q[4]), f(y0, q[1], q[3], q[5])); } };
      curva(u[0] + d[0] * 70, u[1] + d[1] * 70, cx + k * R * 1.7, y + R * 1.2, cx + k * R * .8, y + R * 1.24);
      curva(cx + k * R * .35, y + R * 1.26, cx - .5 * R / 8.4, y + R * 1.4, cx - .5 * R / 8.4, y + R * 1.1);
      cretense(cx, y, R, pon); fin.push(L); break;
    }
    const E = entra(d), A = [m.p(E)[0] + cx, m.p(E)[1] + cy], larga = Math.hypot(A[0] - u[0], A[1] - u[1]), nx = -(A[1] - u[1]) / larga, ny = (A[0] - u[0]) / larga;
    for (let t = 1; t <= 26; t++) { const s = t / 26, o = Math.sin(s * Math.PI) * Math.sin(s * Math.PI * 2 + i * 2.4) * Math.min(13, larga * .05); pon(u[0] + (A[0] - u[0]) * s + nx * o, u[1] + (A[1] - u[1]) * s + ny * o); }
    const S = sale(dir(i)), vuelta = m.L + (((S - E) % m.L) + m.L) % m.L, pasos = Math.round(vuelta / 9);
    for (let t = 1; t <= pasos; t++) { const q = m.p(E + vuelta * t / pasos), k = 1 + .028 * (t / pasos) * (1 - Math.abs(q[1]) / g.fh * .3); pon(cx + q[0] * k, cy + q[1] * (1 + .02 * t / pasos)); }
    fin.push(L);
  }
  return { pts, fin, L };
}
/** El laberinto cretense de siete vueltas, dibujado por el propio hilo. */
function cretense(cx, cy, R, pon) {
  const orden = [3, 2, 1, 4, 7, 6, 5, 8], paso = R / 8.4, r = (k) => R - (k - 1) * paso;
  const fuera = (a, b) => Math.abs(a - b) > 1; let lado = -1, ra = R * 1.12;
  const hueco = (k, ancho) => (ancho ? .5 : 1.35) * paso / Math.max(r(k), paso * 1.2);
  let prev = 0;
  orden.forEach((k, i) => {
    const sig = orden[i + 1], g0 = hueco(k, fuera(prev, k)), g1 = sig ? hueco(k, fuera(k, sig)) : Math.PI;
    if (k === 8) { for (let t = 0; t <= 8; t++) { const s = t / 8; pon(cx + lado * .5 * paso, cy + ra * (1 - s)); } return; }
    const a0 = Math.PI / 2 - lado * g0, a1 = Math.PI / 2 - lado * (Math.PI * 2 - g1), m = Math.max(14, Math.round(r(k) / 2.4));
    for (let t = 0; t <= m; t++) { const a = a0 + (a1 - a0) * t / m; pon(cx + Math.cos(a) * r(k), cy + Math.sin(a) * r(k)); }
    ra = r(k); prev = k; lado = -lado;
  });
}

export function pintor(lienzo) {
  const x = lienzo.getContext('2d', { alpha: false }); let W = 1, H = 1, dpr = 1;
  return {
    ajusta(w, h, d) { W = w; H = h; dpr = d; lienzo.width = Math.round(w * d); lienzo.height = Math.round(h * d); },
    dibuja({ cam, g, lista, hilo, largo, alto, sol, avance }) {
      const z = cam.z, X = (a) => (a - cam.x) * z + W / 2, Y = (b) => (b - cam.y) * z + H / 2 + cam.oy;
      const e = g.th / 2, h = g.alto * alto, k = 1 + h * .00085, tx = (a) => (X(a) - W / 2) * k + W / 2, ty = (b) => (Y(b) - H / 2) * k + H / 2;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#EFE9E4'; x.fillRect(0, 0, W, H);
      const cajas = lista.map(([a, b, c, d]) => [a * g.cw - e, b * g.ch - e, c * g.cw + e, d * g.ch + e]).filter(([a, b, c, d]) => X(c) > -160 && X(a) < W + 160 && Y(d) > -160 && Y(b) < H + 160);
      // Sombras: todas en un trazo, para que no se sumen donde se cruzan.
      const sx = sol[0] * h, sy = sol[1] * h;
      x.fillStyle = '#D6C9CD'; x.beginPath();
      for (const [a, b, c, d] of cajas) {
        const q = sx > 0 ? [[a, b], [c, b], [c + sx, b + sy], [c + sx, d + sy], [a + sx, d + sy], [a, d]] : [[a, b], [c, b], [c, d], [c + sx, d + sy], [a + sx, d + sy], [a + sx, b + sy]];
        q.forEach(([u, v], i) => (i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v)))); x.closePath();
      }
      x.fill();
      // El hilo, sobre el suelo.
      const p = hilo.pts, g1 = 2.6 * Math.max(z, .42); x.lineCap = x.lineJoin = 'round';
      const camino = (ox, oy) => { x.beginPath(); let pluma = false, u = null; for (let i = 0; i < p.length && p[i][2] <= largo; i++) { const a = X(p[i][0]) + ox, b = Y(p[i][1]) + oy, ve = a > -40 && a < W + 40 && b > -40 && b < H + 40; if (ve || (u && u[2])) { if (!pluma) { x.moveTo(u ? u[0] : a, u ? u[1] : b); pluma = true; } x.lineTo(a, b); } else pluma = false; u = [a, b, ve]; }
        const c = cabeza; if (pluma) x.lineTo(X(c[0]) + ox, Y(c[1]) + oy); };
      let i = 1; { let a = 0, b = p.length - 1; while (a < b) { const m = (a + b) >> 1; if (p[m][2] < largo) a = m + 1; else b = m; } i = Math.max(1, a); }
      const s = Math.min(1, (largo - p[i - 1][2]) / (p[i][2] - p[i - 1][2] || 1)), cabeza = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * s, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * s];
      if (largo > 0) {
        x.strokeStyle = '#35162A22'; x.lineWidth = g1 + .6; camino(2.4 * z, 3 * z); x.stroke();
        x.strokeStyle = '#7A2E50'; x.lineWidth = g1; camino(0, 0); x.stroke();
        if (z > .6) { x.strokeStyle = '#B4708C'; x.lineWidth = g1 * .42; x.setLineDash([2.2, 4.4]); x.stroke(); x.setLineDash([]); }
      }
      // El ovillo rueda en la punta y mengua según se gasta.
      const r = (g.ovillo * (1 - avance * .72)) * Math.max(z, .4), a = X(cabeza[0]), b = Y(cabeza[1]) - r * .2;
      if (avance < 1 && a > -60 && a < W + 60 && b > -60 && b < H + 60) {
        x.fillStyle = '#35162A2E'; x.beginPath(); x.ellipse(a + sol[0] * r * .7, b + r * .55, r * 1.02, r * .8, 0, 0, 7); x.fill();
        x.fillStyle = '#7A2E50'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.save(); x.clip();
        x.lineWidth = Math.max(.7, r * .085); const giro = largo / (r / z) * .5;
        for (let j = 0; j < 3; j++) for (let l = -4; l <= 4; l++) { x.strokeStyle = l % 2 ? '#9A4F70' : '#5E2140'; x.beginPath(); x.ellipse(a, b, r * 1.02, Math.abs(r * Math.sin(l * .33 + giro * .22)) + .01, j * 1.05 + giro * .12, 0, 7); x.stroke(); }
        x.fillStyle = '#FFFFFF22'; x.beginPath(); x.arc(a - r * .34, b - r * .38, r * .42, 0, 7); x.fill(); x.restore();
      }
      // Paredes: primero las caras, después los cantos de arriba.
      const cara = (c, ...q) => { x.fillStyle = c; x.beginPath(); q.forEach(([u, v], j) => (j ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); x.fill(); };
      if (h > .5) for (const [a, b, c, d] of cajas) {
        const A = X(a), B = Y(b), C = X(c), E = Y(d), A2 = tx(a), B2 = ty(b), C2 = tx(c), E2 = ty(d);
        if (B2 > B) cara('#C9BAC1', [A, B], [C, B], [C2, B2], [A2, B2]);
        if (E2 < E) cara('#DCD1D2', [A, E], [C, E], [C2, E2], [A2, E2]);
        if (A2 > A) cara(sol[0] > 0 ? '#F3EDE9' : '#CFC1C7', [A, B], [A, E], [A2, E2], [A2, B2]);
        if (C2 < C) cara(sol[0] > 0 ? '#CFC1C7' : '#F3EDE9', [C, B], [C, E], [C2, E2], [C2, B2]);
      }
      x.fillStyle = '#FFFDFA'; x.beginPath(); for (const [a, b, c, d] of cajas) { const A = tx(a), B = ty(b); x.rect(A, B, tx(c) - A, ty(d) - B); } x.fill();
    },
  };
}
