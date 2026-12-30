import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma, arrastrar, irA, centrado, alEntrar, ritmo } from '/comun/app.js';
import { crearTela } from '/teatro/sombras.js';

const T = (n) => `/teatro/titeres/${n}.svg`, M = (n) => `/comun/marca/${n}.svg`, CUERO = '#2B1020';
const portada = $('[data-vista=portada]'), actos = $('#actos'), lienzo = $('#tela');
actos.innerHTML = `<li class="cartel"><h1 data-foco tabindex="-1"><span class="oculto">Cariatide Tattoo</span><i class="mascara m-cariatide"></i><i class="mascara m-tattoo"></i></h1><i class="mascara m-figura"></i></li>`
  + tatuajes.map((t, i) => `<li class="acto ${i % 2 ? 'd' : 'i'}"><a class="marco" href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:760px) 420px, 58vw', i < 1)}</a><h2><a href="#/t/${i}">${titulo(t)}</a></h2></li>`).join('')
  + `<li class="telon"><p><a href="#/galeria">Verlos todos juntos</a><a class="otras" href="/">Ver las otras propuestas</a></p></li>`;
$$('.paso button').forEach((b, i) => { b.innerHTML = i ? iconos.sigue : iconos.atras; });

/* Cada escena: [marioneta, x, y, tamaño, inclinación de la vara, fuerza]. Los pares de la derecha son para pantallas anchas.
   Están escritas con la foto a la izquierda; cuando va a la derecha, se ven en espejo. */
const olas = ['olas', .5, .965, .15, 0], tierra = ['colinas', .5, .965, .15, 0], olasA = ['olas', .5, .95, .16, 0], tierraA = ['colinas', .5, .955, .16, 0];
const E = [
  [['sol', .20, .15, .42, 0], ['cipres', .86, .47, .92, .02], ['golondrina', .50, .885, .33, .12]], [['sol', .60, .26, .40, .95], ['cipres', .92, .47, .78, .02], ['golondrina', .77, .24, .22, -1.1]],
  [['golondrina', .87, .17, .26, .1], ['barco', .55, .82, .46, .04], olas], [['luna', .90, .20, .24, -.9], ['barco', .69, .33, .50, 1.2], olasA],
  [['luna', .86, .15, .34, .05], ['lechuza', .84, .49, .54, .02], ['olivo', .30, .855, .46, 0], ['cipres', .66, .85, .42, 0], tierra], [['luna', .60, .22, .28, .95], ['lechuza', .83, .33, .52, -.9], ['cipres', .055, .68, .56, 0], tierraA],
  [['sol', .88, .22, .36, 0], ['delfin', .53, .82, .40, .08], olas], [['sol', .90, .20, .28, -.8], ['delfin', .70, .31, .46, 1.1], olasA],
  [['figura', .87, .38, .90, .02], ['golondrina', .49, .885, .33, .12]], [['figura', .885, .47, .82, .02], ['golondrina', .66, .24, .28, 1.1]],
  [['luna', .87, .14, .28, .04], ['anfora', .85, .46, .52, .02], ['cipres', .27, .85, .44, 0], ['templo', .62, .87, .32, 0], tierra], [['anfora', .72, .31, .48, 1.1], ['olivo', .92, .58, .68, 0], ['cipres', .06, .70, .52, 0], tierraA],
  [['golondrina', .87, .15, .27, .1], ['olivo', .87, .46, .78, .02], ['lechuza', .46, .85, .46, 0]], [['olivo', .80, .33, .60, -1], ['golondrina', .59, .20, .24, 1.1], ['anfora', .06, .76, .36, 0], tierraA],
  [['sol', .88, .17, .36, 0], ['cipres', .88, .52, .52, .02], ['templo', .50, .855, .44, 0], tierra], [['templo', .75, .31, .50, 1.2], ['cipres', .94, .60, .66, 0], ['sol', .57, .20, .22, 1], tierraA],
];
const PORTADA = [
  [['sol', .27, .395, .54, .04], ['figura', .63, .612, 1.25, .015], ['fronda', .17, .86, .52, 0], ['nombre', .5, .105, 0, 0], ['tattoo', .5, .105, 0, 0]],
  [['sol', .625, .32, .46, .04], ['figura', .785, .53, .90, .015], ['fronda', .085, .87, .32, 0], ['cipres', .94, .56, .74, 0], ['nombre', .27, .42, 0, 0], ['tattoo', .27, .42, 0, 0]],
];
const FINAL = [[['barco', .5, .30, .56, .04], ['sol', .80, .13, .30, 0], ['golondrina', .2, .15, .24, .1], ['olas', .5, .52, .17, 0]], [['barco', .5, .32, .52, 0], ['sol', .73, .18, .28, 0], ['golondrina', .27, .2, .24, .6], ['olas', .5, .60, .17, 0]]];
const FUENTE = { figura: [M('figura'), CUERO, 272 / 857], fronda: [M('fronda'), '#7A2E50', 470 / 513], nombre: [M('cariatide'), CUERO, 703.2 / 128.2], tattoo: [M('tattoo'), CUERO, 318.2 / 67.6] };

