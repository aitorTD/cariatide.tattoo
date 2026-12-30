// Datos y piezas comunes de las propuestas. Todo el contenido es de ejemplo.
export const INSTAGRAM = 'https://www.instagram.com/cariatide.tattoo/';
export const tatuajes = [
  { fotos: [1, 2, 5], texto: 'Texto de ejemplo. Así queda una descripción corta.' },
  { fotos: [2], texto: 'Texto de ejemplo con dos frases. La segunda cuenta un poco más.' },
  { fotos: [5, 4], texto: 'Texto de ejemplo.' },
  { fotos: [4, 6, 8, 3], texto: 'Texto de ejemplo más largo. Aquí se escribe como en un blog: qué es el tatuaje, de dónde salió la idea y lo que haya que contar. Si el texto ocupa varios párrafos, la página crece y la foto se queda arriba.\n\nEste es el segundo párrafo, para ver cómo respira el texto cuando hay mucho que decir.' },
  { fotos: [8, 1], texto: 'Texto de ejemplo. Una descripción de una sola línea.' },
  { fotos: [3], texto: 'Texto de ejemplo, sin más detalles.' },
  { fotos: [6, 7], texto: 'Texto de ejemplo con dos fotos del mismo trabajo.' },
  { fotos: [7, 5, 2], texto: 'Texto de ejemplo. Tres fotos y pocas palabras.' },
  { fotos: [2, 8], texto: 'Texto de ejemplo para un trabajo anterior.' },
  { fotos: [5], texto: 'Texto de ejemplo, uno más.' },
  { fotos: [1, 6], texto: 'Texto de ejemplo. Otra descripción corta.' },
  { fotos: [8], texto: 'Texto de ejemplo con una frase normal, ni corta ni larga.' },
  { fotos: [4, 3], texto: 'Texto de ejemplo de los primeros.' },
  { fotos: [6], texto: 'Texto de ejemplo, el más antiguo.' },
];

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calma = matchMedia('(prefers-reduced-motion: reduce)');
export const titulo = (t) => {
  const uno = t.texto.split('\n')[0];
  return uno.length <= 60 ? uno : uno.slice(0, 60).replace(/\s\S*$/, '') + '...';
};
/** La primera frase se lee grande; el resto, como texto normal. */
export const partes = (t) => {
  const [, uno, resto = ''] = t.texto.match(/^([^\n]{1,90}?[.!?])(?=\s|$)([^]*)$/) || [0, t.texto];
  return { uno, resto: resto.trim().split(/\n+/).filter(Boolean).map((p) => `<p>${p}</p>`).join('') };
};
export const foto = (t, i, sizes, pronto) =>
  `<img data-foto src="/comun/fotos/${t.fotos[i]}.webp" srcset="/comun/fotos/${t.fotos[i]}-p.webp 480w, /comun/fotos/${t.fotos[i]}.webp 900w" sizes="${sizes}" width="900" height="1200" alt="Foto de ejemplo ${i + 1} de ${t.fotos.length}. ${titulo(t)}" draggable="false" ${pronto ? 'fetchpriority="high"' : 'loading="lazy"'}>`;

const trazo = (d) => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const iconos = {
  atras: trazo('<path d="M15 5l-7 7 7 7"/>'),
  sigue: trazo('<path d="M9 5l7 7-7 7"/>'),
  portada: trazo('<path d="M5 20V11a7 7 0 0 1 14 0v9z"/>'),
  galeria: trazo('<path d="M4 4h7v9H4zM15 4h5v5h-5zM4 17h7v3H4zM15 13h5v7h-5z"/>'),
  instagram: trazo('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4h.01"/>'),
};
export const menu = () => `<nav class="menu" aria-label="Principal">
  <a href="#/" data-ir="portada">${iconos.portada}<span>Portada</span></a>
  <a href="#/galeria" data-ir="galeria">${iconos.galeria}<span>Galería</span></a>
  <a href="${INSTAGRAM}" target="_blank" rel="noopener">${iconos.instagram}<span>Instagram</span></a></nav>`;
