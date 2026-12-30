import { $, $$, calma, iconos, partes, arrastrar, alEntrar } from '/comun/app.js';
import { tatuajes, zonas } from '/comun/zonas.js';
import { cinta, reparte } from '/comun/cinta.js';

const raiz = document.documentElement, cuerpo = document.body, inicio = $('#inicio'), sala = $('#sala'), escena = $('#escena'), dice = $('#dice'), caja = $('#cinta'), q = $('#q'), elige = $('#zona');
const ancha = matchMedia('(min-aspect-ratio:5/4)'), alta = matchMedia('(min-height:640px)');
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const zona = (id) => zonas.find((z) => z.id === id);
const EN = { hombro: 'el hombro', espalda: 'la espalda', brazo: 'el brazo', antebrazo: 'el antebrazo', muslo: 'el muslo', gemelo: 'el gemelo', tobillo: 'el tobillo' };
const instante = (s = true) => (s && !calma.matches ? 'smooth' : 'instant');

/* ---------- Dirección de cada pantalla ---------- */
const leer = (h = location.hash) => {
  const [camino, qs] = h.slice(2).split('?'), [a, b] = camino.split('/'), o = new URLSearchParams(qs), z = zona(o.get('z')) ? o.get('z') : '', busca = o.get('q') || '';
  if (a === 'ver') return { v: 'cerca', id: tatuajes[b] ? +b : null, z, q: busca };
  if (a === 'todos') return { v: 'lejos', id: null, z, q: busca, foco: o.has('b') };
  return { v: 'inicio', id: null, z: '', q: '' };
};
const ruta = ({ v, id, z = '', q: busca = '' }) => {
  if (v === 'inicio') return '#/'; const o = new URLSearchParams(); if (z) o.set('z', z); if (busca) o.set('q', busca); const s = String(o);
  return `#/${v === 'cerca' ? `ver${id == null ? '' : `/${id}`}` : 'todos'}${s ? `?${s}` : ''}`;
};
/** Busca por el principio de cada palabra: «sol» no encuentra «girasol». */
const filtra = (z, busca) => { const k = limpio(busca).split(/\s+/).filter(Boolean); return tatuajes.filter((t) => (!z || t.zona === z) && (!k.length || k.every((x) => ` ${limpio(`${t.texto} ${t.zona}`)}`.replace(/[^a-z0-9]+/g, ' ').includes(` ${x}`)))); };
let E = { v: '', id: null, z: '', q: '' }, L = tatuajes, i = 0;

