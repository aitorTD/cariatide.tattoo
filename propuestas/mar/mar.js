import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma, ritmo } from '/comun/app.js';
import { crearAgua } from '/mar/agua.js';

const portada = $('[data-vista=portada]'), ficha = $('[data-vista=tatuaje]'), galeria = $('[data-vista=galeria]'), lienzo = $('#agua');
$('#bajada').innerHTML = tatuajes.map((t, i) => `<li class="parada ${i % 2 ? 'd' : 'i'}"><div class="cuerpo"><a class="foto" href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:900px) 34vw, 74vw', i < 1)}<i class="velo"></i></a><h2><a href="#/t/${i}">${titulo(t)}</a></h2></div><div class="repisa"></div></li>`).join('');
const RESTOS = { 2: 'copa', 5: 'jarra', 8: 'capitel', 11: 'copa', 13: 'jarra' };
$('#cuadricula').innerHTML = tatuajes.map((t, i) => `<li style="--r:${[-1.4, 1, -.6, 1.7, .5, -1.1, 1.3][i % 7]}deg"><i class="clavo"></i><a class="foto" href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:900px) 20vw, (min-width:600px) 27vw, 40vw', i < 4)}</a></li>${RESTOS[i] ? `<li aria-hidden="true" style="--r:${i * 47 % 50 - 25}deg"><i class="clavo"></i><img class="resto" src="/mar/restos/${RESTOS[i]}.webp" alt="" width="360" height="360" loading="lazy"></li>` : ''}`).join('');

/* Qué hay en cada repisa: [pieza, materia, x, y, alto, giro, espejo, movimiento]. En anchos de repisa; y = 0 es donde pisa. */
const ESCENA = [
  [['rota', 'barro', -.13, .06, .86, -.24], ['pulpo', 'pulpo', .17, .08, .46, 0, 0, 1]],
  [['jonico', 'marmol', .0, .10, .70, .06]],
  [['anfora', 'barro', .0, -.155, .74, 1.30], ['anfora', 'barro', -.20, .0, .76, -1.44], ['anfora', 'barro', .21, .06, .74, -1.62, 1]],
  [['columna', 'marmol', .02, -.02, 1.02, .05]],
  [['vajilla', 'barro', .0, .07, .58, 0]],
  [['jonico', 'marmol', -.20, .07, .54, -.22, 1], ['anfora', 'barro', .24, .05, .74, .12]],
  [['anfora', 'barro', -.10, .14, .78, 1.36], ['pulpo', 'pulpo', -.02, .05, .52, 0, 1, 1]],
];

let W = 0, H = 0, agua, vista = 'portada', piezas = [], matas = [], camino = [], alto = 0, pedido = 0, u0 = 0, reloj = 0, brio = 1, activo = 12, y0 = 0, vy = 0, cambia = 1, entrada = 0, tocado = 0, dedo = [0, 0], cabo0 = 0;
/** Nitidez del lienzo: como mucho el doble, y con un tope de píxeles para las pantallas enormes. */
const densidad = () => Math.min(devicePixelRatio, 2, Math.sqrt(3.2e6 / (W * H)));
const luz = { x: 0, y: 0, r: 200, f: 0 }, piedra = { x: 0, y: -160, a: 0, va: 0, vy: 0, posada: 0 }, burbujas = [], peces = [];
const ancho = () => (W >= 900 && W >= H) || (W > H && H <= 520), suaviza = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const sinAgua = () => { document.documentElement.classList.add('sin-gl'); agua = null; };

