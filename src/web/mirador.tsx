import { preload } from 'react-dom';
import { configuracion } from '@/configuracion.ts';
import { Motor } from '@/motor/motor.tsx';
import { INSTAGRAM } from '@/sitio.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { huella } from '@/tatuajes/lectura.ts';
import { Cielo, Suelo } from './cielo.tsx';
import * as Icono from './iconos.tsx';
import { Portada } from './portada.tsx';
import { Sala } from './sala.tsx';
import { Vacia } from './sueltas.tsx';

type Vista = { v: 'inicio' | 'lejos' } | { v: 'cerca'; ficha: Ficha };

/** Las tres páginas públicas. Todas llevan las dos partes, y a partir de la primera se cambia sin pedir otra. */
export function Mirador({ fichas, vista }: { fichas: readonly Ficha[]; vista: Vista }) {
  const primera = fichas[0];
  if (!primera) return <Vacia />;
  const lista = `/lista?v=${huella(fichas)}`;
  // La sala la necesita enseguida; la portada, solo al tocar algo.
  if (vista.v !== 'inicio') preload(lista, { as: 'fetch', crossOrigin: 'anonymous' });
  return (
    <div id="web" className="entra" data-v={vista.v} data-lista={lista} data-fotos={configuracion().fotos}>
      <Cielo />
      <main>
        <Portada fichas={fichas} oculta={vista.v !== 'inicio'} />
        <Sala fichas={fichas} modo={vista.v} ficha={vista.v === 'cerca' ? vista.ficha : undefined} />
      </main>
      <Suelo />
      <nav id="barra" aria-label="Principal">
        <a href="/" aria-current={vista.v === 'inicio' ? 'page' : undefined}><Icono.Inicio /><span>Inicio</span></a>
        <a href={`/tatuajes/${primera.codigo}`}><Icono.Tatuajes /><span>Tatuajes</span></a>
        <a href="/tatuajes?b=1" aria-current={vista.v === 'lejos' ? 'page' : undefined}><Icono.Lupa /><span>Buscar</span></a>
        <a href={INSTAGRAM} target="_blank" rel="noopener"><Icono.Instagram /><span>Instagram</span></a>
      </nav>
      <Motor />
    </div>
  );
}
