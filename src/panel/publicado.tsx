'use client';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { nombreDe } from '@/tatuajes/textos.ts';

/** Lo que se ve justo después de publicar. */
export function Publicado({ ficha, foto, ocupado, alDeshacer, alSeguir }: { ficha: Ficha; foto: string; ocupado: boolean; alDeshacer: () => void; alSeguir: () => void }) {
  return (
    <section id="listo">
      <div className="dicho"><h1 tabIndex={-1}>Publicado</h1></div>
      <div className="cuadro"><div className="marco"><img src={foto} alt="" /></div><p className="papel" id="nombre">{nombreDe(ficha.descripcion)}</p></div>
      <div className="pie">
        <a className="papel vino grande" href={`/tatuajes/${ficha.codigo}`}>Ver en la web</a>
        <p className="dos">
          <button type="button" className="papel" disabled={ocupado} onClick={alDeshacer}>{ocupado ? 'Quitando...' : 'Deshacer'}</button>
          <button type="button" className="papel" onClick={alSeguir}>Publicar otro</button>
        </p>
      </div>
    </section>
  );
}
