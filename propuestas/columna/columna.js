import { $, $$, calma, iconos, partes, arrastrar } from '/comun/app.js';
import { tatuajes, zonas } from './datos.js';

const raiz = document.documentElement, ancha = matchMedia('(min-width:760px) and (min-height:560px)');
const paginas = $('#paginas'), piezas = $('#piezas'), lista = $('#lista'), ficha = $('#ficha'), buscador = $('#buscador'), q = $('#q'), figura = $('#fig');
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const poligono = (z) => `polygon(${z.luz.map(([x, y]) => `${(x / 2.72).toFixed(1)}% ${(y / 8.57).toFixed(2)}%`).join()})`;
const zona = (id) => zonas.find((z) => z.id === id);
const son = (n) => n === 1 ? '1 tatuaje' : `${n} tatuajes`;

/* ---------- La figura: se ilumina la zona elegida ---------- */
const FALTA = '<svg viewBox="0 0 272 857"><path d="M187 384C187 412 191 440 194 470C196 496 192 516 195 536C198 552 208 558 215 550C222 541 219 522 219 502C221 470 224 430 222 384"/></svg>';
$$('.fig').forEach(viste);
function viste(f) { f.innerHTML = `<i class="mascara m-figura"></i><i class="mascara m-figura luz"></i>${FALTA}`; return f; }
function ilumina(f, id) { const l = $('.luz', f); if (!l) return; if (id) { l.style.clipPath = poligono(zona(id)); l.style.opacity = 1; } else l.style.opacity = 0; }
const mini = (id) => `<span class="fig mini" data-mini="${id}" aria-hidden="true"></span>`;
const vesteMinis = (r) => $$('[data-mini]', r).forEach((f) => ilumina(viste(f), f.dataset.mini));

/* ---------- Dirección de cada pantalla ---------- */
const leer = () => {
  const [camino, qs] = location.hash.slice(2).split('?'), [a, b] = camino.split('/'), o = new URLSearchParams(qs), busca = o.get('q') || '';
  if (a === 't' && tatuajes[b]) return { id: +b, z: zona(o.get('z')) ? o.get('z') : '', q: busca, p: 0 };
  return { id: null, z: zona(a) ? a : '', q: busca, p: Math.max(0, (parseInt(b) || 1) - 1) };
};
const ruta = ({ id, z, q: busca, p }) => {
  const o = new URLSearchParams(); if (busca) o.set('q', busca); if (id != null && z) o.set('z', z);
  const s = String(o); return `#/${id != null ? `t/${id}` : (z || (p ? 'todos' : '')) + (p ? `/${p + 1}` : '')}${s ? `?${s}` : ''}`;
};
const conPalabra = (busca) => { const t = limpio(busca).split(/\s+/).filter(Boolean); return t.length ? tatuajes.filter((x) => { const s = limpio(`${x.texto} ${zona(x.zona).nombre}`); return t.every((k) => s.includes(k)); }) : tatuajes; };
const filtra = (z, busca) => conPalabra(busca).filter((t) => !z || t.zona === z);

let E = { id: null, z: '', q: '', p: 0 }, L = tatuajes, plan, chico = false;

/* ---------- Fotos ---------- */
const src = (f, g) => `/columna/fotos/${g ? 'g' : 'p'}/${f}.webp`;
const imagen = (t, px, pronto, f = t.fotos[0]) => `<img ${px > 250 ? `src="${src(f, 1)}" srcset="${src(f)} 480w, ${src(f, 1)} 900w" sizes="${Math.round(px)}px"` : `src="${src(f)}"`} width="900" height="1200" alt="${t.nombre}, ${zona(t.zona).nombre.toLowerCase()}. Foto de ejemplo." draggable="false" decoding="async"${pronto ? ' fetchpriority="high"' : ''}>`;
const celda = (t, px, i = 0, pronto) => `<a class="foto" href="${ruta({ ...E, id: t.id })}" data-id="${t.id}" style="--i:${i}">${imagen(t, px, pronto)}<span class="ej">Foto de ejemplo</span></a>`;