/* ---------- Fotos ---------- */
const src = (f, g) => `/comun/piel/${g ? 'g' : 'p'}/${f}.webp`;
const img = (t, sizes, pronto) => `<img src="${src(t.fotos[0], 1)}" srcset="${src(t.fotos[0])} 480w, ${src(t.fotos[0], 1)} 900w" sizes="${sizes}" width="900" height="1200" alt="${t.nombre}. Foto de ejemplo." draggable="false" decoding="async" ${pronto ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const EJ = '<span class="ej">Foto de ejemplo</span>', tono = (t) => `--tono:rgb(${t.tono})`;

/* ---------- Portada: mide lo mismo con 14 tatuajes que con 2000 ---------- */
{
  const uno = tatuajes.find((t) => t.fotos[0] === '17') || tatuajes[0], p = $('#primera'), h = ruta({ v: 'cerca', id: uno.id }); p.href = $('.portada .ovalo').href = h; p.dataset.id = uno.id; $('.portada .ovalo').dataset.de = 'primera';
  if (uno.fotos[0] !== '17') { const m = $('img', p); m.src = src(uno.fotos[0], 1); m.srcset = `${src(uno.fotos[0])} 480w, ${src(uno.fotos[0], 1)} 900w`; m.alt = `${uno.nombre}. Foto de ejemplo.`; }
  const K = [1.12, .8, 1, .74, 1.06, .86], ult = tatuajes.filter((t) => t !== uno).slice(0, 6);
  $('#linea').innerHTML = ult.map((t, k) => `<li style="--k:${K[k]}"><a href="${ruta({ v: 'cerca', id: t.id })}" data-id="${t.id}"><span class="obra" style="${tono(t)}">${img(t, `(min-aspect-ratio:5/4) ${Math.round(K[k] * 24)}vw, ${Math.round(K[k] * 62)}vw`)}${EJ}</span><b>${t.nombre}</b></a></li>`).join('') + `<li class="fin-l"><a class="ovalo" href="#/todos">Ver los ${tatuajes.length}</a></li>`;
  arrastrar($('#linea'));
  const usadas = new Set(); $('#tambores').innerHTML = zonas.map((z) => { const T = tatuajes.filter((t) => t.zona === z.id), t = T.find((x) => !usadas.has(x.dibujo)) || T[0]; usadas.add(t.dibujo); return `<li><a href="${ruta({ v: 'cerca', z: z.id, id: t.id })}" data-id="${t.id}"><div><b>${z.nombre}</b><span>${z.n}</span></div><i>${img(t, '(min-aspect-ratio:5/4) 34vw, 66vw')}</i></a></li>`; }).join('');
  const h2 = tatuajes.find((t) => t.fotos.length > 1 && t.texto.includes('\n') && t !== uno) || tatuajes.find((t) => t.texto.includes('\n')) || tatuajes[0], { uno: a, resto } = partes(h2), d = ruta({ v: 'cerca', id: h2.id });
  $('#historia').innerHTML = `<div class="par">${h2.fotos.slice(0, 2).map((f, k) => `<a class="obra" ${k ? 'tabindex="-1" aria-hidden="true"' : `data-id="${h2.id}"`} href="${d}" style="${tono(h2)}">${img({ ...h2, fotos: [f] }, k ? '30vw' : '(min-aspect-ratio:5/4) 38vw, 60vw')}${k ? '' : EJ}</a>`).join('')}</div><div class="texto"><h2>${a.replace(/\.$/, '')}</h2>${resto}<p class="accion"><a class="ovalo" href="${d}" data-de="historia">Ver este tatuaje</a></p></div>`;
  // Los dibujos que más se repiten; el resto se encuentra escribiendo.
  const cuenta = new Map(); for (const t of tatuajes) cuenta.set(t.nombre, (cuenta.get(t.nombre) || 0) + 1);
  const N = [...cuenta].sort((x, y) => y[1] - x[1]).slice(0, 24).map(([n]) => n);
  $('#nombres').innerHTML = N.map((n) => { const t = tatuajes.find((x) => x.nombre === n); return `<a href="${ruta({ v: 'cerca', q: n, id: t.id })}" data-f="${t.fotos[0]}">${n}</a>`; }).join(', ') + '.';
  const m = $('.muestra img'); let ya = ''; const ensena = (a) => { if (!a || !ancha.matches || a.dataset.f === ya) return; ya = a.dataset.f; m.src = src(ya, 1); m.hidden = false; if (!calma.matches) m.decode?.().then(() => m.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' })).catch(() => {}); };
  $('#nombres').addEventListener('pointerover', (e) => e.pointerType === 'mouse' && ensena(e.target.closest('a'))); $('#nombres').addEventListener('focusin', (e) => ensena(e.target.closest('a')));
  new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); ensena($('#nombres a')); } }, { rootMargin: '300px' }).observe($('.indice'));
  $('.indice form').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#q0').value.trim(); $('#q0').blur(); ve({ v: 'lejos', id: null, z: '', q: v }); });
  alEntrar($$('.linea li'), (e) => { const k = [...e.parentElement.children].indexOf(e); e.animate([{ transform: `translateX(${90 + k * 26}px)` }, { transform: 'none' }], { duration: 900, delay: k * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
}
/** La foto que se acerca: la escala inicial depende del tamaño de la pantalla. */
const cerca = $('.cerca'), lejana = $('.lejana');
function midezoom() {
  raiz.classList.toggle('con-zoom', !calma.matches); if (calma.matches || inicio.hidden) return;
  const W = $('.quieta').clientWidth, H = innerHeight, A = ancha.matches, w = A ? Math.min(W * .42, H * .64) : Math.min(W * .74, H * .5), F = lejana.offsetWidth || 1; lejana.style.setProperty('--s0', w / F);
  // Al principio cuelga en su sitio; al final, el dibujo queda en el centro.
  const baja = A ? H * .09 : H * .17, lado = A ? W * .16 : 0, x = $('.quieta .ej').style; lejana.style.setProperty('--baja', baja); lejana.style.setProperty('--lado', lado);
  x.setProperty('--ex', `${Math.round(W / 2 + lado - .55 * w + 12)}px`); x.setProperty('--ey', `${Math.round(H / 2 - baja - .373 * w / .75 + 12)}px`);
}
if (!CSS.supports('animation-timeline:view()')) addEventListener('scroll', () => { if (inicio.hidden) return; const r = cerca.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight) / .96)); $('.quieta').style.setProperty('--p', p); }, { passive: true });

/* ---------- La sala: la pared y la luz cambian a la vez que pasa la foto ---------- */
const luz = $('.fondo .luz'), tema = $('meta[name=theme-color]');
let pared = [214, 163, 154];
function pintaPared(x) {
  const a = Math.max(0, Math.min(L.length - 1, Math.floor(x))), b = Math.min(L.length - 1, a + 1), f = Math.max(0, Math.min(1, x - a)); if (!L[a]) return;
  pared = L[a].tono.map((c, k) => Math.round(c + (L[b].tono[k] - c) * f)); sala.style.backgroundColor = `rgb(${pared})`;
  if (!calma.matches) luz.style.transform = `translate3d(${(Math.sin(x * .8) * 7).toFixed(2)}%,0,0) skewX(${(Math.sin(x * .8 + .5) * -5).toFixed(2)}deg)`;
}
const laminas = () => escena.children, ancho = () => escena.clientWidth || 1; let llenas = new Set(), wf = 300, marca = 0;
function mide() { const W = escena.clientWidth, H = escena.clientHeight, A = ancha.matches, m = A ? Math.max(16, Math.min(40, innerHeight * .04)) : 0; wf = Math.floor(Math.min(W - (A ? 2 * m : innerWidth < 700 ? 40 : 90), (H - (A ? 2 * m : 14)) * .75)); sala.style.setProperty('--wf', `${wf}px`); }
const lamina = (k) => `<button type="button" class="obra" data-id="${L[k].id}" style="${tono(L[k])}" aria-label="Ver ${L[k].nombre} a pantalla completa"${k === i ? '' : ' tabindex="-1"'}>${img(L[k], `${wf}px`, k === i)}${EJ}</button>`;
function llena() {
  for (let k = Math.max(0, i - 1); k <= Math.min(L.length - 1, i + 1); k++) if (!llenas.has(k)) { laminas()[k].innerHTML = lamina(k); llenas.add(k); }
  for (const k of llenas) if (Math.abs(k - i) > 3) { laminas()[k].textContent = ''; llenas.delete(k); } else { const b = laminas()[k].firstChild; if (b) b.tabIndex = k === i ? 0 : -1; }
}
const cuentaDe = () => `${i + 1} de ${L.length}`;
function pintaDice(anima) {
  const t = L[i], { uno, resto } = partes(t), z = zona(t.zona);
  dice.innerHTML = `<div class="titulo"><h2>${uno.replace(/\.$/, '')}</h2><span class="cuenta" aria-hidden="true">${cuentaDe()}</span></div>${resto ? `<div class="texto">${resto}</div>` : ''}${t.fotos.length > 1 ? `<div class="otras">${t.fotos.map((f, k) => `<button type="button" data-f="${f}" aria-label="Foto ${k + 1} de ${t.fotos.length}"${k ? '' : ' aria-current="true"'}><img src="${src(f)}" alt="" width="480" height="640"></button>`).join('')}</div>` : ''}${E.z !== t.zona && z.n > 1 ? `<a class="mas" href="${ruta({ v: 'cerca', z: t.zona, id: t.id })}">Ver más en ${EN[t.zona]}</a>` : ''}`;
  if (anima && !calma.matches) dice.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
  $('#pasa output').textContent = cuentaDe(); const [a, b] = $$('#pasa button'); a.disabled = i === 0; b.disabled = i === L.length - 1;
}
let guarda = 0; const apunta = () => { clearTimeout(guarda); guarda = setTimeout(() => { history.replaceState(history.state, '', ruta(E)); tema.content = `rgb(${pared})`; }, 180); };
function pon(k, { suave = false, cinta: c = true } = {}) { i = k; E.id = L[k].id; $('#cerca').scrollTop = 0; llena(); pintaDice(true); if (c) tira.marca(k, suave); document.title = `${L[k].nombre} · Cariatide Tattoo`; apunta(); }
escena.addEventListener('scroll', () => { cancelAnimationFrame(marca); marca = requestAnimationFrame(() => { if (E.v !== 'cerca') return; const x = escena.scrollLeft / ancho(); pintaPared(x); const k = Math.max(0, Math.min(L.length - 1, Math.round(x))); if (k !== i) pon(k, { suave: true }); }); }, { passive: true });
escena.addEventListener('touchstart', () => tira.suelta(), { passive: true });
/** Ir a un tatuaje. Si está lejos, la foto cambia sin recorrer todas las de en medio. */
function va(k, { salta = false, cinta: c = true } = {}) {
  k = Math.max(0, Math.min(L.length - 1, k)); if (k === i) return; if (c) tira.suelta();
  if (!salta && Math.abs(k - i) < 2 && !calma.matches) return escena.scrollTo({ left: k * ancho(), behavior: 'smooth' });
  pon(k, { cinta: c }); escena.scrollTo({ left: k * ancho(), behavior: 'instant' }); pintaPared(k);
  if (!calma.matches) { const m = $('img', laminas()[k]); m?.getAnimations().forEach((x) => x.cancel()); if (!salta) m?.animate([{ transform: 'scale(1.18)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }
}
const tira = cinta(caja, { enlace: (t) => ruta({ v: 'cerca', id: t.id, z: E.z, q: E.q }), alMover: (k) => va(k, { salta: true, cinta: false }) });

/* ---------- Montar las dos distancias ---------- */
function montaCerca() {
  mide(); escena.replaceChildren(...L.map(() => document.createElement('section'))); llenas = new Set(); escena.scrollTo({ left: i * ancho(), behavior: 'instant' }); llena(); pintaDice(); pintaPared(i); tema.content = `rgb(${pared})`;
  const W = caja.clientWidth, A = ancha.matches, H = innerHeight;
  if (A) { const h = H < 640 ? 52 : Math.round(Math.min(74, H * .072)), w = Math.round(h * .75), filas = H < 640 ? 1 : H < 860 ? 2 : 3, r = Math.min(filas, Math.max(1, Math.ceil(L.length / Math.floor((W - 8) / (w + 5))))); caja.style.height = `${r * (h + 5) + 9}px`; tira.monta(L, { filas: r, w, h, g: 5, mg: 0 }); }
  else { caja.style.height = ''; const h = innerWidth < 700 ? 58 : 60, w = Math.round(h * .75); tira.monta(L, { filas: 1, tira: true, w, h, g: 6, mg: Math.round((W - w) / 2) }); }
  tira.marca(i);
}
function montaLejos() {
  caja.style.height = ''; const A = ancha.matches, W = caja.clientWidth, H = caja.clientHeight; $('#nada').textContent = L.length ? '' : `No hay ninguno con «${E.q}». Prueba con otra palabra.`;
  const p = reparte(L.length, W, H, { min: A ? (H < 420 ? 84 : 128) : innerWidth < 700 ? 92 : 128, g: A ? 10 : 6, mg: Math.round(parseFloat(getComputedStyle($('#busca')).marginRight)) || 20, tope: A ? 420 : 300 });
  tira.monta(L, p); if (i >= 0 && L[i]) tira.marca(i); pintaPared(Math.max(0, i)); tema.content = `rgb(${pared})`;
}
function pintaMandos() {
  const T = tatuajes.length; elige.innerHTML = `<option value="">Todas las zonas</option>${zonas.map((z) => `<option value="${z.id}">${z.nombre} (${z.n})</option>`).join('')}`; elige.value = E.z;
  $('#zonas').innerHTML = [{ id: '', nombre: 'Todos', n: T }, ...zonas].map((z) => `<a href="${ruta({ v: E.v, z: z.id })}"${E.z === z.id && !E.q ? ' aria-current="true"' : ''}>${z.nombre}<span>${z.n}</span></a>`).join('');
  $('#cambia').href = ruta({ v: 'lejos', z: E.z, q: E.q }); $('#cambia span').textContent = E.q ? `«${E.q}»` : 'Ver todos'; $('#cambia').setAttribute('aria-label', 'Ver todos juntos'); if (q.value.trim() !== E.q) q.value = E.q;
  $$('#barra a').forEach((a) => { const es = a.getAttribute('href') === '#/' ? E.v === 'inicio' : a.getAttribute('href').startsWith('#/todos') && E.v === 'lejos'; if (es) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}

/* ---------- Cambiar de pantalla ---------- */
let vt, y = 0, desde = null;
const enPantalla = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.right > 8 && r.left < innerWidth - 8 && r.bottom > 40 && r.top < innerHeight - 40 ? e : null; };
const fotoDe = (id) => E.v === 'cerca' ? $('.obra', laminas()[i]) : E.v === 'lejos' ? enPantalla(tira.de(L.findIndex((t) => t.id === id))) : enPantalla(desde && desde.isConnected && +desde.dataset.id === id ? (desde.querySelector('.obra,i') || desde) : $$(`#inicio [data-id="${id}"]`).map((a) => a.querySelector('.obra,i') || a).find(enPantalla));
function aplica(n) {
  const era = E, mueve = era.v && !calma.matches && document.startViewTransition && !document.hidden, clave = n.v === 'cerca' ? n.id ?? L[0].id : era.v === 'cerca' ? era.id : null;
  const cambio = () => {
    if (E.v === 'inicio') y = scrollY; const mismas = n.z === era.z && n.q === era.q; E = { v: n.v, id: n.id, z: n.z, q: n.q };
    cuerpo.dataset.v = E.v; inicio.hidden = E.v !== 'inicio'; sala.hidden = E.v === 'inicio';
    if (E.v === 'inicio') { sala.style.backgroundColor = ''; scrollTo({ top: era.v ? y : 0, behavior: 'instant' }); midezoom(); cabeza(); document.title = 'La sala · Cariatide Tattoo'; tema.content = '#D6A39A'; pintaMandos(); return; }
    sala.dataset.modo = E.v; L = filtra(E.z, E.q); if (E.v === 'cerca' && !L.length) { E.z = E.q = ''; L = tatuajes; }
    if (E.v === 'cerca') { i = Math.max(0, L.findIndex((t) => t.id === E.id)); E.id = L[i].id; pintaMandos(); montaCerca(); document.title = `${L[i].nombre} · Cariatide Tattoo`; }
    else { i = era.v === 'cerca' && mismas ? L.findIndex((t) => t.id === era.id) : -1; pintaMandos(); montaLejos(); document.title = `${E.z ? zona(E.z).nombre : 'Todos'} · Cariatide Tattoo`; if (n.foco && matchMedia('(pointer:fine)').matches) q.focus({ preventScroll: true }); }
  };
  if (!mueve) return cambio();
  vt?.skipTransition(); const a = clave != null && era.v !== n.v ? fotoDe(clave) : null; if (a) a.style.viewTransitionName = 'foto'; let b;
  const v = vt = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; cambio(); b = a && fotoDe(clave); if (b) b.style.viewTransitionName = 'foto'; });
  v.ready.catch(() => {}); v.finished.finally(() => { if (b) b.style.viewTransitionName = ''; if (vt === v) vt = null; });
}
function ve(n, modo = 'push') { clearTimeout(guarda); if (E.v && modo === 'push') history.replaceState(history.state, '', ruta(E)); history[`${modo}State`]({ dentro: modo === 'push' || history.state?.dentro }, '', ruta(n)); aplica(n); }
const vuelve = () => history.state?.dentro ? history.back() : ve({ v: 'inicio', id: null, z: '', q: '' }, 'replace');

