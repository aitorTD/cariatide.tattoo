// La hora del cielo. Una vuelta son 12 fotos: mañana, tarde, puesta de sol, noche con estrellas y vuelta a amanecer.
import { $, $$, calma } from '/comun/app.js';
export const VUELTA = 12;
// Color del sol y del templo en cada uno de los seis cielos (los cielos están en mirador.css).
const soles = ['CE8F7F', 'CE8F7F', 'C9806F', 'C9705F', 'DDA58F', 'DDA58F'], piedras = ['B79AA8', 'A9849A', '8A5B75', '5F2F4B', '35162A', '1C0C17'], altos = ['F1EBDD', 'E3D8DF', 'D9BDC2', 'B98694', '6B3B56', '3A1C31'];
// Cielo, sitio del sol (izquierda a derecha y altura; 1 es ya bajo el mar) y noche.
const paso = [
  [0, .08, .17, 0], [.55, .2, .1, 0], [1, .34, .08, 0], [1.5, .48, .14, 0], [2, .6, .29, 0], [2.5, .68, .5, 0],
  [3, .74, .71, 0], [3.9, .78, .9, .1], [4.7, .8, 1.3, .7], [5, 0, 1.6, 1], [4.4, -.02, 1.3, .45], [2.6, 0, .74, 0],
];
const rgb = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (l, c) => { const a = Math.min(l.length - 1, Math.floor(c)), b = Math.min(l.length - 1, a + 1), x = rgb(l[a]), y = rgb(l[b]); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * (c - a)))})`; };

const cielo = $('.cielo'), sol = $('.sol'), brillo = $('.brillo'), cabo = $('.cabo'), estrellas = $('.estrellas'), oscuras = $('.de-noche'), tema = $('meta[name=theme-color]'), cuerpo = document.body;
const capas = [$$('.cielo > .horas > i'), $$('.mar .horas > i')];
let W = 0, HZ = 0, S = 0, MIRA = 0, h = 0, meta = 0, corre = 0, antes = 0, puesto = {}, turno = 0;
const pon = (k, v, f) => { if (puesto[k] !== v) { puesto[k] = v; f(v); } };
export function mideCielo() { W = cielo.clientWidth; HZ = $('.mar').offsetTop; S = sol.offsetWidth; MIRA = cuerpo.dataset.v === 'cerca' ? (W < innerHeight * 1.25 ? 1 : 2) : 0; puesto = {}; pinta(h); }
/** Las fotos que están a la vista: su sombra cae hacia el lado contrario al sol. Se ajusta en cada una, para no recalcular la página entera. */
export const sombra = { de: () => [] };
function pinta(k) {
  k = ((k % VUELTA) + VUELTA) % VUELTA; const a = Math.floor(k), b = (a + 1) % VUELTA, f = k - a; let [c, x, y, n] = paso[a].map((v, i) => v + (paso[b][i] - v) * f);
  // Con la foto delante, el sol va por donde se le ve: en el móvil asoma por arriba; en pantallas anchas baja por la derecha, hasta detrás del templo.
  if (MIRA === 1) { x *= 1.27; y -= .13 * Math.max(0, Math.min(1, (.8 - y) * 2)); } else if (MIRA) { x = .64 + x * .43; y += .2 * Math.max(0, 1 - y / .9); }
  // Cada cielo se funde sobre el anterior. Solo se ven dos a la vez.
  for (const [g, l] of capas.entries()) l.forEach((e, j) => { const o = j ? Math.max(0, Math.min(1, c - j + 1)) : 1, tapa = c >= j + 1; pon(`c${g}${j}`, tapa || !o ? 0 : +o.toFixed(3), (v) => { e.style.opacity = v; e.style.visibility = v ? 'visible' : 'hidden'; e.style.willChange = v ? 'opacity' : ''; }); });
  const color = mezcla(soles, c), px = x * (W - S), piedra = mezcla(piedras, c);
  sol.style.transform = `translate3d(${px.toFixed(1)}px,${(y * HZ).toFixed(1)}px,0)`;
  pon('filo', MIRA === 1 && y < .4 ? 0 : 1, (v) => { sol.style.borderColor = v ? '' : 'transparent'; });
  pon('sol', color, (v) => { sol.style.backgroundColor = v; brillo.style.color = v; });
  brillo.style.transform = `translate3d(${px.toFixed(1)}px,0,0)`; pon('br', Math.max(0, Math.min(.95, .3 + y * .75) * (y > 1 ? Math.max(0, 1 - (y - 1) * 4) : 1)).toFixed(3), (v) => { brillo.style.opacity = v; });
  pon('piedra', piedra, (v) => { cabo.style.color = v; });
  pon('noc', n.toFixed(3), (v) => { estrellas.style.opacity = MIRA ? v : v * .6; oscuras.style.opacity = v; });
  if (n) estrellas.style.transform = `translate3d(${(-(k - 7) * 14).toFixed(1)}px,${((k - 9) * 6).toFixed(1)}px,0)`;
  pon('noche', c > 3.45, (v) => cuerpo.classList.toggle('noche', v));
  const sx = Math.round((x - .4) * -88) / 2, sy = Math.round((20 - Math.min(1, y) * 13) * 2) / 2, s = `${sx},${sy}`;
  for (const e of sombra.de()) if (e.sombra !== s) { e.sombra = s; e.style.setProperty('--shx', `${sx}px`); e.style.setProperty('--shy', `${sy}px`); }
  if (!(turno++ % 9) || !corre) pon('tema', mezcla(altos, c), (v) => { tema.content = v; });
}
function anda(t) {
  const dt = Math.min(48, t - antes) || 16; antes = t; const d = ((meta - h) % VUELTA + VUELTA * 1.5) % VUELTA - VUELTA / 2;
  // Sigue al dedo con un poco de peso. Con saltos grandes no corre más de media vuelta por segundo: así no parpadea.
  const tope = 6.5 * dt / 1000, v = Math.max(-tope, Math.min(tope, d * (1 - Math.exp(-dt / 55)))); h += v;
  if (Math.abs(d) < .004) { h = meta; corre = 0; pinta(h); return; } pinta(h); corre = requestAnimationFrame(anda);
}
/** La hora a la que va el cielo, en horas enteras: al cambiar de pantalla se sigue desde aquí, sin saltos. */
export const ahora = () => Math.round(meta);
export function hora(k, ya) { meta = k; if (ya || calma.matches) { h = k; if (corre) cancelAnimationFrame(corre); corre = 0; return pinta(h); } if (!corre) { antes = performance.now(); corre = requestAnimationFrame(anda); } }
