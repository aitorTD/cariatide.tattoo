import { $, $$, tatuajes, titulo, partes, foto, iconos, mandos, visor, navegar, calma, alEntrar } from '/comun/app.js';
import { Planta, espiral } from '/jardin/vid.js';

const camino = $('#camino'), tapia = $('#tapia'), papel = $('#papel'), portada = $('[data-vista=portada]');
camino.innerHTML = tatuajes.map((t, i) => `<li class="${i % 2 ? 'd' : 'i'}"><svg class="vid" aria-hidden="true"></svg><a href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:760px) 420px, 60vw', i < 1)}</a><svg class="vid delante" aria-hidden="true"></svg><h2><a href="#/t/${i}">${titulo(t)}</a></h2></li>`).join('');
const plantas = new Map(); let W = 0, H = 0, ancho = false, listo = false;

function hero() {
  const h = tapia.clientHeight, fig = $('.figura', tapia), n = $('h1', tapia), top = ancho ? 0 : n.offsetTop + n.offsetHeight, u = ancho ? Math.min(1.75, h / 460) : Math.min(W, 620) / 390;
  const suelo = h - 34 * u, fh = Math.min(suelo - top - 99 * u, ancho ? W * .5 : W * 1.24), fw = fh * 272 / 857, cx = ancho ? W * .735 : W / 2;
  Object.assign(fig.style, { height: fh + 'px', width: fw + 'px', visibility: 'visible', left: cx - fw / 2 + 'px', top: suelo - fh + 'px' });
  const y0 = suelo - fh + 6, R = Math.min(W - cx - 24 * u, fh * (ancho ? .47 : .60)), P = new Planta($('.vid', tapia), $('.delante', tapia)); P.dura = 2.5;
  const m = (k) => (v) => [cx + k * v[0], v[1]], q = (y) => y0 + (suelo - y0) * y;
  const rama = [[0, y0], [R * .10, y0 - 26 * u], [R * .42, y0 - 34 * u], [R * .80, q(.06)], [R * .985, q(.26)], [R * .96, q(.52)], [R * .90, q(.72)], [R * .72, q(.90)], [R * .36, h - 15 * u]];
  const a = P.tallo([...rama.map(m(1)), ...(ancho ? [[cx - R * .4, h - 17 * u], [W / 2 + 70, h - 11]] : []), [W / 2, h]], 9.5 * u, { g0: .04, g1: .86, punta: 5.4 * Math.min(u, 1.3) }), b = P.tallo([...rama.slice(0, -1), [R * .56, q(.965)], [R * .34, q(.93)], [R * .35, q(.86)], [R * .46, q(.855)]].map(m(-1)), 9.5 * u, { g0: .04, g1: .86, punta: 1 });
  // Volutas interiores, una a cada lado de la figura.
  const hueco = R * .97 - fw * .42, vr = Math.min(hueco * .36, 96 * u), vx = fw * .42 + hueco * .50, vy = q(.37);
  for (const [s, k] of [[a, 1], [b, -1]]) {
    const v = P.tallo([[R * .985, q(.24)], [R * .95, q(.38)], ...espiral(vx, vy, vr, vr * .34, .75, 6.0, 18)].map(m(k)), 6 * u, { g0: .34, g1: .80, punta: 1 });
    const l = -k, H = (u0, g, t, tipo, tono, o) => P.hoja(s, u0, g * l, t * u, tipo, tono, o), V = (u0, g, t, tipo, tono, o) => P.hoja(v, u0, g * k, t * u, tipo, tono, o);
    H(.10, 46, 62, 'hb', 1); H(.17, -50, 46, 'hp', 2); H(.235, 50, 78, 'ha', 1); H(.31, -46, 40, 'hp', 3); H(.36, 42, 66, 'hb', 2); H(.475, -40, 64, 'ha', 1); H(.53, 40, 58, 'hb', 1); H(.62, -44, 62, 'hb', 2); H(.70, 44, 52, 'hp', 1); H(.79, -48, 58, 'ha', 1); if (k > 0) H(.90, 50, 50, 'hp', 2); else H(.86, 46, 44, 'hp', 2);
    H(.28, 60, 104, 'hc', 0, { capa: 'fondo' }); H(.44, 30, 96, 'ha', 0, { capa: 'fondo' }); H(.66, 36, 100, 'hb', 0, { capa: 'fondo' });
    V(.22, -40, 40, 'hp', 1); V(.42, -46, 44, 'hb', 2); V(.60, -50, 40, 'hp', 1); V(.13, 44, 34, 'hp', 3);
    P.suelta(cx + k * vx, vy, k * 20, vr * 1.25, 'fl', 3, .72); P.zarcillo(s, .40, l * 1, 13 * u, 3); P.zarcillo(s, .74, l * -1, 11 * u, 3);
  }
  P.suelta(cx - R * .40, q(.88), 0, 46 * u, 'fl', 3, .80);
  // El cesto se llena de acanto.
  for (const [dx, g, t, tipo, tono, n] of [[-.34, -66, 66, 'hb', 2, .10], [.34, 66, 66, 'hb', 2, .10], [-.2, -34, 72, 'ha', 1, .05], [.2, 34, 72, 'ha', 1, .05], [0, 0, 80, 'hc', 1, .0]]) P.suelta(cx + dx * fw, y0 + 8, g, t * u, tipo, tono, n, { capa: 'del', l: g < 0 ? -1 : 1 });
  return P;
}
function tramo(li, i) {
  const a = $('a', li), h = li.clientHeight, s = i % 2 ? 1 : -1, fw = a.offsetWidth, fh = a.offsetHeight, cx = a.offsetLeft + fw / 2, cy = a.offsetTop + fh / 2, u = fw / 234;
  const sep = 25 * u, rx = fw / 2 + sep, ry = fh / 2 + sep, P = new Planta($('.vid', li), $('.delante', li)); P.dura = 1.6;
  const o = (g, k = 1) => [cx + s * Math.cos(g) * rx * k, cy + Math.sin(g) * ry * k], c0 = W / 2, D = Math.PI / 180;
  const p = P.tallo([[c0, 0], [c0 + s * (Math.abs(cx + s * rx * .55 - c0) * .5 + 8), 9 * u], o(-62 * D, 1.03), o(-32 * D, 1.03), o(0, 1.0), o(30 * D, 1.05), ...(ancho ? [[cx + s * rx * .80, cy + ry * .84], [cx + s * rx * .40, h - 26 * u], [c0 + (cx - c0) * .45, h - 12 * u]] : [[cx + s * rx * .96, cy + ry * .86], [cx + s * rx * .80, h - 46 * u], [c0 + s * (cx * s - c0 * s + rx * .8) * .45, h - 10 * u]]), [c0, h]], 5.6 * Math.min(u, 1.3), { g0: 0, g1: .82, punta: 5.6 * Math.min(u, 1.3) });
  const r = P.tallo([[c0 + s * 14, 4 * u], [cx - s * rx * .30, cy - ry * 1.10], ...[-122, -148, -176, -205, -232, -254].map((g) => o(g * D, g < -240 ? 1.02 : 1.0)), ...espiral(cx + s * rx * .06, cy + ry * 1.0, 17 * u, 4 * u, s > 0 ? -2.6 : -.55, s * -5.2, 10)], 5 * Math.min(u, 1.3), { g0: .16, g1: .92, punta: .9 });
  const H = (q, x, g, t, tipo, tono, op) => P.hoja(q, x, g * s, t * u, tipo, tono, op);
  // Por fuera, hojas grandes en las esquinas del óvalo; por dentro, pequeñas, que pisan la foto.
  H(p, .235, -46, 74, 'ha', 1); H(p, .13, -44, 44, 'hp', 2); H(p, .33, -40, 46, 'hp', 2); H(p, .29, 34, 36, 'hp', 1, { capa: 'del' }); H(p, .46, -34, 40, 'hb', 1); H(p, .56, 40, 34, 'hp', 3, { capa: 'del' }); H(p, .64, -44, 62, 'hb', 1); H(p, .74, -46, 44, 'hp', 2); H(p, .88, -42, 46, 'hb', 1); H(p, .93, 44, 40, 'hp', 2);
  H(r, .16, 46, 70, 'ha', 2); H(r, .075, 42, 44, 'hp', 1); H(r, .255, 42, 48, 'hb', 1); H(r, .21, -36, 34, 'hp', 1, { capa: 'del' }); H(r, .39, 38, 42, 'hb', 2); H(r, .50, -40, 34, 'hp', 3, { capa: 'del' }); H(r, .53, 42, 62, 'ha', 1); H(r, .64, 46, 58, 'hb', 1); H(r, .72, 40, 38, 'hp', 2);
  H(p, .19, -20, 100, 'hc', 0, { capa: 'fondo' }); H(p, .60, -20, 104, 'ha', 0, { capa: 'fondo' }); H(r, .22, 20, 104, 'hc', 0, { capa: 'fondo' }); H(r, .57, 14, 104, 'hb', 0, { capa: 'fondo' });
  P.suelta(c0 + s * 4, 4 * u, -s * 96, 40 * u, 'hp', 1, .02, { l: -s }); P.suelta(c0 + s * 4, 4 * u, s * 100, 40 * u, 'hp', 1, .02, { l: s });
  P.suelta(cx + s * rx * .06, cy + ry * 1.0, 0, 44 * u, 'fl', 3, .84, { capa: 'del' });
  P.zarcillo(p, .40, -s, 9 * u, 3); P.zarcillo(r, .445, s, 9 * u, 3); P.zarcillo(p, .80, s, 12 * u, 3);
  return P;
}
function cierre() {
  const f = $('.raiz'), h = f.clientHeight, u = Math.min(W, 620) / 390, P = new Planta($('.vid', f)), s = tatuajes.length % 2 ? 1 : -1, R = Math.min(W * .4, 300), c = W / 2;
  const p = P.tallo([[c, 0], [c + s * R * .5, 12 * u], [c + s * R * .92, 44 * u], [c + s * R * .86, 92 * u], [c + s * R * .45, 112 * u], ...espiral(c, 82 * u, 34 * u, 8 * u, s > 0 ? .9 : Math.PI - .9, s * 6.6, 16)], 5.6 * Math.min(u, 1.3), { punta: 1 });
  for (const [x, g, t, k, n] of [[.12, -44, 48, 'hp', 1], [.24, -46, 66, 'ha', 1], [.34, 40, 44, 'hp', 2], [.40, -42, 60, 'hb', 2], [.52, -44, 50, 'hb', 1], [.64, -46, 44, 'hp', 1], [.78, -46, 38, 'hp', 2]]) P.hoja(p, x, g * s, t * u, k, n);
  P.suelta(c, 82 * u, 0, 62 * u, 'fl', 3, .82); return P;
}