/** Coloca las piezas según dónde han quedado las fotos. Todo en píxeles de la página. */
function medir() {
  piezas = []; matas = []; camino = []; const g = ancho();
  const roca = (x, y, an, z, gira) => piezas.push({ n: 'roca', m: 'roca', x, y: y + an * .47 * .36, alto: an * .47, z, gira, niebla: z * .8 });
  if (vista === 'portada') {
    alto = portada.offsetHeight; const V = H - 60, px = g ? W * .735 : W * .71, py = V * (g ? .93 : .93), a = g ? Math.min(V * .86, W * .62) : Math.min(V * .68, W * 1.62);
    for (const [x, y, k, n] of g ? [[.50, .97, .60, .70], [.60, .93, .44, .84], [.90, .97, .74, .62], [.985, .93, .5, .8]] : [[.10, .93, .47, .74], [.33, .90, .34, .86], [.965, .93, .50, .74]]) piezas.push({ n: 'columna', x: W * x, y: V * (y + .10), alto: V * (k + .12), py: 1, z: .30 + n * .5, niebla: n, pie: 1 });
    piezas.push({ n: 'tortuga', m: 'tortuga', nada: 1, y: V * (g ? .74 : .42), alto: Math.min(W, H) * (g ? .22 : .21), z: .45, niebla: .50, bulle: 2 });
    matas.push({ x: px - a * .30, y: py + a * .05, tam: a * .34, z: .12, niebla: .25 }, { x: px + a * .33, y: py + a * .06, tam: a * .40, z: .12, niebla: .2 });
    roca(px + a * .04, py - a * .018, a * 1.18, .05); piezas.push({ n: 'cariatide', x: px, y: py + a * .012, alto: a, py: 1, z: .05 }); matas.push({ x: px + a * .30, y: py + a * .15, tam: a * .27, z: .0, del: 1 }, { x: px - a * .36, y: py + a * .17, tam: a * .22, z: 0, del: 1 });
    { const n = $('.cabeza .m-cariatide'), w = n.offsetWidth; let nx = 0, ny = 0; for (let e = n; e; e = e.offsetParent) { nx += e.offsetLeft; ny += e.offsetTop; } nudo = [nx + w * .4545, ny + w * .1823 * .955 + 2]; camino.push([0, nudo[0]], [H * .74, nudo[0]]); }
    $$('.parada').forEach((li, i) => {
      const izq = i % 2 === 0, f = $('.foto', li), r = $('.repisa', li), t = li.offsetTop + li.parentElement.offsetTop, fy = t + (g ? $('.cuerpo', li).offsetTop - li.offsetTop : 0) + f.offsetTop - (f.offsetParent === li ? li.offsetTop * 0 : 0), fh = f.offsetHeight, fw = f.offsetWidth;
      const c = f.getBoundingClientRect(), top = c.top + scrollY, rr = r.getBoundingClientRect(), U = g ? Math.min(W * .40, H * .74) : rr.height * .71, X = g ? W * (izq ? .74 : .26) : W * (izq ? .60 : .40), Y = g ? t + li.offsetHeight * .80 : rr.top + scrollY + rr.height * .77, s = izq ? 1 : -1;
      const hueco = g ? W * .5 : izq ? (c.right + W) / 2 : c.left / 2; camino.push([top - fh * .04, hueco], [$('h2', li).getBoundingClientRect().bottom + scrollY + 14, hueco]);
      if (i % 3 === 1) piezas.push({ n: 'columna', x: X + s * U * .42, y: Y + U * .16, alto: U * 1.35, py: 1, z: .55, niebla: .78, pie: 1 });
      matas.push({ x: X + s * U * .42, y: Y + U * .06, tam: U * .52, z: .12, niebla: .22 });
      roca(X + s * U * .10, Y, U * 1.36, .06, !izq);
      if (i % 7 === 3) piezas.push({ n: 'tortuga', m: 'tortuga', nada: 1 + i, y: Y - U * (g ? 1.05 : .92), alto: U * .36, z: .22, niebla: .14, bulle: 2 });
      for (const [n, m, x, y, k, ang, gi, bulle] of ESCENA[i % 7]) piezas.push({ n, m, x: X + s * x * U, y: Y + y * U, alto: k * U, ang: ang * s, py: Math.abs(ang) > 1 ? .5 : .985, gira: (gi ? -1 : 1) * s < 0, bulle: bulle || 0, z: .04 });
      matas.push({ x: X - s * U * .44, y: Y + U * .13, tam: U * .30, z: 0, del: 1 }); if (i % 2) matas.push({ x: X + s * U * .54, y: Y + U * .15, tam: U * .36, z: 0, del: 1 });
      Object.assign(f, { _y: top + fh / 2, _x: c.left + fw / 2, _obj: [X, Y - U * .3] });
    });
    const L = $('.lecho'), U = g ? H * .8 : W, S = L.getBoundingClientRect().top + scrollY + L.offsetHeight; final = document.documentElement.scrollHeight - H; suelo = S - (g ? H * .34 : Math.min(H * .36, W * .72));
    const e = g ? 1 : -1, q = (x) => (g ? x : 1 - x) * W; camino.push([suelo - H * .45, g ? W * .52 : W * .83], [S, g ? W * .52 : W * .83]);
    matas.push({ x: q(.92), y: suelo + U * .07, tam: U * .50, z: .05, niebla: .15 }, { x: q(.06), y: suelo + U * .05, tam: U * .36, z: .08, niebla: .25 });
    piezas.push({ n: 'columna', x: q(g ? .84 : .74), y: suelo + U * .10, alto: U * (g ? .95 : .80), ang: 1.42 * e, z: 0 }, { n: 'rota', m: 'barro', x: q(g ? .74 : .78), y: suelo + U * .27, alto: U * .50, ang: -1.28 * e, gira: !g, z: 0 }, { n: 'pulpo', m: 'pulpo', x: q(g ? .665 : .49), y: suelo + U * .37, alto: U * .27, py: .97, gira: !g, bulle: 1, z: 0 });
  } else if (vista === 'tatuaje') {
    const a = $('.ficha', ficha); if (!a) return; const id = +a.dataset.n, U = g ? Math.min(W * .34, H * .66) : W * .66, X = g ? W * .74 : W * .55, Y = a.offsetHeight - (g ? H * .09 : W * .16); suelo = 1e6;
    matas.push({ x: X + U * .5, y: Y + U * .06, tam: U * .52, z: .02, niebla: .2 }); roca(X + U * .1, Y, U * 1.36, .02); for (const [n, m, x, y, k, ang, gi, bulle] of ESCENA[id % 7]) piezas.push({ n, m, x: X + x * U, y: Y + y * U, alto: k * U, ang, py: Math.abs(ang) > 1 ? .5 : .985, gira: gi, bulle: bulle || 0, z: 0 });
    matas.push({ x: X - U * .46, y: Y + U * .13, tam: U * .32, z: 0, del: 1 }, { x: X + U * .56, y: Y + U * .15, tam: U * .30, z: 0, del: 1 });
  }
}
let mirado = 0, suelo = 1e6, final = 1e6, nudo = [0, 0];
/** Por dónde baja la piedra: por el hueco que deja cada foto. */
const via = (y) => { let a = camino[0]; for (const b of camino) { if (y < b[0]) return a[1] + (b[1] - a[1]) * suaviza(a[0], b[0], y); a = b; } return a[1]; };