/* ---------- Foto a pantalla completa ---------- */
const lupa = $('#lupa'), mesa = $('.mesa', lupa); arrastrar(mesa);
function amplia(b, fx = .5, fy = .45) {
  const m = $('img', b), r = m.getBoundingClientRect(), w = Math.max(r.width * (ancha.matches ? 1.9 : 2.1), innerWidth * (ancha.matches ? .7 : 1.8)); lupa.style.setProperty('--tono', `rgb(${pared})`);
  mesa.innerHTML = `<img src="${m.currentSrc.replace('/p/', '/g/')}" width="${Math.round(w)}" height="${Math.round(w / .75)}" alt="${m.alt}" draggable="false">`; lupa.showModal(); mesa.scrollTo({ left: fx * w - innerWidth / 2, top: fy * w / .75 - innerHeight / 2, behavior: 'instant' });
  if (!calma.matches) $('img', mesa).animate([{ transform: `scale(${r.width / w})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }, { transform: 'none', transformOrigin: `${fx * 100}% ${fy * 100}%` }], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' });
}
lupa.addEventListener('click', (e) => { if (e.target.closest('.mesa,button')) lupa.close(); });

/* ---------- Toques, gestos y teclas ---------- */
document.addEventListener('click', (e) => {
  const o = e.target.closest('#escena .obra'); if (o) { const r = o.getBoundingClientRect(); return amplia(o, e.detail ? (e.clientX - r.left) / r.width : .5, e.detail ? (e.clientY - r.top) / r.height : .45); }
  const f = e.target.closest('#dice [data-f]'); if (f) { const m = $('img', laminas()[i]); m.removeAttribute('srcset'); m.src = src(f.dataset.f, 1); if (!calma.matches) m.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 260 }); $$('#dice [data-f]').forEach((x) => x === f ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); return; }
  const p = e.target.closest('[data-paso]'); if (p) return va(i + +p.dataset.paso);
  const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
  if (E.v === 'cerca' && a.matches('.mini')) return va(+a.dataset.i);
  const h = a.getAttribute('href'), n = leer(h); if (h === ruta(E)) { if (n.v === 'inicio') scrollTo({ top: 0, behavior: instante() }); return; }
  desde = a.dataset.de === 'primera' ? $('#primera') : a.dataset.de === 'historia' ? $('#historia .obra') : a; if (E.v === 'lejos' && n.v === 'lejos') { ve(n, 'replace'); if (n.foco) q.focus({ preventScroll: true }); return; } ve(n);
});
$('#volver').addEventListener('click', vuelve);
elige.addEventListener('change', () => ve({ v: E.v, id: null, z: elige.value, q: E.v === 'lejos' ? E.q : '' }, 'replace'));
let teclea = 0; q.addEventListener('input', () => { clearTimeout(teclea); teclea = setTimeout(() => { const v = q.value.trim(); if (v === E.q || E.v !== 'lejos') return; E.q = v; if (v) E.z = ''; L = filtra(E.z, v); i = -1; pintaMandos(); montaLejos(); history.replaceState(history.state, '', ruta(E)); if (!calma.matches) caja.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220 }); }, 130); });
$('#busca').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });
let rueda = 0;
escena.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); if (e.deltaY > 6) lejos(); return; } if (!ancha.matches || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 10) return; const t = performance.now(); if (t - rueda < 380) return; rueda = t; va(i + Math.sign(e.deltaY)); }, { passive: false });
// Con dos dedos: juntar aleja hasta ver todos; separar acerca la foto.
const lejos = () => { if (E.v === 'cerca' && !vt) ve({ v: 'lejos', id: null, z: E.z, q: E.q }); }; let pinza = 0;
const lado = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
sala.addEventListener('touchstart', (e) => { pinza = e.touches.length === 2 ? lado(e.touches) : 0; }, { passive: true });
sala.addEventListener('touchmove', (e) => { if (!pinza || e.touches.length !== 2) return; e.preventDefault(); const k = lado(e.touches) / pinza; if (E.v === 'cerca' && k < .8) { pinza = 0; lejos(); } else if (E.v === 'cerca' && k > 1.22) { pinza = 0; amplia($('.obra', laminas()[i])); } else if (E.v === 'lejos' && k > 1.22 && L.length) { pinza = 0; const r = caja.getBoundingClientRect(), m = document.elementFromPoint((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2)?.closest('.mini'); if (r && m) m.click(); } }, { passive: false });
addEventListener('popstate', () => { if (lupa.open) lupa.close(); const n = leer(); if (n.v === 'cerca' && E.v === 'cerca' && n.z === E.z && n.q === E.q && n.id === E.id) return; aplica(n); });
addEventListener('keydown', (e) => {
  if (lupa.open || e.metaKey || e.ctrlKey || e.altKey || E.v === 'inicio' || e.target.matches?.('select')) return; if (e.key === 'Escape') return vuelve(); if (E.v !== 'cerca') return;
  const d = { ArrowLeft: -1, ArrowRight: 1, Home: -1e5, End: 1e5 }[e.key]; if (d) { e.preventDefault(); va(i + d); }
});
// Con el ratón se arrastra como con el dedo: basta un tirón corto para pasar.
{ let x0 = 0, s0 = 0, k0 = 0, tira2 = false, movido = false;
  escena.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; tira2 = true; movido = false; x0 = e.clientX; s0 = escena.scrollLeft; k0 = i; tira.suelta(); });
  addEventListener('pointermove', (e) => { if (!tira2) return; const d = e.clientX - x0; if (!movido && Math.abs(d) < 6) return; movido = true; escena.classList.add('arrastra'); escena.scrollLeft = s0 - d; });
  addEventListener('pointerup', (e) => { if (!tira2) return; tira2 = false; if (!movido) return; const d = e.clientX - x0, k = Math.max(0, Math.min(L.length - 1, Math.abs(d) > 60 ? k0 - Math.sign(d) : k0)); escena.scrollTo({ left: k * ancho(), behavior: instante() }); setTimeout(() => escena.classList.remove('arrastra'), 420); });
  escena.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true); escena.addEventListener('dragstart', (e) => e.preventDefault()); }

/* ---------- El menú del ordenador vuelve al subir ---------- */
let yy = 0; const cab = $('#cabeza');
function cabeza() { const s = scrollY; cab.classList.toggle('fijo', s > innerHeight * .8 && (s < yy - 2 || (s <= yy && cab.classList.contains('fijo')))); yy = s; }
addEventListener('scroll', () => { if (E.v === 'inicio') cabeza(); }, { passive: true });

let tam = 0, WH = `${innerWidth}x${innerHeight}`;
new ResizeObserver(() => { clearTimeout(tam); tam = setTimeout(() => {
  const k = `${innerWidth}x${innerHeight}`; if (k === WH || document.activeElement === q && !ancha.matches && innerWidth === +WH.split('x')[0]) return; WH = k; midezoom(); if (E.v === 'cerca') montaCerca(); if (E.v === 'lejos') montaLejos();
}, 90); }).observe(cuerpo);
calma.addEventListener('change', midezoom);

history.scrollRestoration = 'manual'; aplica(leer());
setTimeout(() => raiz.classList.remove('entra'), 2600);
