import type { Cielo } from './hora.ts';
import { $, $$, alEntrar, arrastrar, entre, suave } from './util.ts';

/** La portada: el día pasa mientras se baja, y cada recorte se posa al llegar a él. */
export function creaPortada(web: HTMLElement, inicio: HTMLElement, cielo: Cielo) {
  const recortes = $$('.primera, .camino li:not(.fin-c), .fotos a', inicio), porche = $('.porche', inicio);
  if (porche) arrastrar(porche);

  /** A qué altura toca cada hora. Las partes que no están no cuentan. */
  let horas: (readonly [number, number])[] = [[0, 0], [1, 0]], alba = 0, ella = Infinity;
  function mide() {
    if (inicio.hidden) return;
    const H = innerHeight, y = (s: string) => { const e = $(s, inicio); return e ? e.getBoundingClientRect().top + scrollY : null; };
    const z = y('.zonas'), hi = y('.historia'), d = y('.indice'), e = y('.ella')!;
    const lista: (readonly [number, number])[] = [[0, 0]];
    if (z !== null) lista.push([z - H * .5, 2.6], [z + H * .15, 4.7]);
    if (hi !== null) lista.push([hi - H * .1, 5.7]);
    if (d !== null) lista.push([d - H, 6.5], [d - H * .45, 8.3]); else lista.push([e - H * .45, 8.3]);
    lista.push([e, 9], [e + 1e5, 9]);
    horas = lista.filter(([h], k) => !k || h > lista[k - 1]![0]); alba = H * .3; ella = e - H * .7; dia(true);
  }
  function dia(ya = false) {
    const y = scrollY; let k = 1;
    while (k < horas.length - 1 && y > horas[k]![0]) k++;
    const [a, ha] = horas[k - 1]!, [b, hb] = horas[k]!;
    cielo.pon(ha + (hb - ha) * entre((y - a) / Math.max(1, b - a), 0, 1), ya);
    web.classList.toggle('baja', y > alba); web.classList.toggle('sola', y > ella);
  }

  // Cada recorte se posa y después se despliega su papel.
  alEntrar($$('.camino li:not(.fin-c), .fotos a', inicio), (e) => {
    const lado = e.getBoundingClientRect().left > innerWidth / 5 ? 1 : -1;
    $('.marco', e)!.animate([{ transform: `translate(${lado * 26}px,54px) rotate(${lado * 2.4}deg)` }, { transform: 'none' }], { duration: 900, easing: suave });
    e.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: .17 }], { duration: 900, pseudoElement: '::before' });
    $('.papel', e)?.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 620, delay: 260, easing: suave, fill: 'backwards' });
  });
  // La constelación se traza estrella a estrella.
  alEntrar([$('.corona', inicio)], (e) => {
    $('path', e)!.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
    $$('circle', e).forEach((c, k) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 120 + k * 210, fill: 'backwards' }));
  });
  // El templo se levanta: suben las columnas y encima se posa el techo.
  alEntrar([porche], (e) => {
    const easing = 'cubic-bezier(.3,0,.1,1)';
    $$('li', e).forEach((x, k) => x.animate([{ clipPath: 'inset(100% -10% 0 -10%)' }, { clipPath: 'inset(0 -10% -20px -10%)' }], { duration: 760, delay: 60 + k * 70, easing, fill: 'backwards' }));
    for (const x of [$('.techo', e), $('.greca', e)]) x?.animate([{ translate: '0 -46px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 620, delay: 760, easing, fill: 'backwards' });
  });
  return { recortes, mide, dia };
}