const marcar = ritmo((f) => { cambia = f; agua?.ajusta(W, H, densidad() * f); }, () => pedir());
const pedir = () => { if (!pedido && agua && W) pedido = requestAnimationFrame(cuadro); };
const suelta = (x, y, n, v = 1) => { if (calma.matches) return; for (let i = 0; i < n && burbujas.length < 46; i++) burbujas.push({ x: x + (Math.random() - .5) * 22 * v, y: y + (Math.random() - .5) * 18, r: 1.6 + Math.random() ** 2 * 7 * v, v: 46 + Math.random() * 60, f: Math.random() * 6, e: -Math.random() * .28 * n / 6 }); };

function cuadro(ahora) {
  pedido = 0; const real = u0 && ahora - u0 < 900 ? (ahora - u0) / 1000 : .016, dt = Math.min(.034, real), quieto = calma.matches; u0 = ahora; marcar(ahora);
  const baja = scrollY, dy = baja - y0; y0 = baja; vy += (dy / Math.max(dt, .008) - vy) * Math.min(1, dt * 9);
  if (Math.abs(dy) > .5) activo = 24; activo -= dt; brio += ((activo > 0 ? 1 : 0) - brio) * Math.min(1, dt * 1.4); if (!quieto) { reloj += dt * brio; entrada += dt; }
  const g = ancho(), arena = vista === 'galeria', M = Math.min(W, H), enFicha = vista === 'tatuaje';

  // La linterna: sigue al ratón o al dedo; si no, alumbra lo que queda en medio de la pantalla.
  tocado -= dt; let lx = W * .5, ly = H * .46, lf = enFicha ? 1 : arena ? 0 : suaviza(H * .25, H * .95, baja);
  if (vista === 'portada' && lf) { let m = 1e9; for (const f of fotos) for (const [x, y] of [[f._x, f._y], f._obj || [0, 1e9]]) { const d = Math.abs(y - baja - H * .46); if (d < m) { m = d; lx = x; ly = H * .46 + (y - baja - H * .46) * .45; } } if (baja + H * .6 > suelo) { lx = W * (g ? .68 : .46); ly = suelo - baja + M * .12; } }
  if (enFicha) { lx = g ? W * .70 : W * .5; ly = g ? H * .62 : Math.max(H * .3, Math.min(H * .72, ($('.ficha', ficha)?.offsetHeight || H) - W * .4 - baja)); }
  if (tocado > 0) { [lx, ly] = dedo; lf = Math.max(lf, arena ? 1 : .72); }
  const s = quieto ? 1 : Math.min(1, dt * (tocado > 0 ? 9 : 3.4)); luz.x += (lx - luz.x) * s; luz.y += (ly - luz.y) * s; luz.f += (lf - luz.f) * (quieto ? 1 : Math.min(1, dt * 3)); luz.r = (g ? Math.min(H * .46, W * .27) : W * .56) * (arena ? .5 : 1);
  if (W && !luz.x) luz.x = lx;

  agua.empieza({ t: reloj, baja, oscuro: enFicha ? 1.7 : 0, luz: [luz.x, luz.y, luz.r, luz.f * (1 + .03 * Math.sin(reloj * 7) * Math.sin(reloj * 3.1))], sol: g ? [W * .60, -H * .10] : [W * .80, -H * .20], fuerza: g ? 1 : .62, suelo: enFicha ? 1e5 : suelo - baja, arena, cabo0: 0 });
  const D = agua.pon, enY = (k) => H / 2 + (k.y - baja - H / 2) * (1 - k.z * .55);
  if (arena) { nadar(dt, quieto, true); for (const p of peces) D.pieza({ ...p.d, x: p.x + 26, y: p.y + 40, alfa: .34 }, true); if (!quieto) { const x = ((reloj * 34 + W * .2) % (W + 500)) - 250; D.pieza({ n: 'tortuga', m: 'tortuga', x, y: H * .62 - x * .16, alto: M * .34, ang: -.16, bulle: 2, alfa: .30 }, true); } }
  else {
    for (const k of piezas) if (k.niebla > .3 && !k.nada) D.pieza({ ...k, y: enY(k) });
    if (!enFicha) { nadar(dt, quieto, false); for (const p of peces) D.pieza(p.d); }
    for (const k of piezas) if (k.nada) { const v = 17 + k.nada, x = quieto ? W * .3 : ((reloj * v + (k.nada === 1 ? W * .78 : W * .3)) % (W + k.alto * 4)) - k.alto * 2; D.pieza({ ...k, x, y: enY(k) + Math.sin(reloj * .85 + k.nada) * 9, ang: Math.sin(reloj * .6) * .05 }); }
    const mata = (k) => D.mata({ ...k, y: enY(k), empuje: Math.max(-.5, Math.min(.5, vy / 5200)) });
    for (const k of matas) if (!k.del) mata(k); for (const k of piezas) if (!(k.niebla > .3) && !k.nada) D.pieza({ ...k, y: enY(k) }); for (const k of matas) if (k.del) mata(k);
    if (vista === 'portada') bucear(dt, baja, g, quieto, M);
  }
  for (let i = burbujas.length; i--;) { const b = burbujas[i]; b.e += dt; if (b.e < 0) continue; b.y -= (b.v * Math.min(1, b.e * 3) + b.r * 5) * dt + dy; b.x += Math.sin(b.e * 5 + b.f) * 22 * dt; const a = Math.min(1, b.e * 6) * Math.min(1, (3.4 - b.e) * 2); if (b.e > 3.4 || b.y < -20) burbujas.splice(i, 1); else D.burbuja({ x: b.x, y: b.y, r: b.r * (1 + b.e * .12), a: a * .85 }); }
  if (!quieto && (brio > .02 || Math.abs(vy) > 2)) pedir();
}
let fotos = [], proximo = 0;
/** Trae las piezas que están a menos de dos pantallas, de una en una. */
function acercar() { clearTimeout(proximo); if (!agua) return; const k = piezas.find((k) => !agua.pide.ya(k.n) && Math.abs(k.y - scrollY - H * .8) < H * 2.4); if (k) { agua.pide(k.n); proximo = setTimeout(acercar, 180); } }
/** La piedra y su cabo. Los buscadores de esponjas griegos bajaban agarrados a una losa así, la skandalópetra. */
function bucear(dt, baja, g, quieto, M) {
  const al = g ? M * .15 : M * .185, llega = quieto ? 1 : 1 - (1 - Math.min(1, Math.max(0, entrada - .5) / 2.3)) ** 3, casa = (H * (g ? .40 : .37) + (nudo[1] + M * (g ? .26 : .46) - H * (g ? .40 : .37)) * (1 - suaviza(0, H * .5, baja))) + Math.max(-H * .16, Math.min(H * .20, vy * .07));
  const fin = suelo - baja + M * .20, toca = suaviza(final - H * .55, final - H * .06, baja), meta = Math.min(nudo[1] + al * .6 + (casa - nudo[1] - al * .6) * llega, fin) * (1 - toca) + fin * toca, mx = via(meta + baja) + Math.sin(reloj * .7) * 5, ax = piedra.x;
  if (quieto || !piedra.x) { piedra.x = mx; piedra.y = meta; } piedra.x += (mx - piedra.x) * Math.min(1, dt * 5.5); piedra.y += (meta - piedra.y) * (quieto ? 1 : Math.min(1, dt * 7)); piedra.y = Math.min(piedra.y, fin);
  const vx = (piedra.x - ax) / dt; piedra.va += ((-vx * .0011 - Math.max(-900, Math.min(900, vy)) * .00016 - piedra.a) * 34 - piedra.va * 5) * dt; piedra.a = quieto ? 0 : piedra.a + piedra.va * dt;
  const enSuelo = piedra.y > fin - 2; if (enSuelo && !piedra.posada && vy > 20) suelta(piedra.x, piedra.y + al * .5, 9); piedra.posada = enSuelo;
  if (!quieto && (vy > 500 || (llega < .96 && entrada > .6)) && Math.random() < dt * 26) suelta(piedra.x, piedra.y - al * .2, 1, .8);
  const top = Math.max(-20, nudo[1] - baja), hx = piedra.x + Math.sin(piedra.a) * al * .5, hy = piedra.y - Math.cos(piedra.a) * al * .47, p = [], n = 26; cabo0 = hy + baja;
  for (let i = 0; i < n; i++) { const k = i / (n - 1), y = hy + (top - hy) * k, c = Math.min(1, k * (g ? 1.7 : 3)); p.push([hx + (via(y + baja) - hx) * (top > -20 ? k : c * c * (3 - 2 * c)) + (Math.sin(reloj * .9 + y * .008) * 9 - vx * .05) * Math.sin(k * 3.14), y]); }
  if (hy > top) agua.pon.cabo(p, M * .0085 + 1); agua.pon.pieza({ n: 'piedra', m: 'piedra', x: piedra.x, y: piedra.y, alto: al, ang: piedra.a });
}
/** Banco de peces: cada uno sigue al grupo, no se choca y huye de la luz que se mueve. */
function nadar(dt, quieto, arena) {
  const n = W < 600 ? 15 : 24, M = Math.min(W, H); while (peces.length < n) { const i = peces.length; peces.push({ x: W * (.75 + .3 * Math.random()), y: H * (.25 + .3 * Math.random()), vx: -30, vy: 0, k: .75 + .5 * Math.random(), f: Math.random() * 6, d: { n: 'pez', m: 'pez', bulle: 3 } }); }
  const T = reloj * .13, gx = W * (.5 + .62 * Math.sin(T * 1.7 + .6)), gy = H * (.40 + .24 * Math.sin(T * 2.3 + 1));
  for (const p of peces) {
    if (!quieto) {
      let ax = (gx - p.x) * .55, ay = (gy - p.y) * .75; for (const q of peces) { const dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy; if (q !== p && d < M * M * .008) { ax += dx * 5; ay += dy * 6; } }
      const hx = p.x - (tocado > 0 ? luz.x : piedra.x), hy = p.y - (tocado > 0 ? luz.y : piedra.y), hd = Math.hypot(hx, hy), hr = M * .26; if (hd < hr) { const u = (1 - hd / hr) * 900; ax += hx / hd * u; ay += hy / hd * u; }
      p.vx += ax * dt; p.vy += ay * dt; const v = Math.hypot(p.vx, p.vy), max = M * .24; if (v > max) { const k = 1 - Math.min(1, dt * 4) * (1 - max / v); p.vx *= k; p.vy *= k; } p.vy *= 1 - dt * .9;
      p.x += p.vx * dt * brio; p.y += p.vy * dt * brio - vy * dt * (arena ? 1 : .55); if (p.y < -H * .5) p.y += H * 1.9; if (p.y > H * 1.5) p.y -= H * 1.9;
    }
    const giro = p.vx < 0; Object.assign(p.d, { x: p.x, y: p.y, alto: M * (arena ? .058 : .046) * p.k, gira: giro, ang: Math.max(-.6, Math.min(.6, Math.atan2(p.vy, Math.abs(p.vx) + 24))) * (giro ? -1 : 1) + p.f * .001, niebla: .30 + .10 * Math.sin(p.f) });
  }
}

