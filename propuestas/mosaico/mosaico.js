import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma, alEntrar, ritmo } from '/comun/app.js';
import { crearPiso } from '/mosaico/teselas.js';

const N = tatuajes.length, lienzo = $('#piso'), paradas = $('#paradas'), raiz = document.documentElement;
paradas.innerHTML = `<section class="parada portal"><h1 data-foco tabindex="-1"><span class="oculto">Cariatide Tattoo</span><i class="mascara m-cariatide"></i><i class="mascara m-tattoo"></i></h1></section>`
  + tatuajes.map((t, i) => `<section class="parada pieza"><a class="hueco" href="#/t/${i}" data-id="${i}" tabindex="-1" aria-hidden="true">${foto(t, 0, '(min-width:760px) 480px, 80vw')}</a><h2><a href="#/t/${i}">${titulo(t)}</a></h2></section>`).join('')
  + `<section class="parada cierre"><p><a href="#/galeria">Verlos todos juntos</a><a class="otras" href="/">Ver las otras propuestas</a></p></section>`;
const secciones = [...paradas.children], T = secciones.length;

let pedido = 0, W, H, geo, entrada = null, luz = [-.5, -.45], raton = null, visible = true;
const piso = crearPiso(lienzo, () => pedir());
if (!piso) raiz.classList.add('plano');
const marcar = ritmo((f) => piso.resolucion(Math.min(devicePixelRatio, 2) * f), () => pedir());
function pedir() { if (!pedido && piso && visible) pedido = requestAnimationFrame(cuadro); }
const capa = (i) => (i <= 0 ? { tipo: 0 } : i >= T - 1 ? { tipo: 2 } : { tipo: 1, foto: piso.pide(`/comun/fotos/${tatuajes[i - 1].fotos[0]}.webp`) });

function medir() {
  W = lienzo.clientWidth; H = lienzo.clientHeight; if (H < 200) return;
  const ancho = W >= 760 && W > H, s = Math.max(11, Math.min(17, W / (ancho ? 88 : 31)));
  if (ancho) {
    const banda = Math.min(52, H * .062), h = Math.min(H - banda * 2 - 44, W * .5), w = h * .75;
    geo = { s, banda, w, h, x: W * .93 - w - banda, y: (H - h) / 2 };
  } else {
    const banda = Math.max(26, Math.min(48, W * .083)), pie = Math.max(92, H * .14), w = Math.min(W - banda * 2 - 16, (H - pie - banda * 2 - 12) * .75), h = w * 4 / 3, sobra = H - pie - banda * 2 - h;
    geo = { s, banda, w, h, x: (W - w) / 2, y: banda + Math.max(6, sobra * .5) };
  }
  geo.rotulo = ancho ? H * .5 : geo.y + geo.h; // por debajo, sin teselas claras que estorben al texto
  geo.n = Math.round(geo.w / (geo.banda / 7 * 8)); geo.m = Math.round(geo.h / (geo.banda / 7 * 8));
  // El lienzo acaba donde empieza la barra. La cariátide, de la cadera para arriba.
  const alta = Math.max(H * 1.12, Math.min(W * 2, H * 1.3));
  const sitio = ancho ? { fh: H * 1.5, fx: W * .66, fy: H * .05, sx: W * .47, sy: H * .56, sr: H * .16, vw: H * (H < 480 ? .46 : .56), vy: 0 }
    : { fh: alta, fx: W * .97 - alta * .317, fy: Math.max(H * .22, Math.min(W * .4, H * .27)), sx: W * .25, sy: H * .47, sr: W * .16, vw: W * .62, vy: 0 };
  piso?.ajusta(W, H, Math.min(devicePixelRatio, 2), geo, sitio);
  for (const [k, v] of Object.entries({ fx: geo.x, fy: geo.y, fw: geo.w, fh: geo.h, banda: geo.banda })) raiz.style.setProperty('--' + k, v + 'px');
  pedir();
}
let activa = -1;
function cuadro(t) {
  pedido = 0; if (!geo) return; marcar(t);
  const p = Math.max(0, Math.min(T - 1, scrollY / (secciones[0].offsetHeight || 1))), i = Math.min(T - 2, Math.floor(p)); let f = p - i, E = 1;
  if (f < .004) f = 0; if (f > .996) f = 1;
  if (entrada) { if (!piso.lista) return; entrada.t0 ??= t; E = Math.min(1, (t - entrada.t0) / 1700); if (E >= 1) entrada = null; else pedir(); }
  // La luz se mueve con la página (y con el ratón): las teselas destellan al pasar.
  const lx = raton ? raton[0] : Math.sin(p * 2.1 - .6) * .7, ly = raton ? raton[1] : -.45 + Math.cos(p * 1.7) * .15; luz = [luz[0] + (lx - luz[0]) * .2, luz[1] + (ly - luz[1]) * .2];
  if (!calma.matches && Math.abs(lx - luz[0]) + Math.abs(ly - luz[1]) > .02) pedir();
  const a = capa(i), b = capa(i + 1), P = calma.matches ? Math.round(f) : f;
  if (piso.dibuja({ a, b, P, E, luz })) pedir();
  const n = Math.round(p); if (n !== activa) { activa = n; secciones.forEach((s, k) => s.classList.toggle('activa', k === n)); if (n < T - 2 && n > 0) capa(n + 1); if (n > 1) capa(n - 1); piso.olvida(new Set([-2, -1, 0, 1, 2].map((d) => tatuajes[n - 1 + d]).filter(Boolean).map((x) => `/comun/fotos/${x.fotos[0]}.webp`))); }
}
addEventListener('scroll', pedir, { passive: true });
if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { if (!visible) return; raton = [(e.clientX / innerWidth - .5) * 1.9, (e.clientY / innerHeight - .5) * 1.7]; pedir(); });
new ResizeObserver(medir).observe(lienzo);
const ir = (n) => scrollTo({ top: Math.max(0, Math.min(T - 1, n)) * secciones[0].offsetHeight, behavior: calma.matches ? 'auto' : 'smooth' });
paradas.addEventListener('focusin', (e) => { if (e.target.matches('a:focus-visible')) ir(secciones.indexOf(e.target.closest('.parada'))); });
addEventListener('keydown', (e) => { if (!visible) return; const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); ir(Math.round(scrollY / secciones[0].offsetHeight) + d); } });

