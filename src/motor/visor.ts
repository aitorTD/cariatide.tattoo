import { urlFoto } from '../almacen/direccion.ts';
import type { Copia } from '../almacen/tipos.ts';
import { NOMBRE } from '../sitio.ts';
import type { Linea } from '../tatuajes/lectura.ts';
import { alternativo, buscador, nombreDe, partes } from '../tatuajes/textos.ts';
import { cuentaZonas, zonaDe } from '../tatuajes/zonas.ts';
import { HUECO } from '../web/medidas.ts';
import { creaCinta, planDePared } from './cinta.ts';
import { creaCielo } from './hora.ts';
import { creaPortada } from './portada.ts';
import { $, $$, arrastrar, calma, entre, seguro, suave } from './util.ts';

type Foto = { nombre: string; r: number; tono: string };
type Tatuaje = { id: string; zona: string; texto: string; nombre: string; fotos: Foto[] };
/** Dónde está quien mira: en la portada, con una foto delante (cerca) o viendo la pared (lejos). */
type Vista = 'inicio' | 'cerca' | 'lejos';
type Sitio = { v: Vista; id: string | null; z: string; q: string; foco?: boolean };

const INICIO: Sitio = { v: 'inicio', id: null, z: '', q: '' };

const lee = (url: string): Sitio => {
  const u = new URL(url, location.href), z = zonaDe(u.searchParams.get('z') ?? '')?.id ?? '', q = u.searchParams.get('q')?.trim() ?? '';
  const id = /^\/tatuajes\/([^/]+)\/?$/.exec(u.pathname)?.[1];
  if (id) return { v: 'cerca', id, z, q };
  return u.pathname.startsWith('/tatuajes') ? { v: 'lejos', id: null, z, q, foco: u.searchParams.has('b') } : INICIO;
};
const ruta = ({ v, id, z, q }: Sitio) => {
  if (v === 'inicio') return '/';
  const o = new URLSearchParams();
  if (z) o.set('z', z);
  if (q) o.set('q', q);
  return `/tatuajes${v === 'cerca' && id ? `/${id}` : ''}${o.size ? `?${o}` : ''}`;
};

async function pide(url: string): Promise<Tatuaje[]> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`La lista ha respondido ${r.status}`);
  return ((await r.json()) as Linea[]).map(([id, zona, texto, fotos]) => ({
    id, zona, texto, nombre: nombreDe(texto),
    fotos: fotos.map((nombre) => { const [, w, h, tono] = /-(\d+)x(\d+)-(\w+)$/.exec(nombre) ?? ['', '3', '4', 'e3d8df']; return { nombre, r: Number(w) / Number(h), tono: tono! }; }),
  }));
}