// Crece lo que entra en pantalla; el resto ni se dibuja.
const todos = [tapia, ...camino.children, $('.raiz')], visibles = new Set(); let pedido = 0, u0 = 0, sy = 0, soplo = 0, dedo = null, lento = 0;
const crea = (e) => { if (!plantas.has(e)) { const i = [...camino.children].indexOf(e), P = e === tapia ? hero() : i < 0 ? cierre() : tramo(e, i); if (crecidas.has(e)) P.g = P.meta = 1; plantas.set(e, P); P.pinta(); } return plantas.get(e); }, crecidas = new Set();
const cerca = new IntersectionObserver((v) => { if (listo) v.forEach((x) => { if (x.isIntersecting) { crea(x.target); } }); }, { rootMargin: '90% 0px' });
const dentro = new IntersectionObserver((v) => { v.forEach((x) => { x.isIntersecting ? visibles.add(x.target) : visibles.delete(x.target); if (x.isIntersecting && listo && (x.intersectionRatio > .09 || x.intersectionRect.height > innerHeight * .12)) { crea(x.target).meta = 1; crecidas.add(x.target); } }); pedir(); }, { threshold: [0, .1, .17, .25, .4] });
const pedir = () => { if (!pedido && listo && !portada.hidden) { pedido = requestAnimationFrame(cuadro); } };
function cuadro(t) {
  pedido = 0; const dt = Math.min(.034, (t - u0) / 1000 || .016); lento = t - u0 > 26 && t - u0 < 200 ? lento + 1 : Math.max(0, lento - .5); u0 = t;
  const v = Math.max(-60, Math.min(60, scrollY - sy)); sy = scrollY; soplo += (v * .16 - soplo) * .25; if (Math.abs(soplo) < .05) soplo = 0;
  let vivo = false;
  for (const e of visibles) { const P = plantas.get(e); if (!P) continue; let d = null; if (dedo && dedo.v) { const r = e.getBoundingClientRect(); d = { x: dedo.x - r.left, y: dedo.y - r.top, v: dedo.v }; } if (P.paso(dt, lento > 12 || calma.matches ? 0 : soplo, d)) { P.pinta(); vivo = true; } else if (P.hecho !== P.g) P.pinta(); }
  if (dedo) dedo.v *= .8, Math.abs(dedo.v) < .2 && (dedo.v = 0);
  if (vivo || soplo) pedir();
}
addEventListener('scroll', pedir, { passive: true });
if (matchMedia('(hover:hover)').matches) portada.addEventListener('pointermove', (e) => { const v = dedo ? e.clientX - dedo.x : 0; dedo = { x: e.clientX, y: e.clientY, v: Math.max(-14, Math.min(14, v * .7 + (dedo?.v || 0) * .5)) }; pedir(); });
function medir() {
  const w = portada.clientWidth, h = innerHeight; if (!w || portada.hidden || (w === W && Math.abs(h - H) < 140 && listo)) return;
  W = w; H = h; ancho = w >= 760 && w > h; plantas.clear(); todos.forEach((e) => { cerca.unobserve(e); dentro.unobserve(e); }); if (!listo) return; todos.forEach((e) => { cerca.observe(e); dentro.observe(e); });
}
fetch('/jardin/hojas.svg').then((r) => r.text()).then((s) => { document.body.insertAdjacentHTML('afterbegin', s); $$('.seto a').forEach((a) => a.insertAdjacentHTML('afterbegin', '<svg viewBox="-30 -58 60 60" aria-hidden="true"><use href="#cp" class="k3"/></svg>')); if (document.readyState === 'complete') empezar(); else addEventListener('load', empezar); });
function empezar() { listo = true; W = 0; medir(); }
new ResizeObserver(medir).observe(portada);