/* ---------- Cuántas fotos caben: siempre páginas enteras, con las fotos casi sin recortar ---------- */
function planear() {
  const W = lista.clientWidth, H = paginas.clientHeight, cs = getComputedStyle(raiz), g = ancha.matches ? 8 : 4;
  const red = $('.red', sonda), w = red.clientWidth, h = red.clientHeight;
  const min = ancha.matches ? (chico ? Math.max(140, w / 7.4) : Math.max(200, w / 4.7)) : (chico ? 108 : Math.min(165, w / 2 - 4));
  let m = null;
  for (const corte of [.8, .66, .4]) {
    for (let c = 1; c < 13; c++) for (let r = 1; r < 9; r++) {
      const a = (w - (c - 1) * g) / c, b = (h - (r - 1) * g) / r; if (a < min || b < 60) continue;
      const k = Math.min(a / b / .75, .75 / (a / b)); if (k < corte) continue;
      if (!m || c * r > m.c * m.r || (c * r === m.c * m.r && k > m.k)) m = { c, r, k, px: a };
    }
    if (m) break;
  }
  // Si hay pocos, se enseñan más grandes en vez de dejar la página medio vacía
  const { c: C, r: F } = m || {};
  if (m && L.length < C * F) for (let c = 1; c <= C; c++) for (let r = 1; r <= F; r++) {
    if (c * r < L.length) continue; const b = (h - (r - 1) * g) / r, a = Math.min((w - (c - 1) * g) / c, b * .75); if (a > Math.min(m.px, (h - (m.r - 1) * g) / m.r * .75) * 1.08) m = { c, r, px: a };
  }
  m ||= { c: 2, r: 1, px: w / 2 }; const alta = (h - (m.r - 1) * g) / m.r; m.px = Math.min(m.px, alta * .86); m.marco = Math.max(0, (w - m.c * m.px - (m.c - 1) * g) / 2); plan = { ...m, por: m.c * m.r, W, H, cab: 0 };
  // Portada: solo cuando no hay nada elegido
  if (ancha.matches) {
    let o = { v: 0 };
    for (let k = 0; k < 6; k++) { let alto = h; const total = (x) => x * .75 + k * ((x - g) / 2 * .75 + g); if (total(alto) > w) alto = (w - k * g + k * g * .375) / (.75 + k * .375); const v = alto * alto * .75 * (1 + k / 2) * (alto > h * .8 ? 1 : .7); if (v > o.v) o = { v, k, alto, f: Math.min(1.17, w / total(alto)) }; }
    const peq = (w - 16) / 3 / .75, grande = w / .75;
    plan.o = !o.k && grande * .88 + 8 + peq < h ? { abajo: true, n: 4, alto: Math.min(grande, h - 8 - peq) } : { ...o, n: 1 + 2 * o.k };
  } else {
    const tumbado = W > H, mx = Math.round(tumbado ? 20 : W * .05), LW = tumbado ? H * .82 : W - 2 * mx, col = Math.round(tumbado ? mx * 2 + LW * .41 : Math.min(W * .41, 230));
    const arriba = (tumbado ? 12 : 18) + LW * .182 + (tumbado ? 18 : 60) + parseFloat(getComputedStyle($('header')).paddingTop), an = W - col - 4, util = H - arriba;
    const alto = tumbado ? util : Math.min(an / .75, util - 56), sobra = util - alto - 4, peq = (an - 4) / 2 / .75;
    plan.o = { tumbado, mx, LW, col, arriba, an: tumbado ? alto * .75 : an, estrecha: !tumbado && alto < an / .75 - 1, alto, n: tumbado ? Math.floor((an + 4) / (alto * .75 + 4)) : sobra > peq + 60 ? 3 : 1, fh: tumbado ? H - LW * .27 - 72 : Math.min(H - arriba - 54, (col - 22) * 3.15) };
  }
}
const sonda = document.createElement('section'); sonda.className = 'hoja'; sonda.style.cssText = 'visibility:hidden;height:auto;position:absolute;inset:0 0 calc(var(--pie) + var(--sb))'; sonda.setAttribute('aria-hidden', 'true'); sonda.innerHTML = '<div class="red"></div>';
const portada = () => !E.z && !E.q;
const ini = () => portada() ? Math.min(plan.o.n, L.length) : 0;
const total = () => (portada() ? 1 : 0) + Math.ceil((L.length - ini()) / plan.por);
const paginaDe = (i) => i < ini() ? 0 : (portada() ? 1 : 0) + Math.floor((i - ini()) / plan.por);
const primeroDe = (p) => portada() ? (p ? ini() + (p - 1) * plan.por : 0) : p * plan.por;

