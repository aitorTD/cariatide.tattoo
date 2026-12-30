import { $, $$, INSTAGRAM, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma, ritmo } from '/comun/app.js';
import { trazar, muros, hilar, pintor } from '/laberinto/planta.js';

const N = tatuajes.length, plan = trazar(N + 2), lista = muros(plan), T = plan.celdas.length;
const escena = $('#escena'), mundo = $('#mundo'), pasos = $('#pasos'), planta = pintor($('#planta')), raiz = document.documentElement;
pasos.innerHTML = '<i></i>'.repeat(T);
mundo.innerHTML = plan.celdas.map(([x, y], i) => {
  const sitio = `style="--x:${x};--y:${y}"`;
  if (!i) return `<li class="celda inicio" ${sitio}><h1><span class="oculto">Cariatide Tattoo</span><i class="mascara m-cariatide"></i><i class="mascara m-tattoo"></i></h1><p>Sigue el hilo</p></li>`;
  if (i === T - 1) return `<li class="celda final" ${sitio}><p><a href="#/galeria">Ver el plano entero</a><a href="/">Ver las otras propuestas</a></p></li>`;
  const t = tatuajes[i - 1]; return t ? `<li class="celda" ${sitio}><a href="#/t/${i - 1}" data-id="${i - 1}">${foto(t, 0, '(min-width:760px) 440px, 62vw', i < 3)}<span>${titulo(t)}</span></a></li>` : `<li class="celda" ${sitio}></li>`;
}).join('');

let g, hilo, W, H, modo = 'portada', cam = null, cambio = null, entrada = null, pedido = 0, alto = 1;
function medir() {
  W = escena.clientWidth; H = escena.clientHeight; if (H < 200) return;
  const ancho = W >= 760 && W > H, fh = ancho ? H * .62 : Math.min(W * .64 * 4 / 3, H * .56), fw = fh * .75;
  g = { fw, fh, cw: ancho ? Math.max(fw * 1.62, W * .4) : Math.max(W * .9, fw * 1.3), ch: fh + (ancho ? Math.min(190, H * .3) : Math.min(180, H * .235)), th: ancho ? 30 : 20, alto: ancho ? 92 : 72, dy: -18, ini: ancho ? Math.min(120, H * .16) : 96, lab: Math.min(fw * .46, fh * .31), labY: ancho ? -40 : -36, ovillo: ancho ? Math.min(30, H * .045) : 24 };
  hilo = hilar(plan, g); nitidez();
  for (const [k, v] of Object.entries({ cw: g.cw, ch: g.ch, fw, fh, dy: g.dy, final: g.dy + g.labY + g.lab * 1.42 })) mundo.style.setProperty('--' + k, v + 'px');
  pedir();
}
const nitidez = (f = 1) => planta.ajusta(W, H, Math.min(devicePixelRatio, 2.5) * f);
const pedir = () => { if (!pedido) pedido = requestAnimationFrame(cuadro); };
const marcar = ritmo(nitidez, pedir);
const avance = () => Math.max(0, Math.min(T - 1, scrollY / (pasos.firstElementChild.offsetHeight || 1)));
const suavizar = (t) => { const s = t * t * (3 - 2 * t); return t + (s - t) * .85; };
const centro = (i) => [(plan.celdas[i][0] + .5) * g.cw, (plan.celdas[i][1] + .5) * g.ch];
function desdeHilo(p) { const i = Math.min(T - 2, Math.floor(p)), s = suavizar(p - i), a = centro(i), b = centro(i + 1); return { x: a[0] + (b[0] - a[0]) * s, y: a[1] + (b[1] - a[1]) * s, z: 1, oy: 0 }; }
function desdeArriba() {
  // En pantallas anchas el rótulo va a un lado y el plano ocupa todo el alto.
  const ancho = W >= 760 && W > H, m = ancho ? 22 : W >= 760 ? 112 : 84, b = ancho ? 22 : 84, z = Math.min((W - 28) / (plan.c * g.cw + g.th), (H - m - b) / (plan.f * g.ch + g.th));
  return { x: plan.c * g.cw / 2, y: plan.f * g.ch / 2, z, oy: (m - b) / 2 };
}
const entreCam = (a, b, s) => ({ x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s, z: a.z * (b.z / a.z) ** s, oy: a.oy + (b.oy - a.oy) * s });
let p = 0;
function cuadro(t) {
  pedido = 0; if (!g || modo === 'tatuaje') return; marcar(t);
  if (modo === 'portada') p = avance();
  let meta = modo === 'galeria' ? desdeArriba() : desdeHilo(p), solar = 1, suelto = modo === 'galeria' ? 1 : 0; alto = 1;
  if (entrada) {
    entrada.t0 ??= t; const s = (t - entrada.t0) / 1000, f = (a, b) => Math.max(0, Math.min(1, (s - a) / (b - a)));
    alto = 1 - (1 - f(.1, 1)) ** 4; solar = 3 - 2 * (1 - (1 - f(.1, 1.3)) ** 3);
    const e = f(.75, 2.15), k = e < .5 ? 8 * e ** 4 : 1 - (-2 * e + 2) ** 4 / 2;
    // Se acerca hacia la entrada: el punto de llegada queda fijo en pantalla.
    const a = desdeArriba(), b = meta, z = a.z * (b.z / a.z) ** k, q = (1 / z - 1 / b.z) / (1 / a.z - 1 / b.z);
    meta = { x: b.x + (a.x - b.x) * q, y: b.y + (a.y - b.y) * q, z, oy: a.oy * (1 - k) };
    // El hilo desplegado por todo el plano se recoge hasta ser un ovillo.
    const r = f(.45, 1.95); suelto = 1 - r * r * (3 - 2 * r);
    if (s >= 2.15) { entrada = null; raiz.classList.remove('llegando'); } pedir();
  } else if (cambio) {
    cambio.t0 ??= t; const s = Math.min(1, (t - cambio.t0) / 1050), k = s < .5 ? 8 * s ** 4 : 1 - (-2 * s + 2) ** 4 / 2;
    const a = cambio.cam, b = meta, z = a.z * (b.z / a.z) ** k, d = 1 / a.z - 1 / b.z, q = Math.abs(d) > 1e-4 ? (1 / z - 1 / b.z) / d : 1 - k;
    meta = { x: b.x + (a.x - b.x) * q, y: b.y + (a.y - b.y) * q, z, oy: a.oy + (b.oy - a.oy) * k };
    suelto = modo === 'galeria' ? k : 1 - k;
    if (s >= 1) cambio = null; pedir();
  }
  cam = meta;
  // Al parar en una foto, el ovillo queda un poco más allá del marco. En el plano, el hilo se ve entero.
  const i = Math.min(T - 2, Math.floor(p)), en = (j) => (j && j < T - 1 ? hilo.fin[j] + g.ovillo * 1.5 : hilo.fin[j]);
  let largo = en(i) + (en(i + 1) - en(i)) * suavizar(p - i); largo += (hilo.L - largo) * suelto;
  const dia = p / (T - 1);
  planta.dibuja({ cam, g, lista, hilo, largo, alto, sol: [(.62 - 1.24 * dia) * solar, .5 * solar], avance: Math.min(1, largo / hilo.L) });
  mundo.style.transform = `translate3d(${W / 2 - cam.x * cam.z}px,${H / 2 + cam.oy - cam.y * cam.z}px,0) scale(${cam.z})`;
  raiz.classList.toggle('lejos', modo === 'portada' && p > .6);
}
addEventListener('scroll', pedir, { passive: true });
new ResizeObserver(medir).observe(escena);
const irPaso = (i) => scrollTo({ top: Math.max(0, Math.min(T - 1, i)) * pasos.firstElementChild.offsetHeight, behavior: calma.matches ? 'auto' : 'smooth' });
// Con el teclado, la cámara va a la foto que recibe el foco.
mundo.addEventListener('focusin', (e) => { const c = e.target.closest('.celda'); if (modo === 'portada' && c && e.target.matches(':focus-visible')) irPaso([...mundo.children].indexOf(c)); });
addEventListener('keydown', (e) => { if (modo !== 'portada') return; const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); irPaso(Math.round(avance()) + d); } });
$('.casa').addEventListener('click', (e) => { if (modo === 'portada') { e.preventDefault(); e.stopPropagation(); irPaso(0); } }, true);

