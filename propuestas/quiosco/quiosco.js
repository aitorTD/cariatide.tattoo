import { $, $$, calma, iconos, partes, arrastrar } from '/comun/app.js';
import { tatuajes, temas } from './temas.js';
import { mece, arrastraCuerda } from './vaiven.js';

const raiz = document.documentElement, app = $('#app'), ancha = matchMedia('(min-width:760px) and (min-height:560px)'), vertical = matchMedia('(max-aspect-ratio:1/1)');
const inicio = $('#inicio'), pared = $('#pared'), ficha = $('#ficha'), buscar = $('#buscar'), paginas = $('#paginas'), piezas = $('#piezas'), q = $('#q'), resulta = $('#resulta');
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const tema = (id) => temas.find((t) => t.id === id);
const nombreDe = (z, busca) => busca ? `«${busca}»` : z ? tema(z).nombre : 'Todos';
const verLos = (n) => n === 1 ? 'Ver el único' : `Ver los ${n}`;

/* ---------- Dirección de cada pantalla ---------- */
const leer = (h = location.hash) => {
  const [camino, qs] = h.slice(2).split('?'), [a, b] = camino.split('/'), o = new URLSearchParams(qs), busca = o.get('q') || '';
  if (a === 't' && tatuajes[b]) return { v: 'ficha', id: +b, z: tema(o.get('z')) ? o.get('z') : '', q: busca, p: 0 };
  if (a === 'buscar') return { v: 'buscar', id: null, z: '', q: busca, p: 0 };
  if (a === 'todos' || tema(a)) return { v: 'pared', id: null, z: a === 'todos' ? '' : a, q: busca, p: Math.max(0, (parseInt(b) || 1) - 1) };
  return { v: 'inicio', id: null, z: '', q: '', p: 0 };
};
const ruta = ({ v, id, z, q: busca, p }) => {
  const o = new URLSearchParams(); if (busca) o.set('q', busca); if (v === 'ficha' && z) o.set('z', z); const s = String(o);
  return `#/${v === 'ficha' ? `t/${id}` : v === 'pared' ? (z || 'todos') + (p ? `/${p + 1}` : '') : v === 'buscar' ? 'buscar' : ''}${s ? `?${s}` : ''}`;
};
const filtra = (z, busca) => { const t = limpio(busca).split(/\s+/).filter(Boolean); return tatuajes.filter((x) => (!z || x.tema === z) && (!t.length || t.every((k) => limpio(`${x.texto} ${tema(x.tema).nombre}`).includes(k)))); };
let E = { v: '', id: null, z: '', q: '', p: 0 }, L = tatuajes, plan, chico = false;