function pintaHoja(p) {
  if (!p && portada()) return ancha.matches ? portadaAncha() : portadaMovil();
  const a = primeroDe(p); return `<div class="red" style="--c:${plan.c};--r:${plan.r};padding:0 ${ancha.matches ? 0 : plan.marco}px;${ancha.matches ? `max-width:${plan.c * plan.px + (plan.c - 1) * 8}px` : ''}">${L.slice(a, a + plan.por).map((t, i) => celda(t, plan.px, i, i < 2)).join('')}</div>`;
}
function portadaAncha() {
  if (plan.o.abajo) return `<div class="ancha abajo" style="--h:${plan.o.alto}px">${L.slice(0, 4).map((t, i) => celda(t, i ? 200 : 500, i, !i)).join('')}</div>`;
  const { k, alto, n, f } = plan.o, h = (alto - 8) / 2;
  return `<div class="ancha" style="--k:${k};--h:${h}px;--w1:${alto * .75 * f}px;--w2:${h * .75 * f}px">${L.slice(0, n).map((t, i) => celda(t, i ? h * .75 : alto * .75, i, !i)).join('')}</div>`;
}
function portadaMovil() {
  const o = plan.o, letras = '<i class="mascara m-cariatide letras"></i>';
  return `<div class="hoja portada${o.tumbado ? ' tumbada' : ''}" style="--LW:${o.LW}px;--mx:${o.mx}px;--col:${o.col}px;--arriba:${o.arriba}px;--fh:${o.fh}px">${letras}
    <button type="button" class="pilar" data-abrir aria-label="Buscar tatuajes por zona del cuerpo"><i class="mascara m-cariatide letras dentro"></i><i class="mascara m-tattoo"></i><span class="fig">${viste(document.createElement('span')).innerHTML}</span><b>Elige una zona</b></button>
    <div class="ultimos"><a class="insta" href="${$('header .insta').href}" target="_blank" rel="noopener">Instagram</a>${celda(L[0], o.an, 0, true).replace('style="', o.estrecha ? `style="aspect-ratio:${o.an}/${Math.round(o.alto)};` : 'style="')}${o.n > 1 ? `<div class="mas">${L.slice(1, o.n).map((t, i) => celda(t, o.tumbado ? o.an : o.an / 2, i + 1)).join('')}</div>` : ''}<button type="button" class="todos" data-sigue>Ver los ${tatuajes.length}${iconos.sigue}</button></div></div>`;
}

