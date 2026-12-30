import { $, $$, calma, entre } from './util.ts';

/** La hora del cielo. Una vuelta son 12 fotos: mañana, tarde, puesta de sol, noche con estrellas y vuelta a amanecer. */
export const VUELTA = 12;

type RGB = [number, number, number];
const rgb = (h: string): RGB => [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16)) as RGB;
// Color del sol, del templo y de la barra del navegador en cada uno de los seis cielos, que están en mirador.css.
const SOLES = ['CE8F7F', 'CE8F7F', 'C9806F', 'C9705F', 'DDA58F', 'DDA58F'].map(rgb);
const PIEDRAS = ['B79AA8', 'A9849A', '8A5B75', '5F2F4B', '35162A', '1C0C17'].map(rgb);
const ALTOS = ['F1EBDD', 'E3D8DF', 'D9BDC2', 'B98694', '6B3B56', '3A1C31'].map(rgb);
/** En cada hora: cielo, sitio del sol (de izquierda a derecha, y altura: 1 es ya bajo el mar) y noche. */
const PASOS = [
  [0, .08, .17, 0], [.55, .2, .1, 0], [1, .34, .08, 0], [1.5, .48, .14, 0], [2, .6, .29, 0], [2.5, .68, .5, 0],
  [3, .74, .71, 0], [3.9, .78, .9, .1], [4.7, .8, 1.3, .7], [5, 0, 1.6, 1], [4.4, -.02, 1.3, .45], [2.6, 0, .74, 0],
] as const;

const mezcla = (lista: RGB[], c: number) => {
  const a = Math.min(lista.length - 1, Math.floor(c)), x = lista[a]!, y = lista[Math.min(lista.length - 1, a + 1)]!;
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * (c - a)))})`;
};

export type Cielo = ReturnType<typeof creaCielo>;

/** `sombras` dice qué fotos están a la vista: su sombra cae hacia el lado contrario al sol. */
export function creaCielo(raiz: HTMLElement, sombras: () => Element[] = () => []) {
  const cielo = $('.cielo', raiz)!, mar = $('.mar', raiz)!, sol = $('.sol', raiz)!, brillo = $('.brillo', raiz)!, cabo = $('.cabo', raiz)!, estrellas = $('.estrellas', raiz)!, oscuras = $('.de-noche', raiz)!;
  const tema = $<HTMLMetaElement>('meta[name=theme-color]');
  const capas = [$$('.cielo > .horas > i', raiz), $$('.mar .horas > i', raiz)];
  let ancho = 0, horizonte = 0, tamano = 0, mira = 0;
  let h = 0, meta = 0, corre = 0, antes = 0, turno = 0;
  let puesto: Record<string, unknown> = {};
  const caidas = new WeakMap<Element, string>();
  /** Solo toca lo que cambia. */
  const pon = <T,>(clave: string, valor: T, f: (v: T) => void) => { if (puesto[clave] !== valor) { puesto[clave] = valor; f(valor); } };

  function pinta(hora: number) {
    const k = ((hora % VUELTA) + VUELTA) % VUELTA, a = Math.floor(k), f = k - a, p = PASOS[a]!, q = PASOS[(a + 1) % VUELTA]!;
    const [c, x0, y0, noche] = p.map((v, i) => v + (q[i]! - v) * f) as [number, number, number, number];
    let x = x0, y = y0;
    // Con la foto delante, el sol va por donde se le ve: en el móvil asoma por arriba; en apaisado baja por la derecha, hasta detrás del templo.
    if (mira === 1) { x *= 1.27; y -= .13 * entre((.8 - y) * 2, 0, 1); } else if (mira) { x = .64 + x * .43; y += .2 * Math.max(0, 1 - y / .9); }
    // Cada cielo se funde sobre el anterior. Solo se ven dos a la vez.
    for (const [g, lista] of capas.entries()) lista.forEach((e, j) => {
      const o = j ? entre(c - j + 1, 0, 1) : 1;
      pon(`c${g}${j}`, c >= j + 1 || !o ? 0 : Number(o.toFixed(3)), (v) => { e.style.opacity = String(v); e.style.visibility = v ? 'visible' : 'hidden'; e.style.willChange = v ? 'opacity' : ''; });
    });
    const color = mezcla(SOLES, c), px = x * (ancho - tamano);
    sol.style.transform = `translate3d(${px.toFixed(1)}px,${(y * horizonte).toFixed(1)}px,0)`;
    pon('filo', mira === 1 && y < .4, (v) => { sol.style.borderColor = v ? 'transparent' : 'var(--hueso)'; });
    pon('sol', color, (v) => { sol.style.backgroundColor = v; brillo.style.color = v; });
    brillo.style.transform = `translate3d(${px.toFixed(1)}px,0,0)`;
    pon('brillo', entre((.3 + y * .75) * (y > 1 ? Math.max(0, 1 - (y - 1) * 4) : 1), 0, .95).toFixed(3), (v) => { brillo.style.opacity = v; });
    pon('piedra', mezcla(PIEDRAS, c), (v) => { cabo.style.color = v; });
    pon('noche', noche.toFixed(3), (v) => { estrellas.style.opacity = String(Number(v) * (mira ? 1 : .6)); oscuras.style.opacity = v; });
    if (noche) estrellas.style.transform = `translate3d(${(-(k - 7) * 14).toFixed(1)}px,${((k - 9) * 6).toFixed(1)}px,0)`;
    pon('claras', c > 3.45, (v) => raiz.classList.toggle('noche', v));
    const sx = Math.round((x - .4) * -88) / 2, sy = Math.round((20 - Math.min(1, y) * 13) * 2) / 2, s = `${sx},${sy}`;
    for (const e of sombras()) if (caidas.get(e) !== s) { caidas.set(e, s); (e as HTMLElement).style.setProperty('--shx', `${sx}px`); (e as HTMLElement).style.setProperty('--shy', `${sy}px`); }
    if (tema && (!(turno++ % 9) || !corre)) pon('tema', mezcla(ALTOS, c), (v) => { tema.content = v; });
  }

  /** Sigue al dedo con un poco de peso. Con saltos grandes no corre más de media vuelta por segundo: así no parpadea. */
  function anda(t: number) {
    const dt = Math.min(48, t - antes) || 16; antes = t;
    const d = (((meta - h) % VUELTA) + VUELTA * 1.5) % VUELTA - VUELTA / 2, tope = 6.5 * dt / 1000;
    h += entre(d * (1 - Math.exp(-dt / 55)), -tope, tope);
    if (Math.abs(d) < .004) { h = meta; corre = 0; return pinta(h); }
    pinta(h); corre = requestAnimationFrame(anda);
  }

  const mide = () => {
    ancho = cielo.clientWidth; horizonte = mar.offsetTop; tamano = sol.offsetWidth;
    mira = raiz.dataset.v === 'cerca' ? (ancho < innerHeight * 1.25 ? 1 : 2) : 0;
    puesto = {}; pinta(h);
  };
  return {
    mide,
    /** La hora a la que va el cielo, en horas enteras: al cambiar de pantalla se sigue desde aquí, sin saltos. */
    ahora: () => Math.round(meta),
    pon(hora: number, ya = false) {
      meta = hora;
      if (ya || calma()) { h = hora; cancelAnimationFrame(corre); corre = 0; return pinta(h); }
      if (!corre) { antes = performance.now(); corre = requestAnimationFrame(anda); }
    },
  };
}