/* ---------- Fotos ---------- */
const src = (f, g) => `/comun/piel/${g ? 'g' : 'p'}/${f}.webp`;
const imagen = (t, px, pronto) => `<img ${px > 250 ? `src="${src(t.fotos[0], 1)}" srcset="${src(t.fotos[0])} 480w, ${src(t.fotos[0], 1)} 900w" sizes="${Math.round(px)}px"` : `src="${src(t.fotos[0])}"`} width="900" height="1200" alt="${t.nombre}. Foto de ejemplo." draggable="false" decoding="async" ${pronto ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const cartel = (t, w, d, pronto) => `<a class="cartel" href="${ruta({ v: 'ficha', id: t.id, ...d })}" data-id="${t.id}" data-p="${(t.id * 7 + (t.id >> 1)) % 3}" style="--w:${w}px">${imagen(t, w, pronto)}<span class="ej">Foto de ejemplo</span></a>`;

/* ---------- Portada: siempre las mismas cuerdas, haya 14 tatuajes o 2000 ---------- */
const TOPE = () => ancha.matches ? 14 : 9;
function cuerda({ L: T, z = '', q: busca = '', grande, titulo, griego, base }) {
  const w = medida(grande), n = Math.min(T.length, TOPE()), sobra = T.length > n, h = ruta({ v: 'pared', z, q: busca, p: 0 });
  return `<section class="cuerda${grande ? ' grande-c' : ''}" data-cuerda="${z || (busca ? 'q' : 'todos')}"${base ? ` style="--base:${Math.round(n * (w + 22) + (sobra ? w : 0) + 90)}px"` : ''}><h2><a href="${h}">${titulo}${griego ? ` <span class="griego" lang="el">${griego}</span>` : ''}</a><a class="ver" href="${h}"${T.length === 1 || (busca && !sobra) ? ' hidden' : ''} aria-label="${verLos(T.length)}: ${titulo.replace(/<.*/, '')}">${verLos(T.length)}${iconos.sigue}</a><span class="flechas"><button type="button" data-va="-1" aria-label="Anteriores" disabled>${iconos.atras}</button><button type="button" data-va="1" aria-label="Siguientes">${iconos.sigue}</button></span></h2>
    <div class="tendido"><div class="hilo">${T.slice(0, n).map((t, i) => cartel(t, w, { z, q: busca }, grande && i < 2)).join('')}${sobra ? `<a class="cartel mas" data-p="1" href="${h}" style="--w:${w}px">${verLos(T.length)}${iconos.sigue}</a>` : ''}</div></div></section>`;
}
function medida(grande) {
  const W = app.clientWidth, H = innerHeight;
  if (ancha.matches) return grande ? Math.round(Math.max(270, Math.min(460, (H - 486) * .75 + 16, W * .36))) : W < 1000 ? 178 : 208;
  return W > H ? Math.round((H - 150) * (grande ? .72 : .62)) : Math.round(grande ? Math.min(W * .72, Math.max(232, (H - 428) * .75 + 12), 320) : Math.min(168, W * .41));
}
function montaInicio() {
  inicio.innerHTML = `<h1 class="oculto">Cariatide Tattoo</h1>${cuerda({ L: tatuajes, grande: true, titulo: 'Lo último', griego: 'τελευταία' })}<div class="temas">${temas.map((t) => { const T = filtra(t.id, ''); return T.length ? cuerda({ L: T, z: t.id, titulo: t.nombre, griego: t.griego, base: true }) : ''; }).join('')}</div>
    <footer class="zocalo"><i class="greca" aria-hidden="true"></i><div><i class="mascara m-figura" aria-hidden="true"></i><p><i class="mascara m-cariatide" aria-hidden="true"></i><i class="mascara m-tattoo" aria-hidden="true"></i><a href="${$('.banda .insta').href}" target="_blank" rel="noopener">${iconos.instagram}Instagram</a></p></div></footer>`;
  tiende(inicio);
}
/** Pone en marcha las cuerdas: se arrastran, llevan flechas y los carteles se mecen. */
function tiende(r) {
  $$('.tendido', r).forEach((s) => {
    mece(s, .9); arrastraCuerda(s); const [a, b] = $$('.flechas button', s.parentElement), f = $('.flechas', s.parentElement);
    const mira = () => { const tope = s.scrollWidth - s.clientWidth; f.hidden = tope < 4; a.disabled = s.scrollLeft < 4; b.disabled = s.scrollLeft > tope - 4; };
    s.addEventListener('scroll', mira, { passive: true }); requestAnimationFrame(mira);
    for (const x of [a, b]) x.addEventListener('click', () => s.scrollBy({ left: +x.dataset.va * s.clientWidth * .72, behavior: calma.matches ? 'instant' : 'smooth' }));
  });
}

/* ---------- La pared de un tema: cuántos carteles caben sin recortar ninguno ---------- */
function planear() {
  const W = app.clientWidth, H = paginas.clientHeight, A = ancha.matches, e = A ? 1 : .75, g = A ? 26 : 12, mg = A ? Math.max(22, W * .026) : 12, b = A ? 6 : 5;
  const ta = 43 * e - (A ? 8 : 10), cola = A ? 24 : 15, cabe = (n, min) => {
    let m = null;
    for (let r = 1; r < 7; r++) for (let c = 1; c < 14; c++) {
      const pq = Math.min(1, Math.max(.62, 1.02 - r * .11)), pt = 42 * pq + 3, w = Math.min((W - 2 * mg - (c - 1) * g) / c, ((H - ta) / r - pt - cola - 3 * b - 2) * .75 + 2 * b);
      if (w < min) continue; const v = Math.min(n, c * r) * 1e3 + (n < c * r ? w * 4 - c * r : w); if (!m || v > m.v) m = { c, r, w: Math.floor(w), v, pq, pt };
    }
    return m;
  };
  const m = cabe(L.length, A ? (chico ? 140 : 212) : W > H ? (chico ? 96 : 130) : (chico ? 104 : Math.min(150, W / 2 - 20))) || cabe(1, 60);
  m.w = Math.min(m.w, A ? 420 : 340); const alto = (m.w - 2 * b) / .75 + 3 * b + 2 + m.pt + cola, sobra = Math.max(0, H - ta - m.r * alto);
  plan = { ...m, por: m.c * m.r, alto: alto + sobra / (m.r + .35), g: Math.min(g * 2.4, g + Math.max(0, W - 2 * mg - m.c * m.w - (m.c - 1) * g) / (m.c + 1)), mg, ta: ta + sobra * .1 };
}
const total = () => Math.max(1, Math.ceil(L.length / plan.por));
function pintaPagina(p) {
  const a = p * plan.por, T = L.slice(a, a + plan.por), filas = [];
  for (let i = 0; i < plan.r; i++) { const f = T.slice(i * plan.c, (i + 1) * plan.c); if (f.length) filas.push(`<div class="fila"${f.length < plan.c && (i || p) ? ` style="justify-content:flex-start;padding-left:${(app.clientWidth - plan.c * plan.w - (plan.c - 1) * plan.g) / 2}px"` : ''}>${f.map((t) => cartel(t, plan.w, { z: E.z, q: E.q }, p === hojas?.p)).join('')}</div>`); }
  return `<div class="hoja" style="--ta:${plan.ta}px;--alto:${plan.alto}px;--g:${plan.g}px;--mg:${plan.mg}px;--pt:${plan.pt}px;--pq:${plan.pq}">${filas.join('')}</div>`;
}

/* ---------- Páginas que se pasan de lado: solo existen las que están cerca ---------- */
function pasador(caja, { pintar, alCambiar }) {
  let n = 0, p = 0, llenas = new Set(), marca = 0; arrastrar(caja); const vaiven = mece(caja, .62), ancho = () => caja.clientWidth || 1;
  const llena = () => {
    let nuevo = false; for (let i = Math.max(0, p - 1); i <= Math.min(n - 1, p + 2); i++) if (!llenas.has(i)) { caja.children[i].innerHTML = pintar(i); llenas.add(i); nuevo = true; }
    for (const i of llenas) if (Math.abs(i - p) > 4) { caja.children[i].textContent = ''; llenas.delete(i); nuevo = true; } if (nuevo) vaiven.cambia();
  };
  caja.addEventListener('scroll', () => { cancelAnimationFrame(marca); marca = requestAnimationFrame(() => { const x = Math.max(0, Math.min(n - 1, Math.round(caja.scrollLeft / ancho()))); if (x !== p && n) { p = x; llena(); alCambiar(p, n); } }); }, { passive: true });
  return {
    get p() { return p; }, get n() { return n; },
    monta(cuantas, en) { n = cuantas; p = Math.max(0, Math.min(n - 1, en)); llenas = new Set(); caja.replaceChildren(...Array.from({ length: n }, () => document.createElement('section'))); caja.scrollTo({ left: p * ancho(), behavior: 'instant' }); if (n) llena(); vaiven.quieto(); if (n) alCambiar(p, n); },
    ir(x, suave = true) { x = Math.max(0, Math.min(n - 1, x)); if (x === p) return; const cerca = Math.abs(x - p) < 3; if (!cerca) vaiven.quieto(); caja.scrollTo({ left: x * ancho(), behavior: suave && !calma.matches && cerca ? 'smooth' : 'instant' }); },
    hoja: () => caja.children[p], vacia() { n = 0; caja.textContent = ''; },
  };
}
const pasa = $('.pasa'), numeros = $('.numeros'), cuenta = $('output', pasa), [antes, luego] = $$('[data-paso]', pasa);
function marca(p, n) {
  const f = E.v === 'ficha'; antes.disabled = p <= 0; luego.disabled = p >= n - 1; pasa.classList.toggle('sola', n < 2);
  antes.setAttribute('aria-label', f ? 'Tatuaje anterior' : 'Página anterior'); luego.setAttribute('aria-label', f ? 'Tatuaje siguiente' : 'Página siguiente');
  if (f) { cuenta.textContent = `${p + 1} de ${n}`; return; }
  if (numeros.children.length !== n) numeros.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" data-n="${i}" aria-label="Página ${i + 1}">${i + 1}</button>`).join('');
  $('[aria-current]', numeros)?.removeAttribute('aria-current'); const b = numeros.children[p]; if (!b) return; b.setAttribute('aria-current', 'page');
  numeros.scrollTo({ left: b.offsetLeft - numeros.offsetLeft - (numeros.clientWidth - 48) / 2, behavior: calma.matches ? 'instant' : 'smooth' });
}
let guarda = 0; const apunta = () => { clearTimeout(guarda); guarda = setTimeout(() => history.replaceState(history.state, '', ruta(E)), 160); };
let hojas, fichas;
hojas = pasador(paginas, { pintar: pintaPagina, alCambiar(p, n) { if (E.v === 'pared') { if (E.p !== p) { E.p = p; apunta(); } marca(p, n); } } });
fichas = pasador(piezas, { pintar: pintaPieza, alCambiar(p, n) { if (E.v === 'ficha') { if (E.id !== L[p].id) { E.id = L[p].id; document.title = `${L[p].nombre} · Cariatide Tattoo`; apunta(); } marca(p, n); } } });

