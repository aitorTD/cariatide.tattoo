'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { urlFoto } from '@/almacen/direccion.ts';
import { creaCinta, reparte, type Cinta } from '@/motor/cinta.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { buscador, nombreDe } from '@/tatuajes/textos.ts';
import { Lupa } from '@/web/iconos.tsx';

type Props = { oculto: boolean; fichas: Ficha[] | null; fallo: string; base: string; alAbrir: (id: string, mini: HTMLElement) => void; alSalir: () => void; alReintentar: () => void };

/** Todo lo publicado, en una pared de miniaturas que avanza de lado. */
export function MisTatuajes({ oculto, fichas, fallo, base, alAbrir, alSalir, alReintentar }: Props) {
  const [palabras, setPalabras] = useState('');
  const pared = useRef<HTMLDivElement>(null), cinta = useRef<Cinta<Ficha>>(null);
  const vale = buscador(palabras), lista = fichas?.filter((f) => vale(`${f.descripcion} ${f.zona}`));
  const vistas = lista?.map((f) => `${f.id}${f.borrando}${f.fotos[0]?.nombre}`).join();

  useLayoutEffect(() => {
    const caja = pared.current!;
    if (oculto || !lista) return;
    cinta.current ??= creaCinta<Ficha>(caja, {
      mini: (f) => ({ foto: f.fotos[0]!.nombre, tono: f.fotos[0]!.tono, nombre: nombreDe(f.descripcion), id: f.id }),
      enlace: (f) => `/panel/tatuajes?t=${f.id}`,
      src: (n, grande) => urlFoto(base, n, grande ? '480.webp' : '200.webp'),
      rotulo: (f) => (f.borrando ? 'Sin terminar de borrar' : f.origen === 'agente' ? 'Agente' : undefined),
    });
    const monta = () => {
      const apaisada = matchMedia('(min-aspect-ratio:5/4)').matches, alto = caja.clientHeight - 8, x = caja.scrollLeft;
      const mg = Math.round(parseFloat(getComputedStyle(document.getElementById('busca')!).marginLeft)) || 20;
      cinta.current!.monta(lista, reparte(lista.length, caja.clientWidth, alto, { min: apaisada ? (alto < 420 ? 84 : 128) : innerWidth < 700 ? 104 : 140, g: apaisada ? 6 : 4, mg, tope: 260 }));
      caja.scrollLeft = x;
    };
    monta();
    let espera = 0, ancho = innerWidth;
    const mide = () => {
      // El teclado del móvil cambia la altura mientras se busca: no se rehace nada.
      if (document.activeElement?.id === 'q' && innerWidth === ancho) return;
      ancho = innerWidth; clearTimeout(espera); espera = window.setTimeout(monta, 90);
    };
    addEventListener('resize', mide);
    return () => { clearTimeout(espera); removeEventListener('resize', mide); };
    // `vistas` resume la lista: solo se rehace la pared si cambia algo de lo que enseña.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vistas, oculto, base]);

  useEffect(() => {
    const caja = pared.current!;
    const abre = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLElement>('.mini');
      if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      alAbrir(a.dataset.id!, a);
    };
    caja.addEventListener('click', abre);
    return () => caja.removeEventListener('click', abre);
  }, [alAbrir]);

  return (
    <section id="mis" hidden={oculto}>
      <div className="cabeza"><h1 tabIndex={-1}>Mis tatuajes</h1><button type="button" className="enlace" onClick={alSalir}>Salir</button></div>
      <form id="busca" role="search" onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
        <label className="oculto" htmlFor="q">Buscar por palabra</label><Lupa />
        <input id="q" type="search" value={palabras} onChange={(e) => setPalabras(e.target.value)} placeholder="Luna, rosa, pez..." autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search" />
      </form>
      <p id="nada" role="status">
        {fallo ? <>{fallo} <button type="button" className="enlace" onClick={alReintentar}>Reintentar</button></> : !fichas ? 'Cargando...' : !fichas.length ? 'Aún no has publicado nada.' : !lista!.length && `No hay ninguno con «${palabras.trim()}».`}
      </p>
      <div className="cinta" id="pared" ref={pared} />
    </section>
  );
}