export const mandos = (n) => n < 2 ? '' : `<div class="mandos"><button type="button" data-paso="-1" aria-label="Foto anterior">${iconos.atras}</button><span class="cuenta" aria-live="polite">1 de ${n}</span><button type="button" data-paso="1" aria-label="Foto siguiente">${iconos.sigue}</button></div>`;

/** Arrastrar con el ratón. Con el dedo ya lo hace el navegador. */
export function arrastrar(el) {
  let x0 = 0, s0 = 0, activo = false, movido = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    activo = true; movido = false; x0 = e.clientX; s0 = el.scrollLeft;
  });
  addEventListener('pointermove', (e) => {
    if (!activo) return;
    const d = e.clientX - x0;
    if (!movido && Math.abs(d) < 6) return;
    movido = true; el.classList.add('arrastra'); el.scrollLeft = s0 - d;
  });
  addEventListener('pointerup', () => {
    if (!activo) return;
    activo = false;
    if (movido) irA(el, centrado(el), () => el.classList.remove('arrastra'));
  });
  el.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
}
export function centrado(el) {
  const c = el.scrollLeft + el.clientWidth / 2;
  const h = [...el.children];
  if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2 && el.scrollLeft > 2) return h.length - 1;
  if (el.scrollLeft <= 2) return 0;
  let m = 0, d = Infinity;
  h.forEach((x, i) => { const v = Math.abs(x.offsetLeft + x.offsetWidth / 2 - c); if (v < d) { d = v; m = i; } });
  return m;
}
export function irA(el, i, luego) {
  const h = el.children[Math.max(0, Math.min(i, el.children.length - 1))];
  if (!h) return;
  el.scrollTo({ left: h.offsetLeft + h.offsetWidth / 2 - el.clientWidth / 2, behavior: calma.matches ? 'auto' : 'smooth' });
  if (luego) setTimeout(luego, 380);
}
/** Anima cada elemento la primera vez que entra en pantalla. Sin animación, ya está en su sitio. */
export function alEntrar(els, animar) {
  if (calma.matches || !('IntersectionObserver' in window)) return;
  const o = new IntersectionObserver((v) => v.forEach((x) => { if (x.isIntersecting) { o.unobserve(x.target); animar(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => o.observe(e));
}
export const suave = 'cubic-bezier(.16,1,.3,1)';
/** Conecta una tira de fotos con sus botones y su cuenta. */
export function visor(raiz) {
  const tira = $('.tira', raiz), caja = $('.mandos', raiz);
  arrastrar(tira);
  if (!caja) return;
  const n = tira.querySelectorAll('[data-foto]').length, [a, b] = $$('button', caja);
  let i = 0;
  const pinta = () => { i = Math.min(centrado(tira), n - 1); $('.cuenta', caja).textContent = `${i + 1} de ${n}`; a.disabled = i === 0; b.disabled = i === n - 1; };
  tira.addEventListener('scroll', () => requestAnimationFrame(pinta), { passive: true });
  caja.addEventListener('click', (e) => { const k = e.target.closest('[data-paso]'); if (k) irA(tira, i + +k.dataset.paso); });
  a.disabled = true;
  const cabe = () => { caja.hidden = tira.scrollWidth <= tira.clientWidth + 2; };
  new ResizeObserver(cabe).observe(tira);
}

/** Cambia de pantalla sin recargar, conserva la posición y anima la foto tocada. */
export function navegar({ pintar, alMostrar = () => {}, buscaEn = {}, sinFundido = () => false }) {
  history.scrollRestoration = 'manual';
  // La entrada de la portada se ve una sola vez, no cada vez que se vuelve a ella.
  document.documentElement.classList.add('entra');
  setTimeout(() => document.documentElement.classList.remove('entra'), 2800);
  const vistas = Object.fromEntries($$('[data-vista]').map((v) => [v.dataset.vista, v]));
  const pos = {}; let actual, idActual;
  const leer = () => {
    const [, v, id] = location.hash.split('/');
    if (v === 't' && tatuajes[id]) return ['tatuaje', +id];
    return [v === 'galeria' ? 'galeria' : 'portada'];
  };
  const enPantalla = (el) => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const buscar = (vista, id) => vista === 'tatuaje'
    ? $$('[data-foto]', vistas.tatuaje).filter(enPantalla)[0]
    : $$(`[data-id="${id}"] [data-foto]`, buscaEn[vista] || vistas[vista]).filter(enPantalla)[0];
  function mostrar() {
    const [nueva, id] = leer();
    if (nueva === actual && id === idActual) return;
    const primera = !actual, vieja = actual, clave = id ?? idActual;
    if (!primera) pos[vieja] = scrollY;
    const cambio = () => {
      for (const [n, v] of Object.entries(vistas)) v.hidden = n !== nueva;
      if (nueva === 'tatuaje') pintar(vistas.tatuaje, tatuajes[id], id);
      document.body.dataset.pantalla = nueva;
      scrollTo({ top: nueva === 'tatuaje' ? 0 : pos[nueva] || 0, behavior: 'instant' });
      $$('[data-ir]').forEach((a) => a.dataset.ir === nueva ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      actual = nueva; idActual = id;
      alMostrar(nueva, id);
      if (!primera) $('[data-foco]', vistas[nueva])?.focus({ preventScroll: true });
    };
    if (primera || calma.matches || !document.startViewTransition || sinFundido(vieja, nueva)) return cambio();
    const a = clave !== undefined && buscar(vieja, clave);
    if (a) a.style.viewTransitionName = 'foto';
    let b;
    const vt = document.startViewTransition(() => {
      if (a) a.style.viewTransitionName = '';
      cambio();
      b = a && buscar(nueva, clave);
      if (b) b.style.viewTransitionName = 'foto';
    });
    vt.ready.catch(() => {});
    vt.finished.finally(() => { if (b) b.style.viewTransitionName = ''; });
  }
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-volver]');
    if (v && history.state?.dentro) { e.preventDefault(); history.back(); return; }
    const l = e.target.closest('a[href^="#/"]');
    if (l && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (l.getAttribute('href') !== location.hash) { history.pushState({ dentro: true }, '', l.getAttribute('href')); mostrar(); } }
  });
  addEventListener('popstate', mostrar);
  addEventListener('keydown', (e) => {
    if (actual !== 'tatuaje') return;
    if (e.key === 'Escape') $('[data-volver]', vistas.tatuaje)?.click();
    const p = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (p) $(`[data-paso="${p}"]`, vistas.tatuaje)?.click();
  });
  mostrar();
}

/** Si el dispositivo no llega, baja la resolución del lienzo mientras se mueve; al parar, vuelve a dibujarlo nítido. */
export function ritmo(ajustar, pedir) {
  let f = 1, puesto = 1, antes = 0, fijo = 0, d = [], u = 0, espera = 0;
  const pon = (x) => { if (x !== puesto) ajustar(puesto = x); };
  return (t) => {
    const x = t - u; u = t; clearTimeout(espera);
    if (f < 1) espera = setTimeout(() => { if (puesto < 1) { pon(1); pedir(); } }, 320);
    if (x > 320) { d = []; return; }
    pon(f); if (t < fijo || (d.push(x) < 16 && d.reduce((a, b) => a + b) < 500)) return;
    const m = d.sort((a, b) => a - b)[d.length >> 1]; d = [];
    // Si bajar no sirvió (por ejemplo, con el ahorro de batería a 30 imágenes por segundo), se deshace.
    // Si va muy lento, eso no puede ser: se sigue bajando.
    if (antes && m > antes * .87 && m < 45) { f = Math.min(1, f / .72); antes = 0; fijo = t + 20000; return pon(f); }
    if (m > 21 && f > .5) { antes = m; pon(f *= .72); } else antes = 0;
  };
}