if (!calma.matches && !/^#\/(t|galeria)/.test(location.hash)) { entrada = {}; raiz.classList.add('llegando'); setTimeout(() => raiz.classList.remove('llegando'), 3500); }
navegar({
  buscaEn: { portada: mundo, galeria: mundo },
  // Entre el recorrido y el plano no hay fundido: se mueve la cámara.
  sinFundido: (a, b) => a !== 'tatuaje' && b !== 'tatuaje',
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja"><a class="placa volver" href="#/" data-volver>${iconos.atras}<span>Volver</span></a>
      <div class="pasillo"><ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 45vw, 82vw', !i)}</li>`).join('')}</ul></div>
      <div class="letra"><svg class="hebra" viewBox="0 0 320 96" aria-hidden="true"><path pathLength="1" d="M286 -40C286 20 250 34 214 30C176 26 176 -6 204 -4C234 -2 226 44 184 54C120 70 60 60 -40 62"/></svg>${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}<a class="placa suelta" href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a></div></article>`;
    visor(caja);
  },
  alMostrar(v, id) {
    const antes = modo; modo = v; escena.hidden = v === 'tatuaje';
    $('#plano span').textContent = v === 'galeria' ? 'Seguir el hilo' : 'Ver el plano'; $('#plano').setAttribute('href', v === 'galeria' ? '#/' : '#/galeria');
    raiz.classList.toggle('imana', v === 'portada');
    if (v !== 'tatuaje' && antes !== 'tatuaje' && antes !== v && cam && !calma.matches) { cambio = { cam, a: v }; }
    if (v !== 'tatuaje') { if (g) { cancelAnimationFrame(pedido); pedido = 0; cuadro(performance.now()); } else medir(); }
  },
});