/* ---------- Un pasador de páginas: solo existen las que están cerca, haya 14 o 2000 ---------- */
function pasador(caja, { clase, pintar, alCambiar, alLlenar }) {
  let n = 0, p = 0, llenas = new Set(), marca = 0;
  arrastrar(caja);
  const ancho = () => caja.clientWidth || 1;
  const llena = () => {
    for (let i = Math.max(0, p - 1); i <= Math.min(n - 1, p + 2); i++) if (!llenas.has(i)) { caja.children[i].innerHTML = pintar(i); llenas.add(i); alLlenar?.(caja.children[i]); }
    for (const i of llenas) if (Math.abs(i - p) > 4) { caja.children[i].textContent = ''; llenas.delete(i); }
  };
  caja.addEventListener('scroll', () => { cancelAnimationFrame(marca); marca = requestAnimationFrame(() => { const x = Math.max(0, Math.min(n - 1, Math.round(caja.scrollLeft / ancho()))); if (x !== p) { p = x; llena(); alCambiar(p, n); } }); }, { passive: true });
  return {
    get p() { return p; }, get n() { return n; },
    monta(cuantas, en) { n = cuantas; p = Math.max(0, Math.min(n - 1, en)); llenas = new Set(); caja.replaceChildren(...Array.from({ length: n }, () => { const s = document.createElement('section'); s.className = clase; return s; })); caja.scrollTo({ left: p * ancho(), behavior: 'instant' }); if (n) llena(); alCambiar(p, n); },
    ir(x, suave = true) { x = Math.max(0, Math.min(n - 1, x)); caja.scrollTo({ left: x * ancho(), behavior: suave && !calma.matches && Math.abs(x - p) < 3 ? 'smooth' : 'instant' }); },
    coloca() { caja.scrollTo({ left: p * ancho(), behavior: 'instant' }); },
    hoja: () => caja.children[p],
  };
}
/** Barra de dentículos: un diente por página. Se toca, se arrastra o se mueve con el teclado. */
function regla(caja, nombre, ir) {
  caja.innerHTML = `<button type="button" aria-label="${nombre} anterior">${iconos.atras}</button><div class="dientes" role="slider" tabindex="0" aria-label="${nombre}" aria-valuemin="1"><output></output></div><button type="button" aria-label="${nombre} siguiente">${iconos.sigue}</button>`;
  const [a, b] = $$('button', caja), d = $('.dientes', caja), t = $('output', d); let n = 0, p = 0, D = [];
  const dedo = (e) => { const r = D[0].getBoundingClientRect(), s = D.at(-1).getBoundingClientRect(), f = Math.max(0, Math.min(.9999, (e.clientX - r.left) / (s.right - r.left))); D.forEach((x, i) => x.style.setProperty('--y', (1 + 1.5 * Math.exp(-((((i + .5) / D.length - f) * (s.right - r.left) / 26) ** 2))).toFixed(2))); const v = Math.floor(f * n); if (v !== p) ir(v, false); };
  const suelta = () => D.forEach((x) => x.style.removeProperty('--y'));
  d.addEventListener('pointerdown', (e) => { if (n < 2 || e.button) return; d.setPointerCapture(e.pointerId); dedo(e); });
  d.addEventListener('pointermove', (e) => { if (d.hasPointerCapture(e.pointerId)) dedo(e); });
  d.addEventListener('pointerup', suelta); d.addEventListener('pointercancel', suelta);
  d.addEventListener('keydown', (e) => { const x = { Home: 0, End: n - 1, PageUp: p - 5, PageDown: p + 5 }[e.key]; if (x !== undefined) { e.preventDefault(); ir(x, false); } });
  a.addEventListener('click', () => ir(p - 1)); b.addEventListener('click', () => ir(p + 1));
  return (pagina, paginasTotal) => {
    p = pagina; const caben = Math.max(1, Math.min(paginasTotal, Math.floor(d.clientWidth / 9)));
    if (paginasTotal !== n || D.length !== caben) { n = paginasTotal; D.forEach((x) => x.remove()); D = Array.from({ length: caben }, () => document.createElement('i')); d.prepend(...D); d.setAttribute('aria-valuemax', n); }
    const es = Math.min(caben - 1, Math.floor((p + .5) / n * caben)); D.forEach((x, i) => x.classList.toggle('es', i === es));
    t.textContent = `${p + 1} de ${n}`; d.setAttribute('aria-valuenow', p + 1); d.setAttribute('aria-valuetext', `${nombre} ${p + 1} de ${n}`); a.disabled = p <= 0; b.disabled = p >= n - 1; caja.classList.toggle('sola', n < 2);
  };
}