// Galería: papel pintado de óvalos al tresbolillo, con una flor en cada hueco.
papel.innerHTML = tatuajes.map((t, i) => `<li><svg class="orla" viewBox="-100 -130 200 260" aria-hidden="true">${[33, 147, 213, 327].map((g) => { const a = (g - 90) * Math.PI / 180; return `<use href="#hc" class="k0" transform="translate(${Math.cos(a) * 58} ${Math.sin(a) * 74})rotate(${g})scale(.72)"/>`; }).join('')}${[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => `<use href="#ha" class="k${y > 0 ? 1 : 2}" transform="translate(${x * 9} ${-94 * y})scale(${x} ${y})rotate(52)scale(.5)"/><use href="#hp" class="k${y > 0 ? 2 : 1}" transform="translate(${x * 4} ${-96 * y})scale(${x} ${y})rotate(20)scale(.36)"/>`).join('')}<use href="#fl" class="k3" transform="translate(0 -104)scale(.34)"/></svg><a href="#/t/${i}" data-id="${i}">${foto(t, 0, '(min-width:1100px) 19vw, (min-width:760px) 30vw, 44vw', i < 4)}</a></li>`).join('');
alEntrar($$('.orla'), (o) => $$('use', o).forEach((u, i) => u.animate([{ scale: 0, rotate: i % 2 ? '40deg' : '-40deg' }, { scale: 1, rotate: '0deg' }], { duration: 900, delay: 60 * i, easing: 'cubic-bezier(.2,1.2,.3,1)', fill: 'backwards' })));

