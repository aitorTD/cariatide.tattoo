'use client';
import { useEffect } from 'react';
import { arranca } from './visor.ts';

let hecho = false;
/** Pone en marcha la web cuando la página ya se ve. No pinta nada. */
export function Motor() {
  useEffect(() => {
    const raiz = document.getElementById('web');
    if (hecho || !raiz) return;
    hecho = true;
    arranca(raiz);
  }, []);
  return null;
}