/* ---------- Lista ---------- */
let guarda = 0;
const apunta = () => { clearTimeout(guarda); guarda = setTimeout(() => { if (!raiz.hasAttribute('data-panel')) history.replaceState(history.state, '', ruta(E)); }, 160); };
const marcaLista = regla($('#regla-lista'), 'Página', (p, s) => hojas.ir(p, s));
const hojas = pasador(paginas, { clase: 'hoja', pintar: pintaHoja, alCambiar(p, n) { if (E.id == null) { E.p = p; apunta(); } marcaLista(p, n); lista.classList.toggle('en-portada', !p && portada()); } });
function montaLista() {
  L = filtra(E.z, E.q); planear();
  $('#titulo').innerHTML = `${E.z ? zona(E.z).nombre : E.q ? '' : 'Todos'}${E.q ? `${E.z ? ', ' : ''}<q></q>` : ''} <span>${L.length}</span>`; if (E.q) $('#titulo q').textContent = E.q;
  hojas.monta(total(), E.p); pintaIndice();
}
/* ---------- Un tatuaje ---------- */
const LUPA = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>';
function pintaPieza(i) {
  const t = L[i], { uno, resto } = partes(t);
  return `<article class="pieza"><button type="button" class="grande" aria-label="Ampliar la foto">${imagen(t, 800, i === fichas?.p)}<span class="ej">Foto de ejemplo</span>${LUPA}</button><div class="dice"><div class="linea"><h2>${uno.replace(/\.$/, '')}</h2><a class="sitio" href="${ruta({ id: null, z: t.zona, q: '', p: 0 })}" aria-label="Ver más tatuajes en ${zona(t.zona).nombre.toLowerCase()}">${mini(t.zona)}${zona(t.zona).nombre}</a></div>${resto}${t.fotos.length > 1 ? `<div class="otras">${t.fotos.map((f, k) => `<button type="button" data-foto-n="${f}" aria-label="Foto ${k + 1} de ${t.fotos.length}"${k ? '' : ' aria-current="true"'}><img src="${src(f)}" alt="" width="480" height="640"></button>`).join('')}</div>` : ''}</div></article>`;
}
const marcaFicha = regla($('#regla-ficha'), 'Tatuaje', (p, s) => fichas.ir(p, s));
let fichas; fichas = pasador(piezas, { clase: 'hoja', pintar: pintaPieza, alLlenar: vesteMinis, alCambiar(p, n) { if (E.id != null) { E.id = L[p].id; apunta(); if (ancha.matches) ilumina(figura, L[p].zona); } marcaFicha(p, n); } });

/* ---------- Transiciones: la foto tocada crece, la zona nueva entra ---------- */
let vt;
function transita(paso, antes, cambio, despues) {
  if (calma.matches || !document.startViewTransition || document.hidden) { cambio(); return; }
  vt?.skipTransition(); raiz.dataset.paso = paso; const A = antes().filter(([e]) => e); A.forEach(([e, n]) => { e.style.viewTransitionName = n; }); let B = [];
  const v = vt = document.startViewTransition(() => { A.forEach(([e]) => { e.style.viewTransitionName = ''; }); cambio(); B = despues().filter(([e]) => e); B.forEach(([e, n]) => { e.style.viewTransitionName = n; }); });
  v.ready.catch(() => {});
  v.finished.finally(() => { B.forEach(([e]) => { e.style.viewTransitionName = ''; }); if (vt === v) { vt = null; delete raiz.dataset.paso; } });
}
const visibles = () => $$('.foto', hojas.hoja() || paginas).map((e) => [e, `foto-${e.dataset.id}`]);
const enLista = (id) => $(`.foto[data-id="${id}"]`, hojas.hoja() || paginas), enFicha = () => $('.grande', fichas.hoja() || piezas);

function aplica(n) {
  const era = E, lee = n.id != null, leia = era.id != null, panel = raiz.hasAttribute('data-panel');
  const muestra = () => {
    delete raiz.dataset.panel; $('main').inert = false;
    if (!lee && leia && n.z === era.z && n.q === era.q) { const i = L.findIndex((t) => t.id === era.id); if (i >= 0) n.p = paginaDe(i); }
    E = { ...n }; if (q.value !== E.q) q.value = E.q;
    ficha.hidden = !lee; lista.style.visibility = lee ? 'hidden' : '';
    if (lee) { if (n.z !== era.z || n.q !== era.q || !hojas.n) { E.id = null; montaLista(); E.id = n.id; } let i = L.findIndex((t) => t.id === n.id); if (i < 0) { E.z = E.q = ''; E.id = null; montaLista(); E.id = n.id; i = n.id; } fichas.monta(L.length, i); }
    else if (n.z !== era.z || n.q !== era.q || !hojas.n) { montaLista(); piezas.textContent = ''; } else { hojas.ir(n.p, false); piezas.textContent = ''; pintaIndice(); }
    document.title = `${lee ? tatuajes[n.id].nombre : n.z ? zona(n.z).nombre : 'La columna'} · Cariatide Tattoo`;
  };
  if (lee && !leia) return transita('foto', () => [[enLista(n.id), 'foto']], muestra, () => [[enFicha(), 'foto']]);
  if (!lee && leia) return transita('foto', () => [[enFicha(), 'foto']], muestra, () => [[enLista(era.id), 'foto']]);
  if (panel) return transita('cierra', () => [[figura, 'figura'], [buscador, 'columna']], muestra, () => [[$('#abrir .fig'), 'figura']]);
  if (!lee && (n.z !== era.z || n.q !== era.q)) return transita('zona', visibles, muestra, visibles);
  muestra();
}
function ve(n, modo = 'push') { clearTimeout(guarda); const h = ruta(n); history[`${modo}State`]({ dentro: modo === 'push' || history.state?.dentro }, '', h); aplica(n); }

