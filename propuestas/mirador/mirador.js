import { $, $$, calma, partes, arrastrar, alEntrar, suave } from '/comun/app.js';
import { tatuajes, zonas } from '/comun/zonas.js';
import { cinta, reparte } from '/comun/cinta.js';
import { hora, ahora, mideCielo, sombra } from './hora.js';

// Los tatuajes publicados en la prueba del panel, si los hay. Solo existen en este navegador.
try { if (localStorage.getItem('mirador-prueba')) await (await import('./mios.js')).suma(tatuajes, zonas); } catch { /* sin almacén, solo salen los de ejemplo */ }

const raiz = document.documentElement, cuerpo = document.body, inicio = $('#inicio'), sala = $('#sala'), escena = $('#escena'), dice = $('#dice'), hoja = $('#hoja'), otras = $('#otras'), caja = $('#cinta'), q = $('#q'), elige = $('#zona');
const ancha = matchMedia('(min-aspect-ratio:5/4)'), raton = matchMedia('(pointer:fine)');
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const zona = (id) => zonas.find((z) => z.id === id);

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
const src = (f, g) => f.startsWith('blob:') ? f : `/comun/piel/${g ? 'g' : 'p'}/${f}.webp`, tono = (t) => `--tono:rgb(${t.tono})`;
const img = (t, sizes, pronto, f = t.fotos[0]) => `<img src="${src(f, 1)}" srcset="${src(f)} 480w, ${src(f, 1)} 900w" sizes="${sizes}" width="900" height="1200" alt="${t.nombre}${t.mio ? '' : '. Foto de ejemplo.'}" draggable="false" decoding="async" ${pronto ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const EJ = (t) => t.mio ? '' : '<span class="ej">Foto de ejemplo</span>', marco = (t, sizes, f) => `<span class="marco" style="${tono(t)}">${img(t, sizes, 0, f)}${EJ(t)}</span>`;
/** La primera frase es el título. Si es demasiado larga, todo se lee como texto. */
const lee = (t) => { const { uno, resto } = partes(t); return uno.length > 90 || uno.includes('\n') ? { uno: '', resto: t.texto.split(/\n+/).filter(Boolean).map((p) => `<p>${p}</p>`).join('') } : { uno: uno.replace(/\.$/, ''), resto }; };

/* ---------- Portada: mide lo mismo con 14 tatuajes que con 2000 ---------- */
// Sitio de cada foto en el camino: ancho, margen y salto, en vertical y en apaisado (mayúsculas).
const sitios = [
  '--a:70vw;--x:var(--mx);--y:26px;--p:34vw;--A:32vw;--X:var(--mx);--Y:3vw;--P:19vw', '--a:56vw;--x:44vw;--y:13vw;--p:-26vw;--A:24vw;--X:52vw;--Y:-27vw',
  '--a:82vw;--x:0vw;--y:12vw;--p:8vw;--A:37vw;--X:63vw;--Y:2vw;--P:-6vw', '--a:58vw;--x:38vw;--y:12vw;--p:-24vw;--A:25vw;--X:9vw;--Y:-50vw;--P:12vw',
  '--a:72vw;--x:0vw;--y:12vw;--p:32vw;--A:26vw;--X:35.5vw;--Y:-11vw;--P:15vw',
];
{
  const uno = tatuajes.find((t) => t.mio) || tatuajes.find((t) => t.fotos[0] === '17') || tatuajes[0], p = $('#primera'); p.href = $('.primera .papel').href = ruta({ v: 'cerca', id: uno.id }); p.dataset.id = uno.id;
  if (uno.fotos[0] !== '17') { const m = $('img', p); m.src = src(uno.fotos[0], 1); m.srcset = `${src(uno.fotos[0])} 480w, ${src(uno.fotos[0], 1)} 900w`; m.alt = `${uno.nombre}${uno.mio ? '' : '. Foto de ejemplo.'}`; if (uno.mio) $('.ej', p).remove(); }
  $('#camino').innerHTML = tatuajes.filter((t) => t !== uno).slice(0, 5).map((t, k) => `<li style="${sitios[k]}"><a href="${ruta({ v: 'cerca', id: t.id })}" data-id="${t.id}">${marco(t, '(min-aspect-ratio:5/4) 34vw, 78vw')}<span class="papel">${t.nombre}</span></a></li>`).join('') + `<li class="fin-c"><a class="papel vino" href="#/todos">Ver los ${tatuajes.length}</a></li>`;
  const usadas = new Set(); $('#columnas').innerHTML = [...zonas].sort((a, b) => b.n - a.n).slice(0, 7).sort((a, b) => zonas.indexOf(a) - zonas.indexOf(b)).map((z) => { const T = tatuajes.filter((t) => t.zona === z.id), t = T.find((x) => !usadas.has(x.dibujo)) || T[0]; usadas.add(t.dibujo); return `<li><a href="${ruta({ v: 'cerca', z: z.id, id: t.id })}" data-id="${t.id}"><span class="marco" style="${tono(t)}">${img(t, '(min-aspect-ratio:5/4) 38vh, 240px')}</span><b>${z.nombre}</b><small>${z.n}</small></a></li>`; }).join('');
  arrastrar($('#porche'));
  const h = tatuajes.find((t) => t.fotos.length > 1 && t.texto.includes('\n') && t !== uno) || tatuajes.find((t) => t.texto.includes('\n')) || tatuajes[0], { uno: a, resto } = lee(h), d = ruta({ v: 'cerca', id: h.id });
  $('#historia').innerHTML = `<div class="fotos">${h.fotos.slice(0, 2).map((f, k) => `<a href="${d}" ${k ? 'tabindex="-1" aria-hidden="true"' : `data-id="${h.id}"`}>${marco(h, k ? '30vw' : '(min-aspect-ratio:5/4) 36vw, 62vw', f)}</a>`).join('')}</div><div class="hoja"><i class="greca" aria-hidden="true"></i><h2>${a || h.nombre}</h2>${resto}<p><a class="enlace" href="${d}" data-de="historia">Ver este tatuaje</a></p></div>`;
  if (h.fotos.length > 1) $$('#historia .ej')[1]?.remove();
  // Los dibujos que más se repiten; el resto se encuentra escribiendo.
  const cuenta = new Map(); for (const t of tatuajes) cuenta.set(t.nombre, (cuenta.get(t.nombre) || 0) + 1);
  $('#nombres').innerHTML = [...cuenta].sort((x, y) => y[1] - x[1]).slice(0, 24).map(([n]) => `<a href="${ruta({ v: 'cerca', q: n, id: tatuajes.find((x) => x.nombre === n).id })}">${n}</a>`).join(', ') + '.';
  $('.indice form').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#q0').value.trim(); $('#q0').blur(); ve({ v: 'lejos', id: null, z: '', q: v }); });
  // Cada recorte se posa y después se despliega su papel.
  alEntrar([...$$('.camino li:not(.fin-c)'), ...$$('.fotos a')], (li) => {
    const lado = li.getBoundingClientRect().left > innerWidth / 5 ? 1 : -1, papel = $('.papel', li);
    $('.marco', li).animate([{ transform: `translate(${lado * 26}px,54px) rotate(${lado * 2.4}deg)` }, { transform: 'none' }], { duration: 900, easing: suave });
    li.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: .17 }], { duration: 900, pseudoElement: '::before' });
    papel?.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, delay: 260, easing: suave, fill: 'backwards' });
  });
  alEntrar([$('.corona')], (e) => {
    $('path', e).animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
    $$('circle', e).forEach((c, k) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120 + k * 210, fill: 'backwards' }));
  });
  // El templo se levanta: suben las columnas y encima se posa el techo.
  alEntrar([$('.porche')], (e) => {
    $$('li', e).forEach((x, k) => x.animate([{ clipPath: 'inset(100% -10% 0 -10%)' }, { clipPath: 'inset(0 -10% -20px -10%)' }], { duration: 760, delay: 60 + k * 70, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'backwards' }));
    for (const x of [$('.techo', e), $('.greca', e)]) x.animate([{ translate: '0 -46px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 620, delay: 760, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'backwards' });
  });
}
/* ---------- El día pasa mientras se baja: cada parte de la portada tiene su hora ---------- */
let horas = [[0, 0], [1, 0]], alba = 0, ellaY = 1e9;
function mideDia() {
  if (inicio.hidden) return; const H = innerHeight, y = (s) => $(s).getBoundingClientRect().top + scrollY, z = y('.zonas'), hi = y('.historia'), d = y('.indice'), e = y('.ella');
  horas = [[0, 0], [z - H * .5, 2.6], [z + H * .15, 4.7], [hi - H * .1, 5.7], [d - H, 6.5], [d - H * .45, 8.3], [e, 9], [e + 1e5, 9]]; alba = H * .3; ellaY = e - H * .7; dia(true);
}
function dia(ya) {
  const y = scrollY; let k = 1; while (k < horas.length - 1 && y > horas[k][0]) k++; const [a, ha] = horas[k - 1], [b, hb] = horas[k];
  hora(ha + (hb - ha) * Math.max(0, Math.min(1, (y - a) / Math.max(1, b - a))), ya); cuerpo.classList.toggle('baja', y > alba); cuerpo.classList.toggle('sola', y > ellaY);
}
let espera = 0; addEventListener('scroll', () => { if (E.v !== 'inicio' || espera) return; espera = requestAnimationFrame(() => { espera = 0; if (E.v === 'inicio') dia(); }); }, { passive: true });
const recortes = $$('.primera, .camino li:not(.fin-c), .fotos a');
sombra.de = () => E.v === 'inicio' ? recortes : E.v === 'cerca' ? [i - 1, i, i + 1].map((k) => laminas()[k]?.firstChild).filter(Boolean) : [];

/* ---------- Una foto grande cada vez: al pasarla, pasa también la hora ---------- */
const laminas = () => escena.children, ancho = () => escena.clientWidth || 1; let llenas = new Set(), sale = 0, wf = 300, marca = 0, cambio0 = 0;
function mide() {
  const A = ancha.matches, W = escena.clientWidth, H = A ? escena.clientHeight : $('#cerca').clientHeight - (innerWidth < 700 ? 92 : 164), m = Math.max(14, Math.min(34, innerHeight * .034)), b = parseFloat(getComputedStyle(raiz).getPropertyValue('--linea')) || 4;
  wf = Math.floor(A ? Math.min(W * .5, (H - 2 * m - 2 * b) * .75 + 2 * b) : Math.min(W - (innerWidth < 700 ? 32 : 90), (H - 8 - 2 * b) * .75 + 2 * b));
  sala.style.setProperty('--wf', `${wf}px`); sala.style.setProperty('--he', `${Math.round((wf - 2 * b) / .75 + 2 * b + 6)}px`); sala.style.setProperty('--ancho', `${Math.round(wf + 14 + Math.max(16, (W - wf) * .1))}px`);
}
const lamina = (k) => `<button type="button" class="pieza" data-id="${L[k].id}" aria-label="Ver ${L[k].nombre} a pantalla completa"${k === i ? '' : ' tabindex="-1"'}><span class="marco" style="${tono(L[k])}">${img(L[k], `${wf}px`, k === i)}${EJ(L[k])}</span></button>`;
function llena() {
  for (let k = Math.max(0, i - 1); k <= Math.min(L.length - 1, i + 1); k++) if (!llenas.has(k)) { laminas()[k].innerHTML = lamina(k); llenas.add(k); }
  for (const k of llenas) if (Math.abs(k - i) > 3) { laminas()[k].textContent = ''; llenas.delete(k); } else { const b = laminas()[k].firstChild; if (b) b.tabIndex = k === i ? 0 : -1; }
}
const cuentaDe = () => `${i + 1} de ${L.length}`, flecha = (d, n, x) => `<button type="button" data-paso="${d}" aria-label="${n}"${x ? ' disabled' : ''}><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
function pintaDice(anima) {
  const t = L[i], { uno, resto } = lee(t), z = zona(t.zona), foco = document.activeElement?.dataset?.paso;
  hoja.innerHTML = `<div class="titulo"><h2${uno ? '' : ' class="oculto"'}>${uno || t.nombre}</h2><span class="cuenta" aria-hidden="true">${cuentaDe()}</span></div>${resto ? `<div class="texto">${resto}</div>` : ''}${z && E.z !== t.zona && z.n > 1 ? `<a class="enlace" href="${ruta({ v: 'cerca', z: t.zona, id: t.id })}">Ver más en ${z.en}</a>` : ''}<div class="pasa" role="group" aria-label="Pasar">${flecha(-1, 'Tatuaje anterior', i === 0)}<output>${cuentaDe()}</output>${flecha(1, 'Tatuaje siguiente', i === L.length - 1)}</div>`;
  otras.innerHTML = t.fotos.length > 1 ? t.fotos.map((f, k) => `<button type="button" data-f="${f}" aria-label="Foto ${k + 1} de ${t.fotos.length}"${k ? '' : ' aria-current="true"'}><img src="${src(f)}" alt="" width="480" height="640"></button>`).join('') : '';
  if (foco) ($(`[data-paso="${foco}"]:not(:disabled)`, hoja) || $('[data-paso]:not(:disabled)', hoja))?.focus({ preventScroll: true });
  // El papel se despliega. Si se pasa muy deprisa, solo cambia.
  const a = performance.now(); if (anima && !calma.matches && a - cambio0 > 260) { hoja.animate([{ clipPath: 'inset(0 62% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 380, easing: suave }); otras.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); } cambio0 = a;
}
let guarda = 0; const apunta = () => { clearTimeout(guarda); guarda = setTimeout(() => history.replaceState(history.state, '', ruta(E)), 180); };
function pon(k, { suave: s = false, cinta: c = true } = {}) { i = k; E.id = L[k].id; $('#cerca').scrollTop = 0; llena(); pintaDice(true); if (c) tira.marca(k, s); document.title = `${L[k].nombre} · Cariatide Tattoo`; apunta(); }
escena.addEventListener('scroll', () => { cancelAnimationFrame(marca); marca = requestAnimationFrame(() => { if (E.v !== 'cerca') return; const x = escena.scrollLeft / ancho(); hora(x + sale); const k = Math.max(0, Math.min(L.length - 1, Math.round(x))); if (k !== i) pon(k, { suave: true }); }); }, { passive: true });
escena.addEventListener('touchstart', () => tira.suelta(), { passive: true });
/** Ir a un tatuaje. Si está lejos, la foto cambia sin recorrer todas las de en medio. */
function va(k, { salta = false, cinta: c = true } = {}) {
  k = Math.max(0, Math.min(L.length - 1, k)); if (k === i) return; if (c) tira.suelta();
  if (!salta && Math.abs(k - i) < 2 && !calma.matches) return escena.scrollTo({ left: k * ancho(), behavior: 'smooth' });
  pon(k, { cinta: c }); escena.scrollTo({ left: k * ancho(), behavior: 'instant' }); hora(k + sale);
  if (!calma.matches) { const m = $('.marco', laminas()[k]); m?.getAnimations().forEach((x) => x.cancel()); if (!salta) m?.animate([{ transform: 'translateY(26px) rotate(1.4deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: suave }); }
}
const tira = cinta(caja, { enlace: (t) => ruta({ v: 'cerca', id: t.id, z: E.z, q: E.q }), alMover: (k) => va(k, { salta: true, cinta: false }) });

/* ---------- Montar las dos distancias ---------- */
let base = 0;
function montaCerca(ya) {
  mide(); escena.replaceChildren(...L.map(() => document.createElement('section'))); llenas = new Set(); escena.scrollTo({ left: i * ancho(), behavior: 'instant' }); llena(); pintaDice(); hora(i + sale, ya);
  const s = getComputedStyle(caja), h = Math.floor(caja.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)), w = Math.round(h * .75);
  tira.monta(L, { filas: 1, tira: true, w, h, g: 6, mg: Math.round((caja.clientWidth - w) / 2) }); tira.marca(i);
}
function montaLejos(ya) {
  const A = ancha.matches, W = caja.clientWidth, H = caja.clientHeight - 8; $('#nada').textContent = L.length ? '' : `No hay ninguno con «${E.q}». Prueba con otra palabra.`;
  const p = reparte(L.length, W, H, { min: A ? (H < 420 ? 84 : 128) : innerWidth < 700 ? 92 : 128, g: A ? 6 : 4, mg: Math.round(parseFloat(getComputedStyle($('#busca')).marginRight)) || 20, tope: A ? 420 : 300 });
  tira.monta(L, p); if (i >= 0 && L[i]) tira.marca(i); base = ahora() - Math.round(caja.scrollLeft / Math.max(1, W)); hora(Math.round(base + caja.scrollLeft / Math.max(1, W)), ya);
}
// Al parar se queda en una hora entera, que es cuando las letras se leen mejor.
let quieto = 0;
caja.addEventListener('scroll', () => { if (E.v !== 'lejos') return; const h = base + caja.scrollLeft / Math.max(1, caja.clientWidth); hora(h); clearTimeout(quieto); quieto = setTimeout(() => { if (E.v === 'lejos') hora(Math.round(h)); }, 160); }, { passive: true });
function pintaMandos() {
  elige.innerHTML = `<option value="">Todas las zonas</option>${zonas.map((z) => `<option value="${z.id}">${z.nombre} (${z.n})</option>`).join('')}`; elige.value = E.z;
  $('#zonas').innerHTML = [{ id: '', nombre: 'Todos', n: tatuajes.length }, ...zonas].map((z) => `<a href="${ruta({ v: E.v, z: z.id })}"${E.z === z.id && !E.q ? ' aria-current="true"' : ''}>${z.nombre}<span>${z.n}</span></a>`).join('');
  $('#cambia').href = ruta({ v: 'lejos', z: E.z, q: E.q }); $('#cambia span').textContent = E.q ? `«${E.q}»` : 'Ver todos'; $('#cambia').setAttribute('aria-label', 'Ver todos juntos'); if (q.value.trim() !== E.q) q.value = E.q;
  $$('#barra a').forEach((a) => { const es = a.getAttribute('href') === '#/' ? E.v === 'inicio' : a.getAttribute('href').startsWith('#/todos') && E.v === 'lejos'; if (es) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}

/* ---------- Cambiar de pantalla ---------- */
let vt, y = 0, desde = null;
const enPantalla = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width && r.right > 8 && r.left < innerWidth - 8 && r.bottom > 40 && r.top < innerHeight - 40 ? e : null; };
const dentro = (a) => (a.matches('.marco') ? a : a.querySelector('.marco')) || a;
const fotoDe = (id) => E.v === 'cerca' ? $('.marco', laminas()[i]) : E.v === 'lejos' ? enPantalla(tira.de(L.findIndex((t) => t.id === id))) : enPantalla(desde && desde.isConnected && +desde.dataset.id === id ? dentro(desde) : $$(`#inicio [data-id="${id}"]`).map(dentro).find(enPantalla));
function aplica(n) {
  const era = E, primera = !era.v, mueve = !primera && !calma.matches && document.startViewTransition && !document.hidden, clave = n.v === 'cerca' ? n.id ?? L[0]?.id ?? tatuajes[0].id : era.v === 'cerca' ? era.id : null;
  const cambio = () => {
    if (E.v === 'inicio') y = scrollY; const mismas = n.z === era.z && n.q === era.q; E = { v: n.v, id: n.id, z: n.z, q: n.q };
    cuerpo.dataset.v = E.v; inicio.hidden = E.v !== 'inicio'; sala.hidden = E.v === 'inicio'; cuerpo.classList.remove('baja', 'sola'); mideCielo();
    if (E.v === 'inicio') { scrollTo({ top: primera ? 0 : y, behavior: 'instant' }); mideDia(); document.title = 'El mirador · Cariatide Tattoo'; pintaMandos(); return; }
    sala.dataset.modo = E.v; L = filtra(E.z, E.q); if (E.v === 'cerca' && !L.length) { E.z = E.q = ''; L = tatuajes; }
    if (E.v === 'cerca') { i = Math.max(0, L.findIndex((t) => t.id === E.id)); E.id = L[i].id; sale = primera ? 0 : ahora() - i; pintaMandos(); montaCerca(primera); document.title = `${L[i].nombre} · Cariatide Tattoo`; }
    else { i = era.v === 'cerca' && mismas ? L.findIndex((t) => t.id === era.id) : -1; pintaMandos(); montaLejos(primera); document.title = `${E.z ? zona(E.z).nombre : 'Todos'} · Cariatide Tattoo`; if (n.foco && raton.matches) q.focus({ preventScroll: true }); }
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
  const m = $('img', b), r = m.getBoundingClientRect(), w = Math.max(r.width * (ancha.matches ? 1.9 : 2.1), innerWidth * (ancha.matches ? .7 : 1.8));
  mesa.innerHTML = `<img src="${m.currentSrc.replace('/p/', '/g/')}" width="${Math.round(w)}" height="${Math.round(w / .75)}" alt="${m.alt}" draggable="false">`; lupa.showModal(); mesa.scrollTo({ left: fx * w - innerWidth / 2, top: fy * w / .75 - innerHeight / 2, behavior: 'instant' });
  if (!calma.matches) $('img', mesa).animate([{ transform: `scale(${r.width / w})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }, { transform: 'none', transformOrigin: `${fx * 100}% ${fy * 100}%` }], { duration: 360, easing: suave });
}
lupa.addEventListener('click', (e) => { if (e.target.closest('.mesa,button')) lupa.close(); });

/* ---------- Toques, gestos y teclas ---------- */
document.addEventListener('click', (e) => {
  const o = e.target.closest('#escena .pieza'); if (o) { const r = o.getBoundingClientRect(); return amplia(o, e.detail ? (e.clientX - r.left) / r.width : .5, e.detail ? (e.clientY - r.top) / r.height : .45); }
  const f = e.target.closest('[data-f]'); if (f) { const m = $('img', laminas()[i]); m.removeAttribute('srcset'); m.src = src(f.dataset.f, 1); if (!calma.matches) m.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 260 }); $$('[data-f]', otras).forEach((x) => x === f ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current')); return; }
  const p = e.target.closest('[data-paso]'); if (p) return va(i + +p.dataset.paso);
  const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
  if (E.v === 'cerca' && a.matches('.mini')) return va(+a.dataset.i);
  const h = a.getAttribute('href'), n = leer(h); if (h === ruta(E)) { if (n.v === 'inicio') scrollTo({ top: 0, behavior: calma.matches ? 'instant' : 'smooth' }); return; }
  desde = a.dataset.de === 'primera' ? $('#primera') : a.dataset.de === 'historia' ? $('#historia a') : a; if (E.v === 'lejos' && n.v === 'lejos') { ve(n, 'replace'); if (n.foco) q.focus({ preventScroll: true }); return; } ve(n);
});
$('#volver').addEventListener('click', vuelve);
elige.addEventListener('change', () => ve({ v: E.v, id: null, z: elige.value, q: E.v === 'lejos' ? E.q : '' }, 'replace'));
let teclea = 0; q.addEventListener('input', () => { clearTimeout(teclea); teclea = setTimeout(() => { const v = q.value.trim(); if (v === E.q || E.v !== 'lejos') return; E.q = v; if (v) E.z = ''; L = filtra(E.z, v); i = -1; pintaMandos(); montaLejos(); history.replaceState(history.state, '', ruta(E)); if (!calma.matches) caja.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220 }); }, 130); });
$('#busca').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });
let rueda = 0;
sala.addEventListener('wheel', (e) => { if (E.v !== 'cerca' || caja.contains(e.target) || (hoja.contains(e.target) && hoja.scrollHeight > hoja.clientHeight + 2)) return; if (e.ctrlKey) { e.preventDefault(); if (e.deltaY > 6) lejos(); return; } if (!ancha.matches || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 10) return; const t = performance.now(); if (t - rueda < 380) return; rueda = t; va(i + Math.sign(e.deltaY)); }, { passive: false });
// Con dos dedos: juntar aleja hasta ver todos; separar acerca la foto.
const lejos = () => { if (E.v === 'cerca' && !vt) ve({ v: 'lejos', id: null, z: E.z, q: E.q }); }; let pinza = 0;
const lado = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
sala.addEventListener('touchstart', (e) => { pinza = e.touches.length === 2 ? lado(e.touches) : 0; }, { passive: true });
sala.addEventListener('touchmove', (e) => { if (!pinza || e.touches.length !== 2) return; e.preventDefault(); const k = lado(e.touches) / pinza; if (E.v === 'cerca' && k < .8) { pinza = 0; lejos(); } else if (E.v === 'cerca' && k > 1.22) { pinza = 0; amplia($('.pieza', laminas()[i])); } else if (E.v === 'lejos' && k > 1.22 && L.length) { pinza = 0; document.elementFromPoint((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2)?.closest('.mini')?.click(); } }, { passive: false });
addEventListener('popstate', () => { if (lupa.open) lupa.close(); const n = leer(); if (n.v === 'cerca' && E.v === 'cerca' && n.z === E.z && n.q === E.q && n.id === E.id) return; aplica(n); });
addEventListener('keydown', (e) => {
  if (lupa.open || e.metaKey || e.ctrlKey || e.altKey || E.v === 'inicio' || e.target.matches?.('select')) return; if (e.key === 'Escape') return vuelve(); if (E.v !== 'cerca') return;
  const d = { ArrowLeft: -1, ArrowRight: 1, Home: -1e5, End: 1e5 }[e.key]; if (d) { e.preventDefault(); va(i + d); }
});
// Con el ratón se arrastra como con el dedo: basta un tirón corto para pasar.
{ let x0 = 0, s0 = 0, k0 = 0, tirando = false, movido = false;
  escena.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; tirando = true; movido = false; x0 = e.clientX; s0 = escena.scrollLeft; k0 = i; tira.suelta(); });
  addEventListener('pointermove', (e) => { if (!tirando) return; const d = e.clientX - x0; if (!movido && Math.abs(d) < 6) return; movido = true; escena.classList.add('arrastra'); escena.scrollLeft = s0 - d; });
  addEventListener('pointerup', (e) => { if (!tirando) return; tirando = false; if (!movido) return; const d = e.clientX - x0, k = Math.max(0, Math.min(L.length - 1, Math.abs(d) > 60 ? k0 - Math.sign(d) : k0)); escena.scrollTo({ left: k * ancho(), behavior: calma.matches ? 'instant' : 'smooth' }); setTimeout(() => escena.classList.remove('arrastra'), 420); });
  escena.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true); escena.addEventListener('dragstart', (e) => e.preventDefault()); }

let tam = 0, WH = `${innerWidth}x${innerHeight}`;
new ResizeObserver(() => { clearTimeout(tam); tam = setTimeout(() => {
  const k = `${innerWidth}x${innerHeight}`; if (k === WH) return mideDia(); if (document.activeElement === q && !ancha.matches && innerWidth === +WH.split('x')[0]) return; WH = k; mideCielo(); mideDia(); if (E.v === 'cerca') montaCerca(true); if (E.v === 'lejos') montaLejos(true);
}, 90); }).observe(cuerpo);

history.scrollRestoration = 'manual'; aplica(leer());
setTimeout(() => raiz.classList.remove('entra'), 2600);
