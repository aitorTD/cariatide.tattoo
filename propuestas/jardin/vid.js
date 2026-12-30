// La vid de acanto: tallos que engordan al crecer y hojas que se abren cuando el tallo pasa por ellas.
import { calma } from '/comun/app.js';
const NS = 'http://www.w3.org/2000/svg', el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const abre = (t) => { t = Math.max(0, Math.min(1, t)); return 1 - (1 - t) ** 3 * (1 - 1.6 * t); }; // sale un poco y se asienta
const n1 = (v) => v.toFixed(1);

/** Puntos de una curva que pasa por todos los nudos. Cada nudo: [x, y]. */
export function curva(q, paso = 5) {
  const P = [], g = (i) => q[Math.max(0, Math.min(q.length - 1, i))]; let L = 0;
  for (let i = 0; i < q.length - 1; i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], m = Math.max(3, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / paso));
    // Catmull-Rom centrípeta: no hace lazos cuando los nudos están muy juntos.
    const t = (u, v) => Math.max(1e-3, Math.hypot(v[0] - u[0], v[1] - u[1]) ** .5), t1 = t(a, b), t2 = t(b, c), t3 = t(c, d);
    const m1 = [0, 1].map((k) => (c[k] - b[k]) + t2 * ((b[k] - a[k]) / t1 - (c[k] - a[k]) / (t1 + t2))), m2 = [0, 1].map((k) => (c[k] - b[k]) + t2 * ((d[k] - c[k]) / t3 - (d[k] - b[k]) / (t2 + t3)));
    for (let j = i ? 1 : 0; j <= m; j++) { const s = j / m, s2 = s * s, s3 = s2 * s; const p = [0, 1].map((k) => (2 * s3 - 3 * s2 + 1) * b[k] + (s3 - 2 * s2 + s) * m1[k] + (3 * s2 - 2 * s3) * c[k] + (s3 - s2) * m2[k]); const u = P[P.length - 1]; if (u) L += Math.hypot(p[0] - u[0], p[1] - u[1]); P.push([p[0], p[1], L]); }
  }
  P.L = L; return P;
}
export function punto(P, l) {
  l = Math.max(0, Math.min(P.L, l)); let a = 0, b = P.length - 1; while (a < b) { const m = (a + b) >> 1; if (P[m][2] < l) a = m + 1; else b = m; }
  const i = Math.max(1, a), u = P[i - 1], v = P[i], s = (l - u[2]) / (v[2] - u[2] || 1); return [u[0] + (v[0] - u[0]) * s, u[1] + (v[1] - u[1]) * s, Math.atan2(v[1] - u[1], v[0] - u[0])];
}
export const espiral = (cx, cy, r0, r1, a0, giro, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = r0 + (r1 - r0) * t ** .8, a = a0 + giro * t; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

/** Una planta dibujada en uno o dos SVG (detrás y delante de la figura). */
export class Planta {
  constructor(svg, delante = svg) { this.svg = svg; svg.replaceChildren(); if (delante !== svg) delante.replaceChildren(); this.fondo = el('g', {}, svg); this.tallos = el('g', { class: 'tallos' }, svg); this.hojasG = el('g', {}, svg); this.del = delante === svg ? this.hojasG : el('g', {}, delante); this.t = []; this.h = []; this.g = 0; this.meta = 0; }
  /** g0 y g1: qué parte del crecimiento total ocupa este tallo. punta = grosor al final. */
  tallo(nudos, ancho, { g0 = 0, g1 = 1, punta = .6, clase = '' } = {}) { const P = curva(nudos); const s = { P, ancho, punta, g0, g1, e: el('path', { class: clase }, this.tallos), n: el('path', { class: 'nervio' }, this.tallos) }; this.t.push(s); return s; }
  /** Hoja en el punto u (0 a 1) del tallo. giro = grados respecto al tallo; positivo, a su derecha. */
  hoja(s, u, giro, tam, tipo = 'ha', tono = 1, { capa = 'hojasG', sale = 0 } = {}) {
    const [x, y, a] = punto(s.P, s.P.L * u), l = Math.sign(giro) || 1, ex = [Math.cos(a + Math.PI / 2 * l), Math.sin(a + Math.PI / 2 * l)], e = el('use', { href: '#' + tipo, class: 'k' + tono }, capa === 'fondo' ? this.fondo : capa === 'del' ? this.del : this.hojasG);
    this.h.push({ e, x: x + ex[0] * sale, y: y + ex[1] * sale, a: a * 180 / Math.PI + 90 + giro, l, tam: tam / 100, nace: s.g0 + (s.g1 - s.g0) * Math.min(u, .97), o: 0, v: 0, r: .6 + Math.random() * .8 });
  }
  suelta(x, y, a, tam, tipo, tono, nace, { capa = 'hojasG', l = 1 } = {}) { const e = el('use', { href: '#' + tipo, class: 'k' + tono }, capa === 'fondo' ? this.fondo : capa === 'del' ? this.del : this.hojasG); this.h.push({ e, x, y, a, l, tam: tam / 100, nace, o: 0, v: 0, r: .5 }); }
  zarcillo(s, u, lado, r, bayas = 0) {
    const [x, y, a] = punto(s.P, s.P.L * u), b = a + lado * .7, c = [x + Math.cos(b) * r * 1.5, y + Math.sin(b) * r * 1.5], q = [[x, y], [x + Math.cos(a + lado * .25) * r * .8, y + Math.sin(a + lado * .25) * r * .8], ...espiral(c[0], c[1], r * .72, r * .12, b + Math.PI - lado * 1.2, lado * 7.2, 14).slice(2)];
    const P = curva(q, 3), g = el('g', { class: 'zarcillo' }, this.tallos), p = el('path', { d: 'M' + P.map((v) => n1(v[0]) + ' ' + n1(v[1])).join('L'), pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g); const B = [];
    for (let i = 0; i < bayas; i++) { const [bx, by] = punto(P, P.L * (.2 + i * .13)); B.push([el('circle', { cx: n1(bx + Math.cos(i * 2.4) * 5), cy: n1(by + Math.sin(i * 2.4) * 5), r: 0, class: 'baya' }, g), r * .2 + 1.6]); }
    this.t.push({ z: p, B, g0: s.g0 + (s.g1 - s.g0) * u, g1: Math.min(1, s.g0 + (s.g1 - s.g0) * u + .3) });
  }
  pinta() {
    const G = this.g;
    if (this.hecho !== G) {
      this.hecho = G;
      for (const s of this.t) {
        const f = Math.max(0, Math.min(1, (G - s.g0) / (s.g1 - s.g0))); if (s.f === f) continue; s.f = f;
        if (s.z) { s.z.setAttribute('stroke-dashoffset', 1 - f); s.B.forEach(([c, r], i) => c.setAttribute('r', n1(r * abre(f * 2.2 - .5 - i * .22)))); continue; }
        if (!f) { s.e.setAttribute('d', ''); s.n.setAttribute('d', ''); continue; }
        const l = s.P.L * f, A = [], B = [], C = [], k = Math.max(6, Math.round(l / 7));
        for (let i = 0; i <= k; i++) { const q = l * i / k, [x, y, a] = punto(s.P, q), w = (s.punta + (s.ancho - s.punta) * (1 - (q / s.P.L) ** 1.5)) * Math.min(1, .25 + f) * (f === 1 && s.punta > 3 ? 1 : Math.min(1, (l - q) / 26 + .12)) / 2, nx = -Math.sin(a) * w, ny = Math.cos(a) * w; A.push(n1(x + nx) + ' ' + n1(y + ny)); B.push(n1(x - nx) + ' ' + n1(y - ny)); if (f === 1 && s.punta > 3 || q < l * .93) C.push(n1(x - nx * .3) + ' ' + n1(y - ny * .3)); }
        s.e.setAttribute('d', 'M' + A.join('L') + 'L' + B.reverse().join('L') + 'Z'); s.n.setAttribute('d', s.ancho > 3.4 ? 'M' + C.join('L') : '');
      }
    }
    for (const h of this.h) {
      const t = (G - h.nace) / .16, k = t <= 0 ? 0 : abre(t), z = k * h.tam, giro = h.a - h.l * (1 - Math.min(1, Math.max(0, t))) * 64 + h.o; if (h.z === z && h.gi === giro) continue; h.z = z; h.gi = giro;
      h.e.setAttribute('transform', `translate(${n1(h.x)} ${n1(h.y)})rotate(${giro.toFixed(2)})scale(${(z * h.l).toFixed(4)} ${z.toFixed(4)})`);
    }
  }
  /** Avanza el crecimiento y el vaivén. Devuelve true mientras algo se mueva. */
  paso(dt, soplo = 0, dedo = null) {
    let vivo = false;
    if (calma.matches) this.g = this.meta = 1;
    if (this.g < this.meta) { this.g = Math.min(this.meta, this.g + dt / (this.dura || 1.7)); vivo = true; }
    for (const h of this.h) {
      let f = soplo * h.r; if (dedo) { const dx = h.x - dedo.x, dy = h.y - dedo.y, d = Math.hypot(dx, dy); if (d < 110) f += (1 - d / 110) * dedo.v * h.r; }
      if (!f && !h.v && !h.o) continue;
      h.v += (f * 60 - h.o * 74 - h.v * 7.5) * dt; h.o = Math.max(-16, Math.min(16, h.o + h.v * dt)); if (Math.abs(h.o) < .04 && Math.abs(h.v) < .4 && !f) h.o = h.v = 0; else vivo = true;
    }
    return vivo;
  }
}