/* ---------- Un tatuaje ---------- */
const LUPA = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>';
function medidaFicha() {
  const W = app.clientWidth, H = piezas.clientHeight, A = ancha.matches, b = A ? 9 : 6, pt = A ? 74 : W > H ? 46 : 58, extra = 3 * b + 2;
  const lado = A && !vertical.matches || !A && W > H, alto = H - pt - (lado ? 22 : A ? 170 : 74), w = Math.min((alto - extra) * .75 + 2 * b, lado ? W * .56 : W - (A ? 90 : 20)); raiz.style.setProperty('--wf', `${Math.floor(w)}px`); return { w: Math.floor(w), pt };
}
function pintaPieza(i) {
  const t = L[i], { uno, resto } = partes(t), { w, pt } = medidaFicha(), z = tema(t.tema);
  return `<article class="pieza" style="--pt:${pt}px"><div class="colgada"><button type="button" class="cartel" data-id="${t.id}" data-p="${(t.id * 7 + (t.id >> 1)) % 3}" style="--w:${w}px" aria-label="Ampliar la foto de ${t.nombre}">${imagen(t, w, i === fichas?.p)}<span class="ej">Foto de ejemplo</span>${LUPA}</button></div><div class="dice"><div class="linea"><h2>${uno.replace(/\.$/, '')}</h2><a href="${ruta({ v: 'pared', z: t.tema, q: '', p: 0 })}" aria-label="Más tatuajes de ${z.nombre.toLowerCase()}">Más de ${z.nombre.toLowerCase()}</a></div>${resto}${t.fotos.length > 1 ? `<div class="otras">${t.fotos.map((f, k) => `<button type="button" data-foto-n="${f}" aria-label="Foto ${k + 1} de ${t.fotos.length}"${k ? '' : ' aria-current="true"'}><img src="${src(f)}" alt="" width="480" height="640"></button>`).join('')}</div>` : ''}</div></article>`;
}

