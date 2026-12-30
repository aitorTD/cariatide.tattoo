import { calma, entre } from './util.ts';

/** Cómo se reparten las miniaturas: filas, tamaño, hueco y margen. `tira` es la fila única de debajo de la foto. */
export type Plan = { filas: number; w: number; h: number; g: number; mg: number; tira?: boolean };
type Mini = { foto: string; tono: string; nombre: string; id: string };
type Opciones<T> = {
  mini: (t: T) => Mini;
  enlace: (t: T) => string;
  src: (foto: string, grande: boolean) => string;
  alMover?: (i: number) => void;
  /** Texto que se pone encima de algunas. */
  rotulo?: (t: T) => string | undefined;
};
export type Cinta<T> = ReturnType<typeof creaCinta<T>>;

/** Las miniaturas: una tira de una fila o una pared entera. Avanza de lado y solo existen las que están cerca. */
export function creaCinta<T>(caja: HTMLElement, { mini, enlace, src, alMover, rotulo }: Opciones<T>) {
  const dentro = document.createElement('div');
  caja.replaceChildren(dentro);
  let lista: readonly T[] = [], plan: Plan = { filas: 1, w: 42, h: 56, g: 4, mg: 0 };
  const hay = new Map<number, HTMLAnchorElement>();
  let activo = -1, dedo = false, marca = 0, para = 0;
  const paso = () => plan.w + plan.g, columnas = () => Math.ceil(lista.length / plan.filas);
  const enTira = () => Boolean(plan.tira) && plan.filas === 1;

  function crea(i: number) {
    const t = lista[i]!, { foto, tono, nombre, id } = mini(t), e = document.createElement('a'), m = new Image(200, 267), r = rotulo?.(t);
    e.className = 'mini'; e.href = enlace(t); e.dataset.id = id; e.dataset.i = String(i);
    e.style.cssText = `left:${plan.mg + Math.floor(i / plan.filas) * paso()}px;top:${(i % plan.filas) * (plan.h + plan.g)}px;width:${plan.w}px;height:${plan.h}px;--tono:#${tono}`;
    m.decoding = 'async'; m.draggable = false; m.alt = nombre; m.src = src(foto, plan.w * Math.min(devicePixelRatio, 2) > 240);
    e.append(m);
    if (r) { const s = document.createElement('span'); s.textContent = r; e.append(s); }
    if (enTira()) e.tabIndex = -1;
    if (i === activo) e.setAttribute('aria-current', 'true');
    return e;
  }
  function pinta() {
    const x = caja.scrollLeft - plan.mg, a = Math.max(0, Math.floor(x / paso()) - 4), b = Math.min(columnas(), Math.ceil((x + caja.clientWidth) / paso()) + 5);
    const desde = a * plan.filas, hasta = Math.min(lista.length, b * plan.filas);
    for (const [i, e] of hay) if (i < desde || i >= hasta) { e.remove(); hay.delete(i); }
    for (let i = desde; i < hasta; i++) if (!hay.has(i)) { const e = crea(i); hay.set(i, e); dentro.append(e); }
  }
  function senala(i: number) { hay.get(activo)?.removeAttribute('aria-current'); activo = i; hay.get(i)?.setAttribute('aria-current', 'true'); }

  caja.addEventListener('scroll', () => {
    cancelAnimationFrame(marca);
    marca = requestAnimationFrame(() => {
      pinta();
      if (!dedo || !enTira()) return;
      const i = entre(Math.round(caja.scrollLeft / paso()), 0, lista.length - 1);
      if (i !== activo) { senala(i); alMover?.(i); }
      clearTimeout(para); para = window.setTimeout(() => { if (dedo) caja.scrollTo({ left: activo * paso(), behavior: 'smooth' }); }, 170);
    });
  }, { passive: true });
  for (const e of ['touchstart', 'wheel']) caja.addEventListener(e, () => { dedo = true; }, { passive: true });
  caja.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); caja.scrollLeft += e.deltaY; } }, { passive: false });
  // Con el ratón también se puede arrastrar.
  let x0 = 0, s0 = 0, tira = false, movido = false;
  caja.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; tira = true; movido = false; x0 = e.clientX; s0 = caja.scrollLeft; });
  addEventListener('pointermove', (e) => { if (!tira) return; const d = e.clientX - x0; if (!movido && Math.abs(d) < 5) return; movido = dedo = true; caja.scrollLeft = s0 - d; });
  addEventListener('pointerup', () => { tira = false; });
  caja.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  caja.addEventListener('dragstart', (e) => e.preventDefault());

  return {
    suelta() { dedo = false; },
    monta(nueva: readonly T[], p: Plan) {
      lista = nueva; plan = p; activo = -1; dedo = false; hay.clear(); dentro.textContent = '';
      dentro.style.width = `${Math.max(0, columnas() * paso() - plan.g + 2 * plan.mg)}px`; pinta();
    },
    /** Señala una y la deja a la vista: en la tira, en el centro. */
    marca(i: number, conCalma = false) {
      senala(i);
      if (dedo) return;
      const x = plan.mg + Math.floor(i / plan.filas) * paso(), v = caja.clientWidth, fuera = x < caja.scrollLeft + 4 || x + plan.w > caja.scrollLeft + v - 4;
      const left = enTira() ? i * paso() : fuera ? x - (v - plan.w) / 2 : null;
      if (left === null) return;
      caja.scrollTo({ left, behavior: conCalma && !calma() && Math.abs(left - caja.scrollLeft) < 900 ? 'smooth' : 'instant' }); pinta();
    },
    de: (i: number) => hay.get(i),
  };
}

/** Cuántas filas y de qué tamaño, para que quepan todas si es posible. Si no, se sigue de lado. */
export function reparte(n: number, ancho: number, alto: number, { min, g, mg, tope }: { min: number; g: number; mg: number; tope: number }): Plan {
  const libre = ancho - 2 * mg;
  let mejor: { filas: number; h: number } | null = null;
  for (let filas = 1; filas <= Math.min(n, 12); filas++) {
    const c = Math.ceil(n / filas), h = Math.min((alto - (filas - 1) * g) / filas, (libre - (c - 1) * g) / c / .75, tope);
    if (h >= min && (!mejor || h > mejor.h)) mejor = { filas, h };
  }
  if (!mejor) { const filas = Math.max(1, Math.floor((alto + g) / (min * 1.06 + g))); mejor = { filas, h: (alto - (filas - 1) * g) / filas }; }
  const h = Math.floor(mejor.h);
  return { filas: mejor.filas, w: Math.floor(h * .75), h, g, mg };
}
/** Lo mínimo que mide una miniatura de la pared en cada pantalla. */
export const planDePared = (n: number, caja: HTMLElement, margen: number) => {
  const apaisada = matchMedia('(min-aspect-ratio:5/4)').matches, alto = caja.clientHeight - 8;
  return reparte(n, caja.clientWidth, alto, { min: apaisada ? (alto < 420 ? 84 : 128) : innerWidth < 700 ? 92 : 128, g: apaisada ? 6 : 4, mg: margen, tope: apaisada ? 420 : 300 });
};