/* ---------- Buscador ---------- */
const indice = $('#zonas'), hilos = $('#hilos');
indice.innerHTML = [{ id: '', nombre: 'Todos' }, ...zonas].map((z, i) => `<li><a href="#/${z.id}" data-z="${z.id}" style="--n:${i}">${z.nombre} <span></span></a></li>`).join('');
hilos.innerHTML = zonas.map((z) => `<path data-z="${z.id}" pathLength="1"/>`).join('');
function pintaIndice() {
  const B = conPalabra(E.q), z = E.id != null && ancha.matches ? tatuajes[E.id].zona : E.z;
  $$('a', indice).forEach((a) => { const n = a.dataset.z ? B.filter((t) => t.zona === a.dataset.z).length : B.length; $('span', a).textContent = n; a.toggleAttribute('data-nada', !n); if (a.dataset.z === E.z) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); a.setAttribute('aria-label', `${a.dataset.z ? zona(a.dataset.z).nombre : 'Todos'}, ${son(n)}`); });
  $$('path', hilos).forEach((h) => h.classList.toggle('es', h.dataset.z === z));
  ilumina(figura, z); ilumina($('#abrir .fig'), E.z); $('#abrir .t').textContent = E.z ? zona(E.z).nombre : 'Buscar'; $('#abrir').setAttribute('aria-label', E.z ? `Buscar. Ahora: ${zona(E.z).nombre}` : 'Buscar');
  const n = B.length; $('#ver').textContent = n ? (E.q ? `Ver ${n === 1 ? 'el único' : `los ${n}`}` : `Ver los ${n}`) : `No hay ninguno con «${E.q}»`; $('#ver').disabled = !n;
}
/** Coloca los nombres a la altura de su parte del cuerpo y traza las líneas. */
function colocaIndice() {
  const c = $('.cuerpo'), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return;
  const grande = !ancha.matches, w = Math.min(H * 272 / 857, W * (grande ? .43 : W < 330 ? .4 : .47)), h = w * 857 / 272, x0 = grande ? Math.max(18, W * .06) : parseFloat(getComputedStyle($('#buscador .letras')).left) - 2;
  c.style.setProperty('--fx', `${x0}px`); figura.style.height = `${h}px`; const zx = x0 + w + (grande ? 28 : 20), n = zonas.length, y0 = H - h, paso = Math.min(grande ? 50 : 44, (H - 14) / (n + 1));
  const Y = zonas.map((z) => y0 + z.punto[1] * h / 857); let prev = Math.max(paso / 2, y0 + h * .045); const todos = prev;
  for (let i = 0; i < n; i++) prev = Y[i] = Math.max(Y[i], prev + paso); let sig = H + paso / 2 - 4; for (let i = n - 1; i >= 0; i--) sig = Y[i] = Math.min(Y[i], sig - paso);
  const t0 = Math.min(todos, Y[0] - paso), tam = Math.min(grande ? 25 : 21, paso * .52, (W - zx) / (grande ? 7.5 : 7.1));
  c.style.setProperty('--zx', `${zx}px`); c.style.setProperty('--za', `${paso}px`); c.style.setProperty('--zt', `${tam}px`);
  $$('a', indice).forEach((a, i) => a.style.setProperty('--y', `${i ? Y[i - 1] : t0}px`));
  $$('path', hilos).forEach((p, i) => { const [a, b] = zonas[i].punto, x = x0 + a * w / 272, y = y0 + b * h / 857, X = zx - 7, q1 = Math.min(X - 8, x0 + w + 4); p.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}L${q1.toFixed(1)} ${Y[i].toFixed(1)}H${X.toFixed(1)}`); });
}
const dentro = (x, y, P) => { let s = false; for (let i = 0, j = 7; i < 8; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) s = !s; } return s; };
const enFigura = (e) => { const r = figura.getBoundingClientRect(), x = (e.clientX - r.left) * 272 / r.width, y = (e.clientY - r.top) * 857 / r.height; const z = zonas.find((k) => dentro(x, y, k.luz)); if (z) return z.id; let m = '', d = 70; for (const k of zonas) { const v = Math.hypot(k.punto[0] - x, k.punto[1] - y); if (v < d) { d = v; m = k.id; } } return m; };
figura.addEventListener('click', (e) => { const z = enFigura(e); if (z) elige(z); });
figura.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ilumina(figura, enFigura(e) || E.z); });
indice.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') ilumina(figura, a.dataset.z || E.z); });
for (const x of [figura, indice]) x.addEventListener('pointerleave', () => ilumina(figura, E.id != null ? tatuajes[E.id].zona : E.z));
const elige = (z) => { const n = { id: null, z, q: E.q, p: 0 }; if (!filtra(z, E.q).length) n.q = ''; ve(n, raiz.hasAttribute('data-panel') ? 'replace' : 'push'); };
function abre() {
  if (ancha.matches) return q.focus(); clearTimeout(guarda); history.replaceState(history.state, '', ruta(E)); history.pushState({ dentro: true, panel: true }, '', location.hash);
  const f = $('.pilar .fig', hojas.hoja()), pilar = $('.pilar', hojas.hoja());
  transita('abre', () => [[f || $('#abrir .fig'), 'figura'], [pilar, 'columna']], () => { raiz.dataset.panel = ''; $('main').inert = true; pintaIndice(); colocaIndice(); $('#cerrar').focus({ preventScroll: true }); }, () => [[figura, 'figura'], [buscador, 'columna']]);
}
function cierra() { const f = () => $('.pilar .fig', hojas.hoja()); transita('cierra', () => [[figura, 'figura'], [buscador, 'columna']], () => { delete raiz.dataset.panel; $('main').inert = false; if (q.value !== E.q) q.value = E.q; }, () => [[f() || $('#abrir .fig'), 'figura'], [$('.pilar', hojas.hoja()), 'columna']]); $('#abrir').focus({ preventScroll: true }); }
let teclea = 0;
q.addEventListener('input', () => { clearTimeout(teclea); teclea = setTimeout(() => { const v = q.value.trim(); if (v === E.q) return; E.p = 0; if (ancha.matches) { const n = { id: null, z: filtra(E.z, v).length ? E.z : '', q: v, p: 0 }; ve(n, E.q && E.id == null ? 'replace' : 'push'); } else { E.q = v; if (!filtra(E.z, v).length) E.z = ''; montaLista(); } }, 140); });
$('form').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); if (!ancha.matches && L.length) verLista(); });
const verLista = () => { const n = { ...E, id: null, p: E.q || E.z ? 0 : 1 }; n.z = ''; if (n.p) { ve(n, 'replace'); hojas.ir(1, false); } else { hojas.monta(0, 0); ve(n, 'replace'); } };
$('#ver').addEventListener('click', verLista);
$('#cerrar').addEventListener('click', () => { if (E.q !== leer().q) { E.q = leer().q; E.z = leer().z; montaLista(); } history.back(); });

/* ---------- Lupa ---------- */
const lupa = $('#lupa'), mesa = $('.mesa', lupa); arrastrar(mesa);
function amplia(b, e) {
  const i = $('img', b), r = i.getBoundingClientRect(), fx = e.detail ? (e.clientX - r.left) / r.width : .5, fy = e.detail ? (e.clientY - r.top) / r.height : .42, w = Math.max(r.width * 2.1, innerWidth * (ancha.matches ? .72 : 1.9));
  mesa.innerHTML = `<img src="${i.currentSrc.replace('/p/', '/g/')}" width="${Math.round(w)}" height="${Math.round(w / .75)}" alt="${i.alt}" draggable="false">`; lupa.showModal(); mesa.scrollTo({ left: fx * w - innerWidth / 2, top: fy * w / .75 - innerHeight / 2, behavior: 'instant' });
  if (!calma.matches) $('img', mesa).animate([{ transform: `scale(${r.width / w})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }, { transform: 'none', transformOrigin: `${fx * 100}% ${fy * 100}%` }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
}
lupa.addEventListener('click', (e) => { if (e.target.closest('.mesa,button')) lupa.close(); });