/* ---------- Buscar ---------- */
$('#lista-temas').innerHTML = temas.map((t) => { const T = filtra(t.id, ''); return T.length ? `<li><a href="#/${t.id}"><b>${t.nombre}</b><span class="n">${T.length}</span><span class="tres" aria-hidden="true">${T.slice(0, 3).map((x, i) => `<img src="${src(x.fotos[0])}" alt="" style="--i:${i}" width="480" height="640" loading="lazy">`).join('')}</span></a></li>` : ''; }).join('');
function pintaBusca() {
  if (q.value.trim() !== E.q) q.value = E.q; const T = E.q ? filtra('', E.q) : []; $('#lista-temas').hidden = T.length > 0;
  resulta.innerHTML = !E.q ? '' : T.length ? cuerda({ L: T, q: E.q, grande: true, titulo: T.length === 1 ? '1 tatuaje' : `${T.length} tatuajes` }) : '<p class="nada"></p>';
  if (E.q && !T.length) $('.nada', resulta).textContent = `No hay ninguno con «${E.q}». Prueba con otra palabra o elige un tema.`; if (T.length) tiende(resulta);
}
let teclea = 0;
q.addEventListener('input', () => { clearTimeout(teclea); teclea = setTimeout(() => { const v = q.value.trim(); if (v === E.q) return; E.q = v; pintaBusca(); if (v) empuja(resulta, 260); history.replaceState(history.state, '', ruta(E)); }, 130); });
$('#buscar form').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });

