/** Atajos del motor. Todo lo de esta carpeta funciona sin React, sobre lo que ya ha escrito el servidor. */
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const calma = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const suave = 'cubic-bezier(.16,1,.3,1)';
export const entre = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const seguro = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Arrastrar con el ratón. Con el dedo ya lo hace el navegador. */
export function arrastrar(el: HTMLElement) {
  let x0 = 0, y0 = 0, sx = 0, sy = 0, activo = false, movido = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    activo = true; movido = false; x0 = e.clientX; y0 = e.clientY; sx = el.scrollLeft; sy = el.scrollTop;
  });
  addEventListener('pointermove', (e) => {
    if (!activo) return;
    if (!movido && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
    movido = true; el.classList.add('arrastra');
    el.scrollLeft = sx - (e.clientX - x0); el.scrollTop = sy - (e.clientY - y0);
  });
  addEventListener('pointerup', () => { activo = false; el.classList.remove('arrastra'); });
  el.addEventListener('click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  el.addEventListener('dragstart', (e) => e.preventDefault());
}

/** Anima cada elemento la primera vez que entra en pantalla. Sin animación, ya está en su sitio. */
export function alEntrar(els: (HTMLElement | SVGElement | null)[], animar: (e: HTMLElement) => void) {
  if (calma() || !('IntersectionObserver' in window)) return;
  const o = new IntersectionObserver((v) => {
    for (const x of v) if (x.isIntersecting) { o.unobserve(x.target); animar(x.target as HTMLElement); }
  }, { rootMargin: '0px 0px -8% 0px' });
  for (const e of els) if (e) o.observe(e);
}
