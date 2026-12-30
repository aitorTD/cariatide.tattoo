'use client';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { LIMITES } from '@/tatuajes/limites.ts';
import { ZONAS, type Zona } from '@/tatuajes/zonas.ts';
import { Baja } from '@/web/iconos.tsx';

/** Qué le falta a la descripción, o una frase vacía si está bien. */
export function revisaTexto(texto: string) {
  const n = texto.trim().length;
  if (!n) return 'Escribe algo sobre el tatuaje.';
  return n > LIMITES.descripcion ? `El texto es demasiado largo. Sobran ${n - LIMITES.descripcion} letras.` : '';
}

type Props = {
  id: string;
  texto: string;
  zona: Zona;
  falta: string;
  pista?: string;
  filas: number;
  caja: RefObject<HTMLTextAreaElement | null>;
  alEscribir: (texto: string) => void;
  alElegir: (zona: Zona) => void;
};

/** La descripción y la zona del cuerpo. Los usan Publicar y Corregir. */
export function Campos({ id, texto, zona, falta, pista, filas, caja, alEscribir, alElegir }: Props) {
  const hoja = useRef<HTMLDivElement>(null);
  // El cuadro crece con el texto. Los navegadores nuevos lo hacen solos.
  useLayoutEffect(() => {
    const t = hoja.current?.querySelector('textarea');
    if (!t || CSS.supports('field-sizing', 'content')) return;
    t.style.height = 'auto';
    t.style.height = `${t.scrollHeight + 2}px`;
  }, [texto]);
  return (
    <div className="hoja campos" ref={hoja}>
      <label htmlFor={id}>Descripción</label>
      <textarea id={id} ref={caja} rows={filas} value={texto} onChange={(e) => alEscribir(e.target.value)} aria-invalid={falta ? true : undefined} aria-describedby={`${id}-pista ${id}-falta`} />
      <p className="nota" id={`${id}-pista`}>{pista}</p>
      <p className="falta" id={`${id}-falta`} role="alert">{falta}</p>
      <div className="fila">
        <label htmlFor={`${id}-zona`}>Zona del cuerpo</label>
        <span className="elige">
          <select id={`${id}-zona`} value={zona} onChange={(e) => alElegir(e.target.value as Zona)}>
            <option value="">Sin elegir</option>
            {ZONAS.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}
          </select>
          <Baja />
        </span>
      </div>
    </div>
  );
}