/* ---------- Cambiar de pantalla ---------- */
let vt; const sitio = {};
function transita(A, cambio, B) {
  if (!E.v || calma.matches || !document.startViewTransition || document.hidden) { cambio(); return; }
  vt?.skipTransition(); const a = A(); if (a) a.style.viewTransitionName = 'foto'; let b;
  const v = vt = document.startViewTransition(() => { if (a) a.style.viewTransitionName = ''; cambio(); b = B(); if (b) b.style.viewTransitionName = 'foto'; });
  v.ready.catch(() => {}); v.finished.finally(() => { if (b) b.style.viewTransitionName = ''; if (vt === v) vt = null; });
}
const vistas = { inicio, pared, ficha, buscar };
const enPantalla = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.right > 8 && r.left < innerWidth - 8 && r.bottom > 60 && r.top < innerHeight - 40 ? e : null; };
/** El cartel que se tocó (o el mismo tatuaje en la pantalla a la que se vuelve). */
const cartelDe = (id, cual) => {
  if (E.v === 'ficha') return $('.cartel', fichas.hoja()); if (E.v === 'pared') return $(`.cartel[data-id="${id}"]`, hojas.hoja() || paginas);
  const en = cual && $(`[data-cuerda="${cual}"]`, vistas[E.v]), e = en && $(`.cartel[data-id="${id}"]`, en); if (!e) return null;
  if (!enPantalla(e)) { const s = e.closest('.tendido'); s.scrollTo({ left: e.offsetLeft - (s.clientWidth - e.offsetWidth) / 2, behavior: 'instant' }); } return enPantalla(e);
};
const deCuerda = (n) => n.z || (n.q ? 'q' : 'todos');
function guardaSitio() { const s = vistas[E.v]; if (E.v === 'inicio' || E.v === 'buscar') sitio[E.v] = { y: app.scrollTop, x: $$('.tendido', s).map((t) => t.scrollLeft) }; }
function repon(v) { const s = sitio[v]; app.scrollTo({ top: s?.y || 0, behavior: 'instant' }); $$('.tendido', vistas[v]).forEach((t, i) => t.scrollTo({ left: s?.x[i] || 0, behavior: 'instant' })); }
function titula() {
  const n = E.v === 'buscar' ? 'Buscar' : nombreDe(E.z, E.q), t = $('#titulo'); t.textContent = n; if (E.v === 'pared') { const s = document.createElement('span'); s.textContent = ` ${L.length}`; t.append(s); }
  const d = $('.donde'); d.textContent = n; const s = document.createElement('span'); s.className = 'n'; s.textContent = L.length === 1 ? '1 tatuaje' : `${L.length} tatuajes`; d.append(s);
  $$('#indice a').forEach((a) => a.toggleAttribute('data-es', false)); for (const a of $$('#indice a,.pestanas a[data-v],.banda .lupa')) { const es = a.dataset.z ? E.v !== 'buscar' && E.z === a.dataset.z : a.dataset.v ? a.dataset.v === E.v : E.v === 'buscar'; if (es) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
  document.title = `${E.v === 'ficha' ? tatuajes[E.id].nombre : E.v === 'inicio' ? 'El quiosco' : n} · Cariatide Tattoo`;
}
function aplica(n) {
  const era = E, cambioLista = n.z !== era.z || n.q !== era.q;
  const cambio = () => {
    guardaSitio(); E = { ...n }; app.dataset.v = E.v; for (const [k, s] of Object.entries(vistas)) s.hidden = k !== E.v;
    if (E.v === 'pared' || E.v === 'ficha') { L = filtra(E.z, E.q); if (E.v === 'ficha' && !L.some((t) => t.id === E.id)) { E.z = E.q = ''; L = tatuajes; } }
    if (E.v === 'inicio') { if (!inicio.firstChild) montaInicio(); repon('inicio'); midelona(); }
    if (E.v === 'buscar') { if (era.v !== 'ficha' || !resulta.firstChild) { pintaBusca(); sitio.buscar = null; } repon('buscar'); if (!E.q && era.v && matchMedia('(pointer:fine)').matches) q.focus({ preventScroll: true }); }
    if (E.v === 'pared') { app.scrollTop = 0; planear(); if (era.v === 'ficha') { const i = L.findIndex((t) => t.id === era.id); if (i >= 0) E.p = Math.floor(i / plan.por); } hojas.monta(total(), E.p); E.p = hojas.p; }
    if (E.v === 'ficha') { app.scrollTop = 0; fichas.monta(L.length, L.findIndex((t) => t.id === E.id)); } else fichas.vacia();
    titula();
  };
  const abre = E.v !== 'ficha' && n.v === 'ficha', cierra = E.v === 'ficha' && n.v !== 'ficha' && !(n.v === 'pared' && cambioLista);
  transita(() => abre ? cartelDe(n.id, deCuerda(n)) : cierra ? cartelDe() : null, cambio, () => abre ? cartelDe() : cierra ? cartelDe(era.id, deCuerda(era)) : null);
}
function ve(n, modo = 'push') { clearTimeout(guarda); if (E.v && modo === 'push') history.replaceState(history.state, '', ruta(E)); history[`${modo}State`]({ dentro: modo === 'push' || history.state?.dentro }, '', ruta(n)); aplica(n); }

/* ---------- Lupa ---------- */
const lupa = $('#lupa'), mesa = $('.mesa', lupa); arrastrar(mesa);
function amplia(b, e) {
  const i = $('img', b), r = i.getBoundingClientRect(), fx = e.detail ? (e.clientX - r.left) / r.width : .5, fy = e.detail ? (e.clientY - r.top) / r.height : .42, w = Math.max(r.width * 2.1, innerWidth * (ancha.matches ? .72 : 1.9));
  mesa.innerHTML = `<img src="${i.currentSrc.replace('/p/', '/g/')}" width="${Math.round(w)}" height="${Math.round(w / .75)}" alt="${i.alt}" draggable="false">`; lupa.showModal(); mesa.scrollTo({ left: fx * w - innerWidth / 2, top: fy * w / .75 - innerHeight / 2, behavior: 'instant' });
  if (!calma.matches) $('img', mesa).animate([{ transform: `scale(${r.width / w})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }, { transform: 'none', transformOrigin: `${fx * 100}% ${fy * 100}%` }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
}
lupa.addEventListener('click', (e) => { if (e.target.closest('.mesa,button')) lupa.close(); });

/* ---------- Toques y teclas ---------- */
$('#indice').innerHTML = temas.map((t) => `<a href="#/${t.id}" data-z="${t.id}">${t.nombre}</a>`).join('');
document.addEventListener('click', (e) => {
  const c = e.target.closest('.colgada .cartel'); if (c) return amplia(c, e);
  const f = e.target.closest('[data-foto-n]'); if (f) { const x = f.closest('.pieza'), i = $('.cartel img', x); i.removeAttribute('srcset'); i.src = src(f.dataset.fotoN, 1); $$('[data-foto-n]', x).forEach((y) => y === f ? y.setAttribute('aria-current', 'true') : y.removeAttribute('aria-current')); return; }
  const n = e.target.closest('[data-n]'); if (n) return hojas.ir(+n.dataset.n);
  const d = e.target.closest('[data-paso]'); if (d) { const v = E.v === 'ficha' ? fichas : hojas; return v.ir(v.p + +d.dataset.paso); }
  if (e.target.closest('[data-tamano]')) return cambiaTamano();
  const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const h = a.getAttribute('href');
  if (h === ruta(E)) return E.v === 'inicio' ? app.scrollTo({ top: 0, behavior: calma.matches ? 'instant' : 'smooth' }) : undefined;
  ve(leer(h));
});
$('#volver').addEventListener('click', () => { if (history.state?.dentro) return history.back(); ve(E.v === 'ficha' ? { v: 'pared', id: null, z: E.z, q: E.q, p: 0 } : { v: 'inicio', id: null, z: '', q: '', p: 0 }, 'replace'); });
const pon = () => { raiz.classList.toggle('chico', chico); const [a, b] = $$('[data-tamano]'), t = chico ? 'Fotos más grandes' : 'Más fotos por página'; a.setAttribute('aria-label', t); b.innerHTML = `<span>${t}</span>${a.innerHTML}`; b.setAttribute('aria-label', t); };
function cambiaTamano() { const i = hojas.p * plan.por; transita(() => null, () => { chico = !chico; pon(); planear(); E.p = Math.floor(i / plan.por); hojas.monta(total(), E.p); apunta(); }, () => null); }
addEventListener('popstate', () => { if (lupa.open) lupa.close(); aplica(leer()); });
addEventListener('keydown', (e) => {
  if (lupa.open || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Escape' && (E.v === 'ficha' || E.v === 'pared')) return $('#volver').click();
  const v = { ficha: fichas, pared: hojas }[E.v], d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (v && d) { e.preventDefault(); v.ir(v.p + d); }
});
let rueda = 0; pared.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 12) return; const t = performance.now(); if (t - rueda < 420) return; rueda = t; hojas.ir(hojas.p + Math.sign(e.deltaY)); }, { passive: true });

/* ---------- El toldo se queda arriba enseñando solo el borde ---------- */
let lona = 0;
function midelona() { const l = $('.lona'), r = $('.rotulo').offsetHeight; lona = ancha.matches ? r : Math.max(0, r - 6); $('#toldo').style.setProperty('--suelta', `${lona}px`); l.style.setProperty('--lona', `${l.offsetHeight}px`); for (const x of [$('.faldon'), $('main')]) x.style.setProperty('--lona', `${l.offsetHeight}px`); }
app.addEventListener('scroll', () => { if (E.v === 'inicio') app.classList.toggle('pegado', app.scrollTop > lona - 10); }, { passive: true });

let tam = 0, WH = '';
new ResizeObserver(() => { clearTimeout(tam); tam = setTimeout(() => {
  const k = `${innerWidth}x${innerHeight}`; if (k === WH || document.activeElement === q && !ancha.matches && innerWidth === +WH.split('x')[0]) return; WH = k; midelona();
  if (E.v === 'inicio') { guardaSitio(); montaInicio(); repon('inicio'); } else inicio.textContent = '';
  if (E.v === 'buscar') pintaBusca(); if (E.v === 'pared') { const i = hojas.p * plan.por; planear(); hojas.monta(total(), Math.floor(i / plan.por)); } if (E.v === 'ficha') fichas.monta(L.length, fichas.p);
}, 90); }).observe(document.body);

/* ---------- Arranque: se desenrolla el toldo y las cuerdas traen los carteles ---------- */
/** Trae los carteles desde un lado, como quien tira de la cuerda. */
function empuja(r, d, ms = 900) { if (calma.matches) return; $$('.tendido', r).slice(0, ancha.matches ? 4 : 3).forEach((s, i) => s.vaiven?.trae(d * (i % 2 ? -1 : 1), ms + i * 130)); }
pon(); WH = `${innerWidth}x${innerHeight}`; const uno = leer(); aplica(uno);
midelona(); if (E.v === 'inicio' && !calma.matches) { raiz.classList.add('entra'); setTimeout(() => raiz.classList.remove('entra'), 1900); empuja(inicio, innerWidth * 1.05, 1250); }