export function arranca(web: HTMLElement) {
  const ancha = matchMedia('(min-aspect-ratio:5/4)'), raton = matchMedia('(pointer:fine)');
  const inicio = $('#inicio')!, sala = $('#sala')!, cerca = $('#cerca')!, escena = $('#escena')!, hoja = $('#hoja')!, otras = $('#otras')!, caja = $('#cinta')!, nada = $('#nada')!, q = $<HTMLInputElement>('#q')!, elige = $<HTMLSelectElement>('#zona')!, cambia = $<HTMLAnchorElement>('#cambia')!;
  const base = web.dataset.fotos!, src = (n: string, c: Copia) => urlFoto(base, n, c);

  /** Todos, los que se están viendo (L) y cuál (i). Hasta que llega la lista, los enlaces cargan otra página. */
  let todos: Tatuaje[] = [], zonas = cuentaZonas(todos), L: Tatuaje[] = [], i = 0;
  const delPanel = document.referrer.startsWith(`${location.origin}/panel`);
  let E: Sitio = { ...INICIO, v: web.dataset.v as Vista }, montado = false;
  const filtra = (z: string, palabras: string) => { const vale = buscador(palabras); return todos.filter((t) => (!z || t.zona === z) && vale(`${t.texto} ${t.zona}`)); };
  const primero = (z: string, palabras = '') => filtra(z, palabras)[0]?.id ?? todos[0]!.id;

  /* ---------- El cielo ---------- */
  const laminas = () => escena.children;
  const cielo = creaCielo(web, () => (E.v === 'inicio' ? portada.recortes : E.v === 'cerca' ? [i - 1, i, i + 1].map((k) => laminas()[k]?.firstElementChild).filter((e) => e != null) : []));
  const portada = creaPortada(web, inicio, cielo);
  let espera = 0;
  addEventListener('scroll', () => { if (E.v !== 'inicio' || espera) return; espera = requestAnimationFrame(() => { espera = 0; if (E.v === 'inicio') portada.dia(); }); }, { passive: true });

  /* ---------- Una foto grande cada vez: al pasarla, pasa también la hora ---------- */
  const ancho = () => escena.clientWidth || 1;
  let llenas = new Set<number>(), sale = 0, marca = 0, cambio0 = 0;
  const srcset = (n: string) => [480, 960, 1600].map((w) => `${src(n, `${w}.webp` as Copia)} ${w}w`).join(', ');
  const lamina = (k: number) => {
    const t = L[k]!, f = t.fotos[0]!;
    return `<button type="button" class="pieza" data-id="${t.id}" aria-label="Ver la foto a pantalla completa"${k === i ? '' : ' tabindex="-1"'} style="--r:${f.r}"><span class="marco" style="--tono:#${f.tono}"><img src="${src(f.nombre, '960.webp')}" srcset="${srcset(f.nombre)}" sizes="${HUECO}" width="960" height="${Math.round(960 / f.r)}" alt="${seguro(alternativo(t.texto, 0, t.fotos.length))}" draggable="false" decoding="async" ${k === i ? 'fetchpriority="high"' : 'loading="lazy"'}></span></button>`;
  };
  /** Solo existen las fotos que están cerca. */
  function llena() {
    for (let k = Math.max(0, i - 1); k <= Math.min(L.length - 1, i + 1); k++) if (!llenas.has(k)) { laminas()[k]!.innerHTML = lamina(k); llenas.add(k); }
    for (const k of llenas) {
      if (Math.abs(k - i) > 3) { laminas()[k]!.textContent = ''; llenas.delete(k); } else { const b = laminas()[k]!.firstElementChild as HTMLElement | null; if (b) b.tabIndex = k === i ? 0 : -1; }
    }
  }
  const flecha = (d: number, nombre: string, no: boolean) => `<button type="button" data-paso="${d}" aria-label="${nombre}"${no ? ' disabled' : ''}><svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg></button>`;
  function pintaDice(anima = false) {
    const t = L[i]!, { titulo, parrafos } = partes(t.texto), z = zonas.find((x) => x.id === t.zona), cuenta = `${i + 1} de ${L.length}`;
    const paso = (document.activeElement as HTMLElement | null)?.dataset?.paso;
    hoja.innerHTML = `<div class="titulo"><h1 class="${titulo ? 'rotulo' : 'oculto'}">${seguro(titulo || t.nombre)}</h1><span class="cuenta" aria-hidden="true">${cuenta}</span></div>`
      + (parrafos.length ? `<div class="texto">${parrafos.map((p) => `<p>${seguro(p)}</p>`).join('')}</div>` : '')
      + (z && E.z !== z.id && z.n > 1 ? `<a class="enlace" href="${ruta({ v: 'cerca', id: t.id, z: z.id, q: '' })}">Ver más en ${z.en}</a>` : '')
      + `<div class="pasa" role="group" aria-label="Pasar">${flecha(-1, 'Tatuaje anterior', i === 0)}<output>${cuenta}</output>${flecha(1, 'Tatuaje siguiente', i === L.length - 1)}</div>`;
    otras.innerHTML = t.fotos.length > 1 ? t.fotos.map((f, k) => `<button type="button" data-f="${k}" aria-label="Foto ${k + 1} de ${t.fotos.length}"${k ? '' : ' aria-current="true"'}><img src="${src(f.nombre, '200.webp')}" alt="" width="200" height="267"></button>`).join('') : '';
    if (paso) ($(`[data-paso="${paso}"]:not(:disabled)`, hoja) ?? $('[data-paso]:not(:disabled)', hoja))?.focus({ preventScroll: true });
    // El papel se despliega. Si se pasa muy deprisa, solo cambia.
    const ahora = performance.now();
    if (anima && !calma() && ahora - cambio0 > 260) {
      hoja.animate([{ clipPath: 'inset(0 62% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 380, easing: suave });
      otras.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    cambio0 = ahora;
  }
  let guarda = 0;
  // Se conserva el estado que pone Next.js: así no pide otra página al cambiar la dirección.
  const direccion = () => history.replaceState(history.state, '', ruta(E));
  const titula = (t: string) => { document.title = t ? `${t} · ${NOMBRE}` : NOMBRE; };
  function pon(k: number, conCalma = false, conTira = true) {
    i = k; E.id = L[k]!.id; cerca.scrollTop = 0; llena(); pintaDice(true);
    if (conTira) tira.marca(k, conCalma);
    titula(L[k]!.nombre); clearTimeout(guarda); guarda = window.setTimeout(direccion, 180);
  }
  escena.addEventListener('scroll', () => {
    cancelAnimationFrame(marca);
    marca = requestAnimationFrame(() => {
      if (E.v !== 'cerca' || !montado) return;
      const x = escena.scrollLeft / ancho(), k = entre(Math.round(x), 0, L.length - 1);
      cielo.pon(x + sale); if (k !== i) pon(k, true);
    });
  }, { passive: true });
  escena.addEventListener('touchstart', () => tira.suelta(), { passive: true });
  /** Ir a un tatuaje. Si está lejos, la foto cambia sin recorrer todas las de en medio. */
  function va(destino: number, { salta = false, conTira = true } = {}) {
    const k = entre(destino, 0, L.length - 1);
    if (k === i) return;
    if (conTira) tira.suelta();
    if (!salta && Math.abs(k - i) < 2 && !calma()) return escena.scrollTo({ left: k * ancho(), behavior: 'smooth' });
    pon(k, false, conTira); escena.scrollTo({ left: k * ancho(), behavior: 'instant' }); cielo.pon(k + sale);
    const m = $('.marco', laminas()[k]!);
    if (calma() || !m) return;
    for (const a of m.getAnimations()) a.cancel();
    if (!salta) m.animate([{ transform: 'translateY(26px) rotate(1.4deg)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: suave });
  }
  const tira = creaCinta<Tatuaje>(caja, {
    mini: (t) => ({ foto: t.fotos[0]!.nombre, tono: t.fotos[0]!.tono, nombre: t.nombre, id: t.id }),
    enlace: (t) => ruta({ v: 'cerca', id: t.id, z: E.z, q: E.q }),
    src: (n, grande) => src(n, grande ? '480.webp' : '200.webp'),
    alMover: (k) => va(k, { salta: true, conTira: false }),
  });

  /* ---------- Montar las dos distancias ---------- */
  let pared0 = 0;
  function montaCerca(ya: boolean) {
    // La foto que ya está en pantalla se queda: no parpadea ni se vuelve a pedir.
    const vista = $$('.pieza', escena).find((p) => p.dataset.id === L[i]!.id);
    const secciones = L.map(() => document.createElement('section'));
    llenas = new Set(); if (vista) { secciones[i]!.append(vista); llenas.add(i); }
    escena.replaceChildren(...secciones); escena.scrollTo({ left: i * ancho(), behavior: 'instant' });
    llena(); pintaDice(); cielo.pon(i + sale, ya);
    const s = getComputedStyle(caja), h = Math.floor(caja.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)), w = Math.round(h * .75);
    tira.monta(L, { filas: 1, tira: true, w, h, g: 6, mg: Math.round((caja.clientWidth - w) / 2) }); tira.marca(i);
  }
  const pantallas = () => caja.scrollLeft / Math.max(1, caja.clientWidth);
  function montaLejos(ya: boolean) {
    nada.textContent = L.length ? '' : `No hay ninguno con «${E.q}». Prueba con otra palabra.`;
    tira.monta(L, planDePared(L.length, caja, Math.round(parseFloat(getComputedStyle($('#busca')!).marginRight)) || 20));
    if (i >= 0 && L[i]) tira.marca(i);
    pared0 = cielo.ahora() - Math.round(pantallas()); cielo.pon(Math.round(pared0 + pantallas()), ya);
  }
  // Al parar se queda en una hora entera, que es cuando las letras se leen mejor.
  let quieto = 0;
  caja.addEventListener('scroll', () => {
    if (E.v !== 'lejos') return;
    const h = pared0 + pantallas(); cielo.pon(h); clearTimeout(quieto);
    quieto = window.setTimeout(() => { if (E.v === 'lejos') cielo.pon(Math.round(h)); }, 160);
  }, { passive: true });
  function pintaMandos() {
    const enZona = (z: string) => ruta({ v: E.v, id: E.v === 'cerca' ? primero(z) : null, z, q: '' });
    elige.value = E.z;
    $('#zonas')!.innerHTML = zonas.length ? [{ id: '', nombre: 'Todos', n: todos.length }, ...zonas].map((z) => `<a href="${enZona(z.id)}"${E.z === z.id && !E.q ? ' aria-current="true"' : ''}>${z.nombre}<span>${z.n}</span></a>`).join('') : '';
    cambia.href = ruta({ v: 'lejos', id: null, z: E.z, q: E.q }); $('span', cambia)!.textContent = E.q ? `«${E.q}»` : 'Ver todos';
    if (q.value.trim() !== E.q) q.value = E.q;
    $('#rotulo')!.hidden = E.v !== 'lejos';
    for (const a of $$<HTMLAnchorElement>('#barra a')) {
      const es = a.getAttribute('href') === '/' ? E.v === 'inicio' : a.pathname === '/tatuajes' && E.v === 'lejos';
      if (es) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  }

  /* ---------- Cambiar de pantalla ---------- */
  let vt: ViewTransition | null = null, bajada = 0, desde: HTMLElement | null = null;
  const enPantalla = (e: Element | null | undefined) => {
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return r.width && r.right > 8 && r.left < innerWidth - 8 && r.bottom > 40 && r.top < innerHeight - 40 ? (e as HTMLElement) : null;
  };
  const marcoDe = (a: Element) => a.querySelector('.marco') ?? a;
  /** La foto de un tatuaje en la pantalla en la que se está, para que viaje hasta la siguiente. */
  const fotoDe = (id: string) => {
    if (E.v === 'cerca') return $('.marco', laminas()[i] ?? escena);
    if (E.v === 'lejos') return enPantalla(tira.de(L.findIndex((t) => t.id === id)));
    if (desde?.isConnected && desde.dataset.id === id) return enPantalla(marcoDe(desde));
    return $$(`#inicio [data-id="${id}"]`).map(marcoDe).map(enPantalla).find(Boolean) ?? null;
  };
  function aplica(n: Sitio, primera = false) {
    const era = E, clave = n.v === 'cerca' ? n.id : era.v === 'cerca' ? era.id : null;
    const cambio = () => {
      if (!primera && E.v === 'inicio') bajada = scrollY;
      const mismas = n.z === era.z && n.q === era.q;
      E = { v: n.v, id: n.id, z: n.z, q: n.q }; montado = true;
      web.dataset.v = E.v; inicio.hidden = E.v !== 'inicio'; sala.hidden = E.v === 'inicio'; web.classList.remove('baja', 'sola'); cielo.mide();
      if (E.v === 'inicio') { if (!primera) scrollTo({ top: bajada, behavior: 'instant' }); portada.mide(); titula(''); return pintaMandos(); }
      sala.dataset.modo = E.v; L = filtra(E.z, E.q);
      if (E.v === 'cerca' && !L.length) { E.z = E.q = ''; L = todos; }
      if (E.v === 'cerca') {
        i = Math.max(0, L.findIndex((t) => t.id === E.id)); E.id = L[i]!.id;
        // El día empieza donde esté el cielo en ese momento, para que no salte.
        sale = primera ? -i : cielo.ahora() - i;
        pintaMandos(); montaCerca(primera); titula(L[i]!.nombre);
      } else {
        i = era.v === 'cerca' && mismas ? L.findIndex((t) => t.id === era.id) : -1;
        pintaMandos(); montaLejos(primera); titula(zonaDe(E.z)?.nombre ?? 'Todos los tatuajes');
        if (n.foco && raton.matches) q.focus({ preventScroll: true });
      }
    };
    if (primera || calma() || !document.startViewTransition || document.hidden) return cambio();
    vt?.skipTransition();
    const a = clave && era.v !== n.v ? fotoDe(clave) : null;
    if (a) a.style.viewTransitionName = 'foto';
    let b: HTMLElement | null = null;
    const v = (vt = document.startViewTransition(() => {
      if (a) a.style.viewTransitionName = '';
      cambio(); b = a && clave ? fotoDe(clave) : null;
      if (b) b.style.viewTransitionName = 'foto';
    }));
    v.ready.catch(() => {});
    void v.finished.finally(() => { if (b) b.style.viewTransitionName = ''; if (vt === v) vt = null; });
  }
  function ve(n: Sitio, modo: 'push' | 'replace' = 'push') {
    clearTimeout(guarda);
    if (modo === 'push') direccion();
    const estado = { ...history.state, dentro: modo === 'push' || Boolean(history.state?.dentro) };
    if (modo === 'push') history.pushState(estado, '', ruta(n)); else history.replaceState(estado, '', ruta(n));
    aplica(n);
  }
  const vuelve = () => { if (history.state?.dentro || delPanel) history.back(); else ve(INICIO, 'replace'); };

  /* ---------- Foto a pantalla completa ---------- */
  const lupa = $<HTMLDialogElement>('#lupa')!, mesa = $('.mesa', lupa)!;
  arrastrar(mesa);
  function amplia(pieza: Element, fx = .5, fy = .45) {
    const m = $<HTMLImageElement>('img', pieza)!, r = m.getBoundingClientRect(), forma = r.width / r.height;
    const w = Math.max(r.width * (ancha.matches ? 1.9 : 2.1), innerWidth * (ancha.matches ? .7 : 1.8)), h = w / forma, grande = new Image(Math.round(w), Math.round(h));
    grande.alt = m.alt; grande.draggable = false; grande.src = m.src.replace('960.webp', '1600.webp'); grande.style.background = `url("${m.currentSrc}") center/cover`;
    mesa.replaceChildren(grande); lupa.showModal(); mesa.scrollTo({ left: fx * w - innerWidth / 2, top: fy * h - innerHeight / 2, behavior: 'instant' });
    const transformOrigin = `${fx * 100}% ${fy * 100}%`;
    if (!calma()) grande.animate([{ transform: `scale(${r.width / w})`, transformOrigin }, { transform: 'none', transformOrigin }], { duration: 360, easing: suave });
  }
  lupa.addEventListener('click', (e) => { if ((e.target as Element).closest('.mesa,button')) lupa.close(); });
  /** Otra foto del mismo tatuaje, en el mismo sitio. */
  function otraFoto(k: number) {
    const f = L[i]?.fotos[k], pieza = laminas()[i]?.firstElementChild as HTMLElement | null, m = pieza && $<HTMLImageElement>('img', pieza);
    if (!f || !m) return;
    pieza.style.setProperty('--r', String(f.r)); $('.marco', pieza)!.style.setProperty('--tono', `#${f.tono}`);
    m.srcset = srcset(f.nombre); m.src = src(f.nombre, '960.webp'); m.alt = alternativo(L[i]!.texto, k, L[i]!.fotos.length);
    if (!calma()) m.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 260 });
    for (const x of $$('[data-f]', otras)) if (Number(x.dataset.f) === k) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
  }

  /* ---------- Toques, gestos y teclas ---------- */
  document.addEventListener('click', (e) => {
    const en = <T extends HTMLElement>(s: string) => (e.target as Element).closest<T>(s);
    const pieza = en('#escena .pieza');
    if (pieza) { const r = pieza.getBoundingClientRect(); return amplia(pieza, e.detail ? (e.clientX - r.left) / r.width : .5, e.detail ? (e.clientY - r.top) / r.height : .45); }
    if (!montado || !todos.length) return;
    const f = en('[data-f]'); if (f) return otraFoto(Number(f.dataset.f));
    const p = en('[data-paso]'); if (p) return va(i + Number(p.dataset.paso));
    const a = en<HTMLAnchorElement>('a[href^="/"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !(a.pathname === '/' || /^\/tatuajes(\/|$)/.test(a.pathname))) return;
    e.preventDefault();
    if (a.id === 'volver') return vuelve();
    if (E.v === 'cerca' && a.matches('.mini')) return va(Number(a.dataset.i));
    const n = lee(a.href);
    if (n.v === 'cerca' && !todos.some((t) => t.id === n.id)) return location.assign(a.href);
    if (ruta(n) === ruta(E)) { if (n.v === 'inicio') scrollTo({ top: 0, behavior: calma() ? 'instant' : 'smooth' }); if (n.foco) q.focus({ preventScroll: true }); return; }
    desde = a.dataset.de === 'primera' ? $('#primera') : a.dataset.de === 'historia' ? $('.historia .fotos a') : a;
    if (E.v === 'lejos' && n.v === 'lejos') { ve(n, 'replace'); if (n.foco) q.focus({ preventScroll: true }); return; }
    ve(n);
  });
  elige.addEventListener('change', () => { const z = elige.value; ve({ v: E.v, id: E.v === 'cerca' ? primero(z) : null, z, q: E.v === 'lejos' ? E.q : '' }, 'replace'); });
  let teclea = 0;
  q.addEventListener('input', () => {
    clearTimeout(teclea);
    teclea = window.setTimeout(() => {
      const v = q.value.trim(); if (v === E.q || E.v !== 'lejos' || !todos.length) return;
      E.q = v; if (v) E.z = ''; L = filtra(E.z, v); i = -1; pintaMandos(); montaLejos(false); direccion();
      if (!calma()) caja.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 220 });
    }, 130);
  });
  document.addEventListener('submit', (e) => {
    if (!todos.length || !(e.target instanceof HTMLFormElement) || e.target.role !== 'search') return;
    e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur();
    if (E.v === 'inicio') ve({ v: 'lejos', id: null, z: '', q: String(new FormData(e.target).get('q') ?? '').trim() });
  });
  let rueda = 0;
  sala.addEventListener('wheel', (e) => {
    if (E.v !== 'cerca' || caja.contains(e.target as Node) || (hoja.contains(e.target as Node) && hoja.scrollHeight > hoja.clientHeight + 2)) return;
    if (e.ctrlKey) { e.preventDefault(); if (e.deltaY > 6) lejos(); return; }
    if (!ancha.matches || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 10) return;
    const t = performance.now(); if (t - rueda < 380) return;
    rueda = t; va(i + Math.sign(e.deltaY));
  }, { passive: false });
  // Con dos dedos: juntar aleja hasta ver todos; separar acerca la foto.
  const lejos = () => { if (E.v === 'cerca' && !vt && todos.length) ve({ v: 'lejos', id: null, z: E.z, q: E.q }); };
  const lado = (t: TouchList) => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
  let pinza = 0;
  sala.addEventListener('touchstart', (e) => { pinza = e.touches.length === 2 ? lado(e.touches) : 0; }, { passive: true });
  sala.addEventListener('touchmove', (e) => {
    if (!pinza || e.touches.length !== 2) return;
    e.preventDefault(); const k = lado(e.touches) / pinza, [a, b] = [e.touches[0]!, e.touches[1]!];
    if (E.v === 'cerca' && k < .8) { pinza = 0; lejos(); }
    else if (E.v === 'cerca' && k > 1.22) { pinza = 0; const p = laminas()[i]?.firstElementChild; if (p) amplia(p); }
    else if (E.v === 'lejos' && k > 1.22 && L.length) { pinza = 0; document.elementFromPoint((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2)?.closest<HTMLElement>('.mini')?.click(); }
  }, { passive: false });
  addEventListener('popstate', () => {
    if (lupa.open) lupa.close();
    if (!todos.length) return location.reload();
    const n = lee(location.href);
    if (n.v === 'cerca' && E.v === 'cerca' && n.z === E.z && n.q === E.q && n.id === E.id) return;
    aplica(n);
  });
  addEventListener('keydown', (e) => {
    if (lupa.open || e.metaKey || e.ctrlKey || e.altKey || E.v === 'inicio' || !montado || !todos.length || (e.target as Element).matches?.('select')) return;
    if (e.key === 'Escape') return vuelve();
    const d = { ArrowLeft: -1, ArrowRight: 1, Home: -1e5, End: 1e5 }[e.key];
    if (d && E.v === 'cerca') { e.preventDefault(); va(i + d); }
  });
  // Con el ratón se arrastra como con el dedo: basta un tirón corto para pasar.
  {
    let x0 = 0, s0 = 0, k0 = 0, tirando = false, movido = false;
    escena.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; tirando = true; movido = false; x0 = e.clientX; s0 = escena.scrollLeft; k0 = i; tira.suelta(); });
    addEventListener('pointermove', (e) => { if (!tirando) return; const d = e.clientX - x0; if (!movido && Math.abs(d) < 6) return; movido = true; escena.classList.add('arrastra'); escena.scrollLeft = s0 - d; });
    addEventListener('pointerup', (e) => {
      if (!tirando) return;
      tirando = false; if (!movido) return;
      const d = e.clientX - x0, k = entre(Math.abs(d) > 60 ? k0 - Math.sign(d) : k0, 0, L.length - 1);
      escena.scrollTo({ left: k * ancho(), behavior: calma() ? 'instant' : 'smooth' }); setTimeout(() => escena.classList.remove('arrastra'), 420);
    });
    escena.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
    escena.addEventListener('dragstart', (e) => e.preventDefault());
  }
  let tam = 0, medida = `${innerWidth}x${innerHeight}`;
  new ResizeObserver(() => {
    clearTimeout(tam);
    tam = window.setTimeout(() => {
      const k = `${innerWidth}x${innerHeight}`;
      if (k === medida) return portada.mide();
      // El teclado del móvil cambia la altura mientras se busca: no se rehace nada.
      if (document.activeElement === q && !ancha.matches && innerWidth === Number(medida.split('x')[0])) return;
      medida = k; cielo.mide(); portada.mide();
      if (todos.length && E.v === 'cerca') montaCerca(true);
      if (todos.length && E.v === 'lejos') montaLejos(true);
    }, 90);
  }).observe(document.body);

  /* ---------- Empezar ---------- */
  if (delPanel) {
    // El panel instalado en el móvil no tiene botón de atrás: la barra lleva de vuelta.
    const a = $<HTMLAnchorElement>('#barra a:last-child')!;
    a.href = '/panel'; a.removeAttribute('target'); $('span', a)!.textContent = 'Panel';
    $('svg', a)!.innerHTML = '<path d="M15 5l-7 7 7 7"/>';
  }
  history.scrollRestoration = 'manual';
  const aqui = lee(location.href);
  const carga = () => pide(web.dataset.lista!).then((t) => { todos = t; zonas = cuentaZonas(t); if (aqui.v === 'inicio') montado = true; else aplica(aqui, true); }).catch(console.error);
  cielo.mide();
  if (aqui.v === 'inicio') {
    portada.mide();
    // La portada ya está completa. La lista se pide cuando no estorba, o al ir a tocar algo.
    let pedida = false; const una = () => { if (!pedida) { pedida = true; void carga(); } };
    addEventListener('pointerdown', una, { once: true, passive: true });
    if (document.readyState === 'complete') setTimeout(una, 600); else addEventListener('load', () => setTimeout(una, 600), { once: true });
  } else void carga();
  setTimeout(() => web.classList.remove('entra'), 2600);
}