let W = 0, H = 0, tela, esc = [], u0 = 0, pedido = 0, x0 = 0, lamp = 0, lampMeta = 0, reloj = 0, activo = 0, encendido = 0, guardado = 0, cambia = 1;
tela = crearTela(lienzo, () => { activo = Math.max(activo, .4); pedir(); });
const sinLuz = () => { document.documentElement.classList.add('sin-gl'); tela = null; };
if (!tela) sinLuz(); else lienzo.addEventListener('webglcontextlost', sinLuz);

function montar() {
  const ancho = W >= 760 && W > H, U = ancho ? H : Math.min(W * 1.05, H * .60), k = ancho ? 1 : 0, nom = (ancho ? W * .39 : Math.min(W * .87, H * .62)) * 128.2 / 703.2;
  const pon = (def, i, espejo) => def.map(([n, x, y, t, vara, f = 1], j) => {
    const suelo = n === 'olas' || n === 'colinas', [src, color, r] = FUENTE[n] || [T(suelo && ancho ? n + '-l' : n)];
    let alto = t * U; if (n === 'nombre') alto = nom; if (n === 'tattoo') { alto = nom * (ancho ? .47 : .34); y += (nom * .5 + alto * .5 + nom * .24) / H; } if (suelo) alto = Math.max(t * U * .5, W * 1.22 * (n === 'olas' ? 140 : 176) / (ancho ? 1600 : 800));
    return { src, color, r, n, i, j, x: espejo && !suelo ? 1 - x : x, y, alto, vara: vara ? (espejo ? -vara : vara) || .001 : 0, gira: espejo && !color, fuerza0: f, lejos: n === 'nombre' || n === 'tattoo' ? 0 : .012 + j * .012, o: 0, v: 0, fase: i * 1.7 + j * 2.3, suelo, letra: n === 'nombre' || n === 'tattoo' };
  });
  esc = [pon(PORTADA[k], 0, false), ...tatuajes.map((_, i) => pon(E[(i % 8) * 2 + k], i + 1, i % 2 === 1)), pon(FINAL[k], tatuajes.length + 1, false)];
  for (const p of esc.flat()) lados[p.src] = Math.max(lados[p.src] || 0, p.alto * (p.r || 1), p.alto);
}
const ease = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 4;
const marcar = ritmo((f) => { cambia = f; tela?.ajusta(W, H, Math.min(devicePixelRatio, 2) * f); }, () => pedir());
const pedir = () => { if (!pedido && tela && W && !portada.hidden) pedido = requestAnimationFrame(cuadro); };
function cuadro(t) {
  pedido = 0; const real = u0 && t - u0 < 1000 ? (t - u0) / 1000 : .016, dt = Math.min(.034, real); u0 = t; marcar(t);
  const x = actos.scrollLeft, v = (x - x0) / W / dt; x0 = x; const pos = x / W, quieto = calma.matches;
  if (Math.abs(v) > .01) activo = 5; activo = Math.max(0, activo - dt); encendido = quieto ? 9 : encendido + Math.min(.12, real); reloj += dt;
  const e = encendido, sube = Math.min(1, activo / 1.6), vivo = quieto ? 0 : sube;
  // El candil prende: dos chispazos y luego sube la llama.
  const llama = e > 2.4 ? 1 : e < .16 ? 0 : e < .26 ? .42 : e < .38 ? .12 : .12 + .88 * ease((e - .38) / 1.7);
  const luz = llama * (1 + vivo * .022 * (Math.sin(reloj * 9.1) * Math.sin(reloj * 5.3 + 1) + Math.sin(reloj * 2.3)));
  lamp += (lampMeta - lamp) * Math.min(1, dt * 5); if (Math.abs(lampMeta - lamp) > .002) activo = Math.max(activo, .1);
  const lista = []; let bulle = false;
  esc.forEach((s, i) => {
    const d = i - pos, a = Math.abs(d); if (a > 1.02) return;
    for (const p of s) {
      p.f ||= trae(p);
      if (a > .98) continue;
      const llega = i ? 1 : quieto ? 1 : ease((e - .55 - p.j * .13) / 1.9), sale = Math.min(1, a * 1.15), z = p.lejos * .5 + sale ** 1.35 * (1 + p.j * .12) + (1 - llega) * (p.letra ? .62 : 1.25);
      const f = (Math.max(-3.4, Math.min(3.4, v)) * .055 * (p.suelo ? 0 : 1) - p.o) * 46 - p.v * 4.4; p.v += f * dt; p.o += p.v * dt; if (Math.abs(p.o) > .001 || Math.abs(p.v) > .01) bulle = true;
      const mece = vivo * Math.sin(reloj * 1.5 + p.fase), ola = p.n === 'olas' ? mece * W * .018 : 0, sube1 = p.n === 'barco' || p.n === 'delfin' ? Math.sin(reloj * 1.1 + p.fase) * vivo * H * .008 : 0;
      lista.push({ f: p.f, x: (p.x + d * (p.suelo ? .3 : .62 + p.j * .13)) * W + ola, y: p.y * H + sube1, alto: p.alto, px: .5, py: .5, ang: p.letra || p.suelo ? 0 : p.o + mece * (p.n === 'sol' ? .05 : .018), z, fuerza: p.fuerza0 * (1 - Math.max(0, (a - .42) / .5)) * Math.min(1, llega * 1.5), vara: p.vara, gira: p.gira });
    }
  });
  lista.sort((a, b) => b.z - a.z); tela.dibuja({ luz, t: reloj, lampara: lamp, titeres: lista });
  if (!quieto && (e < 2.9 || activo > 0 || bulle)) pedir();
  clearTimeout(luego); if (e > 2.2) luego = setTimeout(adelanta, 120);
}
// Con el teatro quieto, prepara de una en una las marionetas de las escenas vecinas.
let luego = 0; const lados = {}, trae = (p) => tela.pide(p.src, p.color, p.r, lados[p.src] * Math.min(devicePixelRatio, 2) * 1.15);
function adelanta() {
  const c = Math.round(actos.scrollLeft / W);
  for (const i of [c + 1, c - 1, c + 2]) for (const p of esc[i] || []) if (!p.f) { p.f = trae(p); luego = setTimeout(adelanta, 90); return; }
}
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !portada.hidden) { lampMeta = (e.clientX / innerWidth - .5) * 1.6; pedir(); } });

