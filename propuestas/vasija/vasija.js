import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, arrastrar, navegar, calma, alEntrar, suave, ritmo } from '/comun/app.js';
import { crearTorno, Y0, Y1 } from '/vasija/torno.js';

const N = tatuajes.length, cual = (k) => ((Math.round(k) % N) + N) % N;
const lienzo = $('#torno'), centro = $('#centro'), texto = $('#texto'), rotulo = $('#rotulo'), portada = $('[data-vista=portada]');
$('[data-gira="-1"]').innerHTML = iconos.atras; $('[data-gira="1"]').innerHTML = iconos.sigue;

let viene = null;
let pos = 0, meta = 0, vel = 0, puesto = null, pedido = 0, paso = 300, entrada = null, ultimo = 0, nitida = -1;
const torno = crearTorno(lienzo, { alPedir: () => pedir() });
const srcDe = (k) => `/comun/fotos/${tatuajes[cual(k)].fotos[0]}${k === nitida ? '' : '-p'}.webp`;

let caja = [1, 1];
const nitidez = (f = 1) => torno.ajusta(...caja, Math.min(devicePixelRatio, 2.5) * f), marcar = ritmo(nitidez, () => pedir());
function pedir() { if (!pedido && torno && !portada.hidden) pedido = requestAnimationFrame(cuadro); }
function rotular() {
  const i = cual(pos); if (i === puesto) return;
  const sentido = puesto === null ? 0 : Math.sign(meta - pos) || 1; puesto = i;
  centro.href = texto.href = `#/t/${i}`; centro.dataset.id = i;
  centro.innerHTML = foto(tatuajes[i], 0, '(min-width:760px) 400px, 60vw', true);
  texto.textContent = titulo(tatuajes[i]);
  if (sentido && !calma.matches) texto.animate([{ opacity: 0, transform: `translateX(${sentido * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: suave });
}
function cuadro(t) {
  pedido = 0; marcar(t);
  const dt = Math.min(.05, (t - ultimo) / 1000 || .016); ultimo = t;
  let sigue = false, extra = 0, masa = 1, pinta = 1;
  if (entrada) {
    if (!torno.lista) return;
    entrada.t0 ??= t;
    const s = (t - entrada.t0) / 1000, f = (a, b) => Math.max(0, Math.min(1, (s - a) / (b - a))), sale = (x) => 1 - (1 - x) ** 4;
    masa = sale(f(.05, 1.15)); pinta = f(.55, 1.9); extra = -(1 - sale(f(0, 2.3))) * Math.PI * 3.4;
    if (s >= 2.3) { entrada = null; portada.classList.remove('modela'); } else { sigue = true; if (s > 1.5) portada.classList.add('escrita'); }
  }
  if (!tira) {
    // Muelle con amortiguación crítica: se para sin rebotar.
    const k = 13, d = pos - meta, tmp = (vel + k * d) * dt, e = Math.exp(-k * dt);
    pos = meta + (d + tmp) * e; vel = (vel - k * tmp) * e;
    if (Math.abs(pos - meta) < .0004 && Math.abs(vel) < .002) { pos = meta; vel = 0; if (nitida !== meta && !entrada) { nitida = meta; sigue = true; } } else sigue = true;
  }
  rotular();
  if (torno.dibuja({ pos, masa, pinta, giroExtra: extra, srcDe })) sigue = true;
  centro.classList.toggle('quieta', !sigue);
  if (sigue) pedir();
}
function medir() {
  if (!torno || portada.clientHeight < 200) return;
  const w = innerWidth, h = portada.clientHeight, util = h - $('.pie').offsetHeight - 5, v = torno.vista, ancho = w >= 760 && w > h;
  if (ancho) { v.medio = 1.8; v.R = Math.min(util / 3.98, w * .25); v.cx = w * .68; v.cy = util * .515; } else {
    const n = $('.nombre'), arriba = n.offsetTop + n.offsetHeight + 10;
    v.medio = (Y0 + Y1) / 2; v.R = Math.min(w * .54, (util - arriba - 64) / 2.6); v.cx = w / 2; v.cy = arriba + v.R * 1.48;
  }
  caja = [w, util]; nitidez();
  const g = 27 * Math.PI / 180, a = torno.punto(1.01, Y1, 0), b = torno.punto(1.01, Y0, 0), i = torno.punto(1.01, Y0, -g), d = torno.punto(1.01, Y0, g);
  Object.assign(centro.style, { left: i[0] + 'px', width: d[0] - i[0] + 'px', top: a[1] + 'px', height: b[1] - a[1] + 'px' });
  paso = (d[0] - i[0]) * 1.12;
  if (!ancho) { const y = torno.punto(1, 1.3, 0)[1]; Object.assign(rotulo.style, { width: Math.min(w * .96, v.R * 1.84) + 'px', top: y + 2 + 'px', height: Math.max(62, Math.min(util - y - 6, v.R * .56)) + 'px' }); } else rotulo.style.top = rotulo.style.height = rotulo.style.width = '';
  pedir();
}

// Girar con el dedo o el ratón, con inercia.
let tira = null;
if (torno) {
  const zona = portada;
  zona.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button,.pie')) return; tira = { x: e.clientX, y: e.clientY, p: pos, ux: e.clientX, ut: e.timeStamp, v: 0, m: false }; entrada = null; portada.classList.add('escrita'); portada.classList.remove('modela'); });
  addEventListener('pointermove', (e) => {
    if (!tira) return; const dx = e.clientX - tira.x;
    if (!tira.m && Math.abs(dx) < 6) return;
    tira.m = true; const dt = Math.max(1, e.timeStamp - tira.ut); tira.v = tira.v * .6 + (-(e.clientX - tira.ux) / paso / dt * 1000) * .4; tira.ux = e.clientX; tira.ut = e.timeStamp;
    meta = pos = tira.p - dx / paso; portada.classList.add('agarra'); pedir();
  });
  const suelta = (e) => { if (!tira) return; const m = tira.m; if (m) { const v = e.timeStamp - tira.ut > 90 ? 0 : tira.v; vel = v; meta = Math.round(pos + Math.max(-3, Math.min(3, v * .16))); } tira = null; portada.classList.remove('agarra'); if (m) { const no = (c) => { c.preventDefault(); c.stopPropagation(); }; addEventListener('click', no, true); setTimeout(() => removeEventListener('click', no, true), 60); } pedir(); };
  addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  zona.addEventListener('wheel', (e) => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; e.preventDefault(); if (Math.abs(d) > 6 && performance.now() - (zona.ultima || 0) > 260) { zona.ultima = performance.now(); girar(Math.sign(d)); } }, { passive: false });
}
function girar(d) { meta = Math.round(meta) + d; if (calma.matches) { pos = meta; vel = 0; } pedir(); }
rotulo.addEventListener('click', (e) => { const b = e.target.closest('[data-gira]'); if (b) girar(+b.dataset.gira); });
addEventListener('keydown', (e) => { if (portada.hidden) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); girar(d); } });
addEventListener('resize', tiestos);
new ResizeObserver(medir).observe(portada);

if (!torno) { // Sin WebGL: la misma cenefa, extendida.
  $('#plano').hidden = false; centro.remove(); rotulo.remove(); lienzo.remove();
  const t = $('#plano .tira'); t.innerHTML = tatuajes.map((x, i) => `<li><a href="#/t/${i}" data-id="${i}">${foto(x, 0, '70vw', !i)}<span>${titulo(x)}</span></a></li>`).join(''); arrastrar(t);
} else if (!calma.matches && !/^#\/(t|galeria)/.test(location.hash)) { entrada = {}; portada.classList.add('modela'); } else portada.classList.add('escrita');

// Galería: la vasija rota y recompuesta. Los tiestos vecinos comparten la misma línea de rotura.
const azar = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) - .5; };
let columnas = 0;
function tiestos() {
  const c = innerWidth >= 1100 ? 5 : innerWidth >= 700 ? 4 : 2; if (c === columnas) return; columnas = c;
  const ol = $('#tiestos'), html = []; let i = 0, fila = 0;
  while (i < N) {
    const quedan = Math.min(c, N - i);
    for (let k = 0; k < c; k++) html.push(k < quedan ? `<li class="tiesto" data-f="${fila}" data-c="${k}"><a href="#/t/${i + k}" data-id="${i + k}">${foto(tatuajes[i + k], 0, '(min-width:1100px) 20vw, (min-width:700px) 25vw, 50vw', i < c)}</a></li>` : `<li class="tiesto vacio" data-f="${fila}" data-c="${k}" aria-hidden="true"><i></i></li>`);
    i += quedan; fila++;
    if (fila % 2 === 0 && i < N) { const b = ['palmetas', 'lenguetas', 'greca'][(fila / 2 - 1) % 3]; for (let k = 0; k < c; k++) html.push(`<li class="tiesto cenefa ${b}" data-f="${fila}" data-c="${k}" aria-hidden="true"><i style="background-position:calc(var(--an)*${-k}) 0"></i></li>`); fila++; }
  }
  ol.style.setProperty('--c', c); ol.innerHTML = html.join('');
  const filas = fila, M = 3; // margen en % que asoma cada tiesto por fuera de su celda
  $$('.tiesto', ol).forEach((li) => {
    const f = +li.dataset.f, k = +li.dataset.c, bajo = li.classList.contains('cenefa') ? 3.2 : 1;
    const v = (a, b) => [a === 0 || a === c ? 0 : azar(a * 7 + b * 13) * 4.5, b === 0 || b === filas ? 0 : azar(a * 17 + b * 5) * 3];
    const h = (a, b, s) => (b === 0 || b === filas ? 0 : azar(a * 31 + b * 53 + s * 97) * 4.4), w = (a, b, s) => (a === 0 || a === c ? 0 : azar(a * 41 + b * 23 + s * 71) * 5);
    const p = [], P = (x, y) => p.push([x, y]);
    const [a, b, d, e] = [v(k, f), v(k + 1, f), v(k + 1, f + 1), v(k, f + 1)], g = .32;
    P(a[0] + g, a[1] * bajo + g); [.3, .52, .78].forEach((s, z) => P(s * 100, h(k, f, z) * bajo + g)); P(100 + b[0] - g, b[1] * bajo + g);
    [.26, .55, .8].forEach((s, z) => P(100 + w(k + 1, f, z) - g, s * 100)); P(100 + d[0] - g, 100 + d[1] * bajo - g);
    [.78, .52, .3].forEach((s, z) => P(s * 100, 100 + h(k, f + 1, 2 - z) * bajo - g)); P(e[0] + g, 100 + e[1] * bajo - g);
    [.8, .55, .26].forEach((s, z) => P(w(k, f, 2 - z) + g, s * 100));
    const my = M * bajo * 1.2;
    li.style.setProperty('--my', -my + '%');
    li.firstElementChild.style.clipPath = `polygon(${p.map(([x, y]) => `${((x + M) / (100 + 2 * M) * 100).toFixed(2)}% ${((y + my) / (100 + 2 * my) * 100).toFixed(2)}%`).join(',')})`;
  });
  alEntrar($$('.tiesto', ol), (li) => {
    const f = +li.dataset.f, k = +li.dataset.c, dx = (k - (c - 1) / 2) * 34 + azar(f * 9 + k) * 50, dy = 40 + azar(k * 5 + f) * 60;
    li.animate([{ transform: `translate(${dx}px,${dy}px) rotate(${azar(f + k * 3) * 22}deg)` }, { transform: 'none' }], { duration: 900 + azar(f * 3 + k) * 260, easing: suave });
  });
}
tiestos();

navegar({
  pintar(caja, t, id) {
    viene = id; document.body.classList.add('pasa'); setTimeout(() => document.body.classList.remove('pasa'), 520);
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja"><div class="faja lengua" aria-hidden="true"></div>
      <a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a>
      <ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 45vw, 100vw', !i)}</li>`).join('')}</ul>
      <div class="faja meandro" aria-hidden="true"></div>
      <div class="letra">${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}</div><div class="faja rayo" aria-hidden="true"></div></article>`;
    visor(caja);
    const s = $('.tira', caja), hoja = $('.hoja', caja);
    // Al pasar las fotos, las cenefas giran con ellas.
    s.addEventListener('scroll', () => hoja.style.setProperty('--x', -s.scrollLeft * .6 + 'px'), { passive: true });
  },
  alMostrar(v, id) {
    if (v !== 'portada' || !torno) return;
    if (id === undefined && viene !== null && cual(meta) !== viene) { const m = Math.round(meta); let d = viene - cual(m); if (d > N / 2) d -= N; if (d < -N / 2) d += N; meta = pos = m + d; vel = 0; }
    if (viene !== null) { document.body.classList.add('pasa'); setTimeout(() => document.body.classList.remove('pasa'), 520); }
    medir(); ultimo = performance.now(); if (!entrada) { cancelAnimationFrame(pedido); pedido = 0; cuadro(ultimo); }
  },
});