/* ---------- Toques y teclas ---------- */
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-abrir],#abrir')) return abre();
  if (e.target.closest('[data-sigue]')) return hojas.ir(1);
  const g = e.target.closest('.grande'); if (g) return amplia(g, e);
  const f = e.target.closest('[data-foto-n]'); if (f) { const c = f.closest('.pieza'), i = $('.grande img', c); i.removeAttribute('srcset'); i.src = src(f.dataset.fotoN, 1); $$('[data-foto-n]', c).forEach((x) => x === f ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); return; }
  const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault();
  if (a.dataset.id) ve({ ...E, id: +a.dataset.id }); else if (a.dataset.z !== undefined) { if (a.dataset.z) elige(a.dataset.z); else ve({ id: null, z: '', q: E.q, p: raiz.hasAttribute('data-panel') && !E.q ? 1 : 0 }, raiz.hasAttribute('data-panel') ? 'replace' : 'push'); } else { const h = a.getAttribute('href').slice(2); ve({ id: null, z: h, q: '', p: 0 }); }
});
$('#volver').addEventListener('click', () => history.state?.dentro ? history.back() : ve({ ...E, id: null }, 'replace'));
$('#tamano').addEventListener('click', () => { const i = primeroDe(hojas.p); transita('zona', visibles, () => { chico = !chico; pon(); planear(); E.p = paginaDe(i); hojas.monta(total(), E.p); }, visibles); });
const pon = () => { raiz.classList.toggle('chico', chico); $('#tamano').setAttribute('aria-label', chico ? 'Fotos más grandes' : 'Más fotos por página'); };
addEventListener('popstate', () => { if (lupa.open) lupa.close(); if (raiz.hasAttribute('data-panel')) return cierra(); aplica(leer()); });
addEventListener('keydown', (e) => {
  if (lupa.open || e.metaKey || e.ctrlKey || e.altKey) return; const v = E.id != null ? fichas : hojas;
  if (e.key === 'Escape') { if (raiz.hasAttribute('data-panel')) $('#cerrar').click(); else if (E.id != null) $('#volver').click(); return; }
  if (document.activeElement === q || raiz.hasAttribute('data-panel')) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); v.ir(v.p + d); }
});
// La rueda del ratón también pasa página
let rueda = 0; lista.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 12) return; const t = performance.now(); if (t - rueda < 420) return; rueda = t; hojas.ir(hojas.p + Math.sign(e.deltaY)); }, { passive: true });