const bot = $$('.paso button'), marca = () => { const i = centrado(actos); bot[0].disabled = i === 0; bot[1].disabled = i === actos.children.length - 1; };
actos.addEventListener('scroll', () => { pedir(); marca(); }, { passive: true }); arrastrar(actos); marca();
$('.paso').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) irA(actos, centrado(actos) + +b.dataset.irA); });
let suma = 0, freno = 0;
portada.addEventListener('wheel', (e) => {
  if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); const t = performance.now(); if (t < freno) return;
  suma = suma * Math.sign(e.deltaY) < 0 ? e.deltaY : suma + e.deltaY; if (Math.abs(suma) > 34) { irA(actos, centrado(actos) + Math.sign(suma)); suma = 0; freno = t + 620; }
}, { passive: false });
addEventListener('keydown', (e) => { const p = { ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1 }[e.key]; if (p && !portada.hidden) { e.preventDefault(); irA(actos, centrado(actos) + p); } });
new ResizeObserver(() => {
  const w = lienzo.clientWidth, h = lienzo.clientHeight; if (h < 200 || portada.hidden || (w === W && h === H)) return;
  const i = W ? Math.round(actos.scrollLeft / W) : 0; W = w; H = h; if (tela) tela.ajusta(W, H, Math.min(devicePixelRatio, 2) * cambia); montar(); actos.scrollLeft = i * W; x0 = actos.scrollLeft; activo = 4; pedir();
}).observe(lienzo);

/* Bastidores: fotos y marionetas colgadas de los listones. */
const cuelgan = { 2: 'lechuza', 5: 'barco', 8: 'sol', 11: 'delfin', 13: 'anfora', 6: 'golondrina' }, hilo = '<svg class="hilo" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M14 34L50 3L86 34" vector-effect="non-scaling-stroke"/></svg><i class="gancho"></i>';
$('#bastidores').innerHTML = tatuajes.map((t, i) => `<li><div>${hilo}<a class="marco" href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:1100px) 17vw, (min-width:760px) 21vw, 40vw', i < 4)}</a></div></li>${cuelgan[i] ? `<li aria-hidden="true"><div class="muneco"><i class="gancho"></i><img src="${T(cuelgan[i])}" alt="" loading="lazy" width="300" height="300"></div></li>` : ''}`).join('');
$$('#bastidores li>div').forEach((l, i) => l.style.setProperty('--r', [-1.1, .8, -.5, 1.2, .4, -.9][i % 6] + 'deg'));
const mecer = (l) => l.animate([0, 3.2, -2.3, 1.4, -.7, .3, 0].map((g) => ({ rotate: `calc(var(--r) + ${g}deg)` })), { duration: 2300, easing: 'ease-in-out' });
alEntrar($$('#bastidores li>div'), (l) => setTimeout(() => mecer(l), Math.random() * 260));
$('#bastidores').addEventListener('pointerover', (e) => { const l = e.target.closest('li>div'); if (l && e.pointerType === 'mouse' && !l.contains(e.relatedTarget) && !calma.matches && !l.getAnimations().length) mecer(l); });

const DE = ['cipres', 'barco', 'lechuza', 'delfin', 'golondrina', 'anfora', 'olivo', 'templo'];
navegar({
  pintar(caja, t, id) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="ficha"><a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a><div class="marco grande"><ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 42vw, 80vw', !i)}</li>`).join('')}</ul></div>
      <div class="letra">${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}<div class="mano" aria-hidden="true"><i></i><img src="${T(DE[id % 8])}" alt="" width="300" height="300"></div></div></article>`;
    visor(caja);
  },
  alMostrar(v) { if (v === 'portada') { if (guardado) actos.scrollLeft = guardado; x0 = actos.scrollLeft; activo = 4; pedir(); } else if (encendido < 3) encendido = 3; },
});
addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]') && !portada.hidden) guardado = actos.scrollLeft; }, true);
