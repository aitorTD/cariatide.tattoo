// Prueba del panel: se puede tocar entero, pero no envía nada. Lo publicado se queda en este navegador.
import { $, $$, calma, suave } from '/comun/app.js';
import { tatuajes as ejemplos, ZONAS } from '/comun/zonas.js';
import { cinta, reparte } from '/comun/cinta.js';
import { hora, mideCielo } from '../hora.js';
import { lista, guarda, borra, ficha, nombra } from '../mios.js';

const cuerpo = document.body, MAX = 10, LARGO = 2000, ALBA = 11;
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const zonas = `<option value="">Sin elegir</option>${ZONAS.map((z) => `<option value="${z.id}">${z.nombre}</option>`).join('')}`;
const texto = $('#texto'), zona = $('#zona'), texto2 = $('#texto2'), zona2 = $('#zona2'), caja = $('#fotos'), hueco = $('#hueco'), publica = $('#publica'), pared = $('#pared'), q = $('#q');
zona.innerHTML = zona2.innerHTML = zonas;

let F = [], ultimo = null, sube = false, T = [], abierto = null, entro = performance.now(), v = '';
// Los de ejemplo se pueden corregir y borrar mientras no se recargue la página. Uno hace de «subido por el agente».
const suyos = ejemplos.slice(0, 60).map((t, k) => ({ ...t, crudo: t.texto, clave: `e${t.id}`, agente: k === 3 }));
const dir = (t, g) => t.mio ? t.fotos[0] : `/comun/piel/${g ? 'g' : 'p'}/${t.fotos[0]}.webp`;
const pinta = (e, src) => { const m = new Image(); m.alt = ''; m.src = src; e.replaceChildren(m); };
let avisa = 0; const aviso = (s) => { const a = $('#aviso'); a.textContent = s; clearTimeout(avisa); if (!s) return; if (!calma.matches) a.animate([{ transform: 'translateY(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: suave }); avisa = setTimeout(() => { a.textContent = ''; }, 4200); };
const falta = (id, s) => { $(id).textContent = s; };

/* ---------- Fotos ---------- */
/** Como hará la de verdad: gira la foto, la reduce y le quita los datos que guarda el móvil, entre ellos la ubicación. */
async function reduce(f) {
  const url = URL.createObjectURL(f);
  try {
    const m = new Image(); m.src = url; await m.decode(); const k = Math.min(1, 1600 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(m.naturalWidth * k); c.height = Math.round(m.naturalHeight * k);
    c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .85)); if (!blob) throw new Error('sin imagen');
    const p = document.createElement('canvas'); p.width = p.height = 1; const x = p.getContext('2d'); x.drawImage(c, 0, 0, 1, 1); return { blob, url: URL.createObjectURL(blob), tono: [...x.getImageData(0, 0, 1, 1).data].slice(0, 3) };
  } finally { URL.revokeObjectURL(url); }
}
const EQUIS = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', MAS = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
/** Pinta las fotos. Las que cambian de sitio van hasta él en vez de saltar. */
function fotos(quietas) {
  const antes = new Map($$('[data-k]', caja).map((e) => [e.dataset.k, e.getBoundingClientRect()])), foco = document.activeElement?.closest('[data-k]')?.dataset.k;
  hueco.hidden = F.length > 0; caja.hidden = !F.length; $('#ayuda').hidden = F.length < 2;
  caja.replaceChildren(...F.map((f, k) => {
    const e = document.createElement('div'); e.dataset.k = f.k; if (f.tono) e.style.setProperty('--tono', `rgb(${f.tono})`); if (!f.url) { e.className = 'espera'; return e; }
    const m = new Image(); m.src = f.url; m.alt = k ? '' : `Foto 1 de ${F.length}`;
    if (!k) { e.append(m); const b = document.createElement('button'); b.type = 'button'; b.className = 'quita'; b.dataset.quita = f.k; b.setAttribute('aria-label', 'Quitar esta foto'); b.innerHTML = EQUIS; e.append(b); }
    else { const b = document.createElement('button'); b.type = 'button'; b.dataset.primera = f.k; b.setAttribute('aria-label', `Poner la primera la foto ${k + 1}`); b.append(m); e.append(b); }
    return e;
  }));
  if (F.length && F.length < MAX) { const l = document.createElement('label'); l.className = 'suma'; l.htmlFor = 'elige'; l.tabIndex = 0; l.setAttribute('role', 'button'); l.setAttribute('aria-label', 'Añadir fotos'); l.innerHTML = MAS; caja.append(l); }
  if (foco) $(`[data-k="${foco}"] button`, caja)?.focus({ preventScroll: true });
  if (!quietas && !calma.matches) $$('[data-k]', caja).forEach((e, k) => {
    const a = antes.get(e.dataset.k), b = e.getBoundingClientRect(); if (!a) return e.animate([{ transform: `translateY(24px) rotate(${k % 2 ? 2 : -2}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: k * 40, easing: suave, fill: 'backwards' });
    if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) > 2) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0', zIndex: 2 }, { transform: 'none', transformOrigin: '0 0', zIndex: 2 }], { duration: 420, easing: suave });
  });
}
let serie = 0;
async function anade(files) {
  const caben = MAX - F.length, l = [...files].slice(0, caben).map((f) => ({ k: `f${++serie}`, f })); falta('#falta-foto', files.length > caben ? 'Caben 10 fotos. Se quedan las 10 primeras.' : '');
  F.push(...l); fotos(); let mal = 0;
  for (const x of l) {
    try { Object.assign(x, await reduce(x.f)); const m = new Image(); m.src = x.url; await m.decode(); } catch { mal++; F = F.filter((y) => y !== x); }
    delete x.f; if (F.includes(x)) fotos(true);
  }
  if (mal) { falta('#falta-foto', mal > 1 ? 'Algunas fotos no se pueden usar. Prueba con otras.' : 'Esta foto no se puede usar. Prueba con otra.'); fotos(); }
}
$('#elige').addEventListener('change', (e) => { const l = [...e.target.files]; e.target.value = ''; if (l.length) anade(l); });
caja.addEventListener('click', (e) => {
  const quita = e.target.closest('[data-quita]'), una = e.target.closest('[data-primera]'); if (sube) return;
  if (quita) { F = F.filter((f) => f.k !== quita.dataset.quita); falta('#falta-foto', ''); fotos(); if (!F.length) $('#elige').focus({ preventScroll: true }); }
  if (una) { const f = F.find((x) => x.k === una.dataset.primera); F = [f, ...F.filter((x) => x !== f)]; fotos(); }
});
caja.addEventListener('keydown', (e) => { if (e.target.matches('.suma') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#elige').click(); } });

/* ---------- Texto ---------- */
const crece = (t) => { if (CSS.supports('field-sizing', 'content')) return; t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; };
const revisa = (t, id) => { const n = t.value.trim().length, s = !n ? 'Escribe algo sobre el tatuaje.' : n > LARGO ? `El texto es demasiado largo. Sobran ${n - LARGO} letras.` : ''; falta(id, s); if (s) t.setAttribute('aria-invalid', 'true'); else t.removeAttribute('aria-invalid'); return !s; };
for (const [t, id] of [[texto, '#falta-texto'], [texto2, '#falta-texto2']]) t.addEventListener('input', () => { crece(t); if ($(id).textContent || t.value.length > LARGO) revisa(t, id); });

/* ---------- Publicar: mientras se sube, amanece ---------- */
const boton = (s, k) => { $('span', publica).textContent = s; $('i', publica).style.transform = `scaleX(${k})`; };
$('#publicar form').addEventListener('submit', async (e) => {
  e.preventDefault(); if (sube) return; falta('#falta-red', '');
  if (!F.length) { falta('#falta-foto', 'Falta la foto.'); $('#publicar .cuadro').scrollIntoView({ block: 'center', behavior: calma.matches ? 'instant' : 'smooth' }); $('#elige').focus({ preventScroll: true }); return; } falta('#falta-foto', '');
  if (!revisa(texto, '#falta-texto')) return texto.focus();
  sube = true; cuerpo.classList.add('sube'); publica.setAttribute('aria-disabled', 'true'); document.activeElement?.blur();
  try {
    while (F.some((f) => !f.url)) await espera(80);
    for (let k = 0; k < F.length; k++) {
      boton(F.length > 1 ? `Subiendo foto ${k + 1} de ${F.length}` : 'Subiendo la foto', (k + .5) / F.length); hora(ALBA + (k + .5) / F.length); await espera(650); if (!navigator.onLine) throw new Error('sin red');
    }
    boton('Un momento...', 1); hora(ALBA + 1); const r = { clave: ultimo?.repite || Date.now(), texto: texto.value.trim(), zona: zona.value, fotos: F.map((f) => f.blob), tono: F[0].tono }; await guarda(r); await espera(250);
    ultimo = { r, F, tarda: Math.round((performance.now() - entro) / 1000) }; F = []; ve('listo', 'push');
  } catch { falta('#falta-red', 'No se ha podido subir. Tus fotos y tu texto siguen aquí.'); hora(ALBA); boton('Reintentar', 0); }
  finally { sube = false; cuerpo.classList.remove('sube'); publica.removeAttribute('aria-disabled'); }
});
const vacia = () => { F = []; texto.value = ''; zona.value = ''; crece(texto); boton('Publicar', 0); for (const id of ['#falta-foto', '#falta-texto', '#falta-red']) falta(id, ''); entro = performance.now(); fotos(); };
$('#deshacer').addEventListener('click', async () => { const u = ultimo; if (!u) return; await borra(u.r.clave); ultimo = null; vacia(); F = u.F; texto.value = u.r.texto; zona.value = u.r.zona; ve('publicar', 'replace'); aviso('Deshecho. Ya no está en la web.'); });
$('#otro').addEventListener('click', () => ve('publicar', 'push'));

/* ---------- Mis tatuajes ---------- */
const tira = cinta(pared, { enlace: (t) => `#/mis/${t.clave}`, rotulo: (t) => t.agente ? 'Agente' : '' });
async function carga() { T = [...(await lista()).map(ficha), ...suyos]; T.forEach((t, k) => { t.id = k; }); }
function montaMis() {
  const k = limpio(q.value.trim()).split(/\s+/).filter(Boolean), L = T.filter((t) => k.every((x) => ` ${limpio(`${t.crudo} ${t.zona}`)}`.replace(/[^a-z0-9]+/g, ' ').includes(` ${x}`)));
  $('#nada').textContent = L.length ? '' : T.length ? `No hay ninguno con «${q.value.trim()}».` : 'Aún no has publicado nada.'; const A = matchMedia('(min-aspect-ratio:5/4)').matches, H = pared.clientHeight - 8;
  tira.monta(L, reparte(L.length, pared.clientWidth, H, { min: A ? (H < 420 ? 84 : 128) : innerWidth < 700 ? 104 : 140, g: A ? 6 : 4, mg: Math.round(parseFloat(getComputedStyle($('#busca')).marginLeft)) || 20, tope: 260 }));
}
q.addEventListener('input', montaMis); $('#busca').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });

/* ---------- Corregir y borrar ---------- */
function montaFicha(t) {
  abierto = t; $('#ficha h1').textContent = nombra(t.crudo); pinta($('#suya'), dir(t, 1)); texto2.value = t.crudo; zona2.value = t.zona; falta('#falta-texto2', ''); $('#origen').textContent = [t.agente ? 'Subido por el agente.' : '', t.fotos.length > 1 ? `Tiene ${t.fotos.length} fotos.` : ''].join(' ').trim(); $('#ver2').href = `/mirador/#/ver/${t.id}`; requestAnimationFrame(() => crece(texto2));
}
const cambiado = () => abierto && (texto2.value.trim() !== abierto.crudo || zona2.value !== abierto.zona);
async function guardaFicha() {
  if (!revisa(texto2, '#falta-texto2')) { texto2.focus(); return false; }
  abierto.crudo = texto2.value.trim(); abierto.zona = zona2.value; if (abierto.mio) { const r = (await lista()).find((x) => x.clave === abierto.clave); if (r) await guarda({ ...r, texto: abierto.crudo, zona: abierto.zona }); } return true;
}
$('#ficha form').addEventListener('submit', async (e) => { e.preventDefault(); if (await guardaFicha()) { abierto = null; history.back(); aviso('Guardado.'); } });
const pregunta = (t, p, si, no) => new Promise((ok) => {
  const d = $('#pregunta'); $('h2', d).textContent = t; $('p', d).textContent = p; const [a, b] = $$('button', d); a.textContent = si; b.textContent = no; let r = null;
  a.onclick = () => { r = true; d.close(); }; b.onclick = () => { r = false; d.close(); }; d.onclick = (e) => { if (e.target === d) d.close(); }; d.onclose = () => ok(r); d.showModal(); b.focus();
  if (!calma.matches) d.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: suave });
});
$('#borrar').addEventListener('click', async () => {
  const t = abierto; if (!await pregunta('¿Borrar este tatuaje?', `«${nombra(t.crudo)}» se quita de la web con sus fotos. No se puede recuperar.`, 'Borrar', 'Cancelar')) return;
  if (t.mio) await borra(t.clave); else suyos.splice(suyos.findIndex((x) => x.clave === t.clave), 1); abierto = null; history.back(); aviso('Borrado.');
});
$('#volver').addEventListener('click', async () => {
  if (cambiado()) { const r = await pregunta('¿Guardar los cambios?', 'Has cambiado este tatuaje y no lo has guardado.', 'Guardar', 'Descartar'); if (r === null) return; if (r && !await guardaFicha()) return; if (r) aviso('Guardado.'); }
  abierto = null; if (history.state?.dentro) history.back(); else ve('mis', 'replace');
});

/* ---------- Entrar y salir ---------- */
$('#salir').addEventListener('click', () => ve('entrar', 'push'));
$('#muestra').addEventListener('click', (e) => { const c = $('#clave'), ve1 = c.type === 'password'; c.type = ve1 ? 'text' : 'password'; e.target.textContent = ve1 ? 'Ocultar' : 'Mostrar'; e.target.setAttribute('aria-pressed', ve1); });
$('#entrar form').addEventListener('submit', (e) => { e.preventDefault(); if (!$('#usuario').value.trim() || !$('#clave').value) { falta('#falta-clave', 'Escribe tu usuario y tu contraseña.'); return $($('#usuario').value.trim() ? '#clave' : '#usuario').focus(); } falta('#falta-clave', ''); $('#clave').value = ''; ve('publicar', 'replace'); });

/* ---------- Cambiar de pantalla ---------- */
const RUTAS = { publicar: '#/', listo: '#/listo', mis: '#/mis', entrar: '#/entrar' }, HORAS = { publicar: ALBA, listo: 12, mis: 13, ficha: 13, entrar: 20 };
const lee = () => { const [a, b] = location.hash.slice(2).split('/'); return a === 'mis' ? (b ? { v: 'ficha', clave: b } : { v: 'mis' }) : a === 'listo' && ultimo ? { v: 'listo' } : a === 'entrar' ? { v: 'entrar' } : { v: 'publicar' }; };
async function muestra(n) {
  if (n.v === 'mis' || n.v === 'ficha') await carga(); const t = n.v === 'ficha' ? T.find((x) => String(x.clave) === n.clave) : null; if (n.v === 'ficha' && !t) return ve('mis', 'replace');
  if (n.v === 'listo') { const f = ultimo.F[0]; pinta($('#nueva'), f.url); await $('#nueva img').decode().catch(() => {}); $('#nombre').textContent = nombra(ultimo.r.texto); $('#tiempo').textContent = `Es una prueba. Has tardado ${ultimo.tarda > 89 ? `${Math.round(ultimo.tarda / 60)} minutos` : `${ultimo.tarda} segundos`}.`; }
  const cambio = () => {
    const antes = v; v = n.v; cuerpo.dataset.v = v === 'ficha' ? 'corregir' : v; $$('main > section').forEach((s) => { s.hidden = s.id !== v; }); mideCielo(); hora(HORAS[v], !antes); if (antes) scrollTo({ top: 0, behavior: 'instant' });
    if (v === 'publicar') { if (ultimo && antes === 'listo') vacia(); else fotos(); } if (v === 'mis') montaMis(); if (t) montaFicha(t);
    $$('#barra a').forEach((a) => { if (a.getAttribute('href') === (v === 'mis' || v === 'ficha' ? '#/mis' : v === 'publicar' ? '#/' : '-')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.title = `${{ publicar: 'Publicar', listo: 'Publicado', mis: 'Mis tatuajes', ficha: 'Corregir', entrar: 'Entrar' }[v]} · Prueba del panel de Cariatide Tattoo`; if (antes) $(`#${v} h1`).focus({ preventScroll: true });
  };
  if (!v || calma.matches || !document.startViewTransition || document.hidden) return cambio();
  const de = t && v === 'mis' ? tira.de([...pared.querySelectorAll('.mini')].map((e) => e.dataset).find((d) => +d.id === t.id)?.i | 0) : v === 'publicar' && n.v === 'listo' ? $('#fotos > :first-child') : null; if (de) de.style.viewTransitionName = 'foto';
  const x = document.startViewTransition(() => { if (de) de.style.viewTransitionName = ''; cambio(); const a = de && (t ? $('#suya') : $('#nueva')); if (a) { const n = $('#nombre'); a.style.viewTransitionName = 'foto'; n.style.viewTransitionName = 'papel'; x.finished.finally(() => { a.style.viewTransitionName = n.style.viewTransitionName = ''; }); } }); x.ready.catch(() => {});
}
function ve(w, modo) { history[`${modo}State`]({ dentro: true }, '', RUTAS[w]); return muestra({ v: w }); }
// El aviso se quita solo o al tocar cualquier sitio.
addEventListener('pointerdown', () => { if ($('#aviso').textContent) aviso(''); });
addEventListener('popstate', () => { const d = $('#pregunta'); if (d.open) d.close(); muestra(lee()); });
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (sube || a.getAttribute('href') === location.hash) return; history.pushState({ dentro: true }, '', a.getAttribute('href')); muestra(lee()); });

let tam = 0, WH = `${innerWidth}x${innerHeight}`;
addEventListener('resize', () => { clearTimeout(tam); tam = setTimeout(() => { const k = `${innerWidth}x${innerHeight}`; if (k === WH || (document.activeElement?.matches('input,textarea') && innerWidth === +WH.split('x')[0])) return; WH = k; mideCielo(); if (v === 'mis') montaMis(); }, 90); });
history.scrollRestoration = 'manual'; muestra(lee());