navegar({
  pintar(caja, t) {
    const { uno, resto } = partes(t);
    caja.innerHTML = `<article class="hoja"><div class="ramo">${['ai', 'ad', 'bi', 'bd'].map((c) => `<svg class="esq ${c}" viewBox="0 0 100 100" aria-hidden="true"><use href="#hc" class="k0" transform="translate(56 56)rotate(-45)scale(1.02)"/><use href="#ha" class="k1" transform="translate(40 66)rotate(-66)scale(-.66 .66)"/><use href="#ha" class="k1" transform="translate(66 40)rotate(-24)scale(.66)"/><use href="#hc" class="k2" transform="translate(52 52)rotate(-45)scale(.70)"/></svg>`).join('')}
      <ul class="tira">${t.fotos.map((_, i) => `<li>${foto(t, i, '(min-width:760px) 42vw, 80vw', !i)}</li>`).join('')}</ul></div>
      <a class="volver" href="#/" data-volver aria-label="Volver">${iconos.atras}</a>
      <div class="letra">${mandos(t.fotos.length)}<h1 data-foco tabindex="-1">${uno}</h1>${resto}<svg class="remate" viewBox="-60 -50 120 62" aria-hidden="true"><use href="#ha" class="k1" transform="rotate(-70)scale(-.44 .44)"/><use href="#ha" class="k1" transform="rotate(70)scale(.44)"/><use href="#cp" class="k3" transform="scale(.7)"/></svg></div></article>`;
    visor(caja);
    if (!calma.matches) $$('.esq use', caja).forEach((u, i) => u.animate([{ scale: 0, rotate: i % 2 ? '50deg' : '-50deg' }, { scale: 1, rotate: '0deg' }], { duration: 850, delay: 180 + (i % 4) * 70, easing: 'cubic-bezier(.2,1.2,.3,1)', fill: 'backwards' }));
  },
  alMostrar(v) { if (v === 'portada') { sy = scrollY; medir(); pedir(); } },
});
