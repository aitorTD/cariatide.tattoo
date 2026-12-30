'use client';
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { creaCielo, type Cielo as Motor } from '@/motor/hora.ts';
import { calma } from '@/motor/util.ts';
import { Cielo, Suelo } from '@/web/cielo.tsx';

/** El cielo del panel. `hora` va de 0 a 12, como en src/motor/hora.ts: publicar es el amanecer. */
export const HORAS = { publicar: 11, listo: 12, mis: 13, corregir: 13, entrar: 20 } as const;
export type Pantalla = keyof typeof HORAS;

export function Escena({ v, hora = HORAS[v], sube = false, children }: { v: Pantalla; hora?: number; sube?: boolean; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null), cielo = useRef<Motor>(null);
  useLayoutEffect(() => {
    const nuevo = !cielo.current;
    cielo.current ??= creaCielo(raiz.current!);
    cielo.current.mide();
    if (nuevo) cielo.current.pon(HORAS[v], true);
  }, [v]);
  useEffect(() => cielo.current?.pon(hora), [hora]);
  useEffect(() => {
    let espera = 0;
    const mide = () => { clearTimeout(espera); espera = window.setTimeout(() => cielo.current?.mide(), 90); };
    addEventListener('resize', mide);
    return () => removeEventListener('resize', mide);
  }, []);
  return (
    <div id="web" ref={raiz} data-v={v} className={sube ? 'sube' : undefined}>
      <Cielo />
      {children}
      <Suelo />
    </div>
  );
}

/** Cambia de pantalla con un fundido. La foto que lleva `foto` por nombre viaja de una a otra. */
export function transita(cambio: () => void, desde?: HTMLElement | null) {
  if (calma() || !document.startViewTransition || document.hidden) return flushSync(cambio);
  if (desde) desde.style.viewTransitionName = 'foto';
  const t = document.startViewTransition(() => {
    if (desde) desde.style.viewTransitionName = '';
    flushSync(cambio);
  });
  t.ready.catch(() => {});
}