let tam = 0, WH = '';
new ResizeObserver(() => { clearTimeout(tam); tam = setTimeout(() => { const k = `${innerWidth}x${innerHeight}`; if (k === WH || document.activeElement === q && !ancha.matches) return; WH = k; const i = primeroDe(hojas.p), id = E.id; if (ancha.matches) { delete raiz.dataset.panel; $('main').inert = false; } planear(); E.id = null; hojas.monta(total(), paginaDe(Math.min(i, L.length - 1))); E.id = id; if (id != null) fichas.coloca(); colocaIndice(); marcaFicha(fichas.p, fichas.n || 1); }, 90); }).observe(document.body);

/* ---------- Arranque ---------- */
lista.append(sonda); pon(); WH = `${innerWidth}x${innerHeight}`; colocaIndice(); const uno = leer(); E = { ...uno, id: null, z: '\0' }; E.z = uno.z;
if (uno.id == null) { montaLista(); if (E.p) hojas.ir(E.p, false); } else aplica(uno);
if (uno.id == null && !uno.p && !uno.z && !uno.q && !calma.matches) {
  raiz.classList.add('entra'); setTimeout(() => raiz.classList.remove('entra'), 1900);
  // Un recorrido rápido por la figura enseña que se puede tocar
  const f = ancha.matches ? figura : $('.pilar .fig', paginas); zonas.forEach((z, i) => setTimeout(() => { if (!E.z && E.id == null) ilumina(f, z.id); }, 1150 + i * 150)); setTimeout(() => { if (!E.z && E.id == null) ilumina(f, ''); }, 1150 + zonas.length * 150 + 260);
}
document.fonts.ready.then(colocaIndice);
