'use client';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { calma, suave } from '@/motor/util.ts';
import { LIMITES } from '@/tatuajes/limites.ts';
import { Equis, Fotos, Mas } from '@/web/iconos.tsx';

/** Una foto elegida. `url` llega cuando el móvil la ha preparado; `nombre`, cuando ya está subida. */
export type Elegida = { clave: string; archivo?: Blob; url?: string; tono?: string; nombre?: string };

type Props = { fotos: Elegida[]; falta: string; entrada: RefObject<HTMLInputElement | null>; alAnadir: (archivos: File[]) => void; alQuitar: (clave: string) => void; alPonerPrimera: (clave: string) => void };

/** El hueco para elegir fotos y las que ya hay. La primera, grande, es la que se verá en la galería. */
export function FotosElegidas({ fotos, falta, entrada, alAnadir, alQuitar, alPonerPrimera }: Props) {
  const caja = useRef<HTMLDivElement>(null), sitios = useRef(new Map<string, DOMRect>());
  const orden = fotos.map((f) => f.clave).join();

  // Las que cambian de sitio van hasta él en vez de saltar. Las nuevas entran desde abajo.
  useLayoutEffect(() => {
    const antes = sitios.current, ahora = new Map<string, DOMRect>();
    [...(caja.current?.querySelectorAll<HTMLElement>('[data-k]') ?? [])].forEach((e, k) => {
      const b = e.getBoundingClientRect(), a = antes.get(e.dataset.k!);
      ahora.set(e.dataset.k!, b);
      if (calma() || !b.width) return;
      if (!a) e.animate([{ transform: `translateY(24px) rotate(${k % 2 ? 2 : -2}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: k * 40, easing: suave, fill: 'backwards' });
      else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) + Math.abs(a.width - b.width) > 2) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width})`, transformOrigin: '0 0', zIndex: 2 }, { transform: 'none', transformOrigin: '0 0', zIndex: 2 }], { duration: 420, easing: suave });
    });
    sitios.current = ahora;
  }, [orden]);

  return (
    <div className="cuadro">
      <label className="marco hueco" hidden={fotos.length > 0}>
        <input className="oculto" id="elige" ref={entrada} type="file" accept="image/*" multiple onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) alAnadir(l); }} />
        <Fotos /><span>Elegir fotos</span>
      </label>
      <div id="fotos" ref={caja} hidden={!fotos.length}>
        {fotos.map((f, k) => (
          <div key={f.clave} data-k={f.clave} className={f.url ? undefined : 'espera'} style={{ '--tono': f.tono }}>
            {f.url && !k && <><img src={f.url} alt={`Foto 1 de ${fotos.length}`} /><button type="button" className="quita" aria-label="Quitar esta foto" onClick={() => alQuitar(f.clave)}><Equis /></button></>}
            {f.url && k > 0 && <button type="button" aria-label={`Poner la primera la foto ${k + 1}`} onClick={() => alPonerPrimera(f.clave)}><img src={f.url} alt="" /></button>}
          </div>
        ))}
        {fotos.length > 0 && fotos.length < LIMITES.fotos && <button type="button" className="suma" aria-label="Añadir fotos" onClick={() => entrada.current?.click()}><Mas /></button>}
      </div>
      {fotos.length > 1 && <p className="nota">Toca otra foto para ponerla la primera.</p>}
      <p className="falta" role="alert">{falta}</p>
    </div>
  );
}