// Galería: un pavimento con fotos y paños de dibujo. Cinco fotos por módulo.
const MOD = [['g4', 0], ['p2', 0], ['x2', 'roseta'], ['b6', 'greca'], ['m3', 0], ['m3', 0], ['b6', 'olas'], ['x2', 'cubos'], ['g4', 0], ['p2', 0]];
{ let i = 0, k = 0; const h = []; while (i < N) { const [c, d] = MOD[k++ % MOD.length]; h.push(d ? `<li class="${c} ${d}" aria-hidden="true"></li>` : `<li class="${c}"><a href="#/t/${i}" data-id="${i}">${foto(tatuajes[i], 0, '(min-width:760px) 33vw, 66vw', i < 2)}</a></li>`); if (!d) i++; } $('#pavimento').innerHTML = h.join(''); }
alEntrar($$('#pavimento > li'), (li) => li.animate([{ transform: 'perspective(700px) rotateX(-88deg)', filter: 'brightness(.35)' }, { transform: 'perspective(700px) rotateX(0)', filter: 'brightness(1)' }], { duration: 760, delay: (li.offsetLeft / innerWidth) * 160, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));

if (piso && !calma.matches && !/^#\/(t|galeria)/.test(location.hash)) { entrada = {}; raiz.classList.add('monta'); setTimeout(() => raiz.classList.remove('monta'), 900); }
const pasa = () => { document.body.classList.add('pasa'); setTimeout(() => document.body.classList.remove('pasa'), 520); };
navegar({
  pintar(caja, t) {
    pasa(); const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja"><i class="cinta olas" aria-hidden="true"></i><a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a>
      <ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 45vw, 92vw', !i)}</li>`).join('')}</ul>
      <i class="cinta greca-m" aria-hidden="true"></i>
      <div class="letra">${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}</div></article>`;
    visor(caja); const s = $('.tira', caja), h = $('.hoja', caja); s.addEventListener('scroll', () => h.style.setProperty('--x', -s.scrollLeft * .5 + 'px'), { passive: true });
  },
  alMostrar(v) {
    visible = v === 'portada'; lienzo.hidden = !visible; raiz.classList.toggle('imana', visible);
    if (visible) { if (!entrada) pasa(); if (geo) { cancelAnimationFrame(pedido); pedido = 0; activa = -1; cuadro(performance.now()); } }
  },
});