addEventListener('scroll', () => { activo = 24; pedir(); if (Math.abs(scrollY - mirado) > H * .5) { mirado = scrollY; acercar(); } }, { passive: true });
addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; dedo = [e.clientX, e.clientY]; tocado = 3.5; activo = 24; pedir(); }, { passive: true });
addEventListener('pointerdown', (e) => { if (e.target.closest('.borda')) return; dedo = [e.clientX, e.clientY]; tocado = 2.4; activo = 24; if (vista !== 'galeria') suelta(e.clientX, e.clientY, 6); pedir(); }, { passive: true });
document.addEventListener('visibilitychange', () => { u0 = 0; activo = 24; pedir(); });

fotos = $$('#bajada .foto');
if ('IntersectionObserver' in window) { const o = new IntersectionObserver((v) => v.forEach((x) => { if (x.isIntersecting) { o.unobserve(x.target); x.target.classList.add('visto'); } }), { threshold: .42 }); fotos.forEach((f) => o.observe(f)); } else fotos.forEach((f) => f.classList.add('visto'));

navegar({
  pintar(caja, t, id) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="ficha" data-n="${id}"><a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a><ul class="tira">${t.fotos.map((_, i) => `<li><div class="foto">${foto(t, i, '(min-width:900px) 40vw, 87vw', !i)}</div></li>`).join('')}</ul><div class="letra">${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}</div></article>`;
    visor(caja);
  },
  alMostrar(v) { vista = v; y0 = scrollY; vy = 0; activo = 24; tocado = 0; if (v !== 'portada') entrada = 9; if (W) { medir(); luz.f = v === 'tatuaje' ? .2 : luz.f; pedir(); } },
});

const talla = () => { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || (w === W && h === H)) return; const primera = !W; W = w; H = h; if (primera) { luz.x = W / 2; luz.y = H / 2; } agua?.ajusta(W, H, densidad() * cambia); medir(); pedir(); };
crearAgua(lienzo, () => { activo = Math.max(activo, 1); pedir(); }).then((a) => {
  if (!a) return sinAgua(); agua = a; lienzo.addEventListener('webglcontextlost', sinAgua); if (W) agua.ajusta(W, H, densidad()); entrada = vista === 'portada' ? 0 : 9;
  setTimeout(acercar, 1500); pedir();
}).catch((e) => { console.error(e); sinAgua(); });
new ResizeObserver(() => { talla(); if (W && vista !== 'galeria') { medir(); pedir(); } }).observe(document.body); new ResizeObserver(talla).observe(lienzo);
