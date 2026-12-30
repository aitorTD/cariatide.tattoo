'use client';
import { useRef, useState } from 'react';
import { urlFoto } from '@/almacen/direccion.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { nombreDe } from '@/tatuajes/textos.ts';
import type { Zona } from '@/tatuajes/zonas.ts';
import { Atras } from '@/web/iconos.tsx';
import { frase } from './api.ts';
import { Campos, revisaTexto } from './campos.tsx';

type Pregunta = (titulo: string, texto: string, si: string, no: string) => Promise<boolean | null>;
type Props = {
  ficha: Ficha;
  base: string;
  pregunta: Pregunta;
  guarda: (descripcion: string, zona: Zona) => Promise<void>;
  borra: () => Promise<void>;
  /** Vuelve a la lista y enseña un aviso, si lo hay. */
  alVolver: (aviso?: string) => void;
};

/** Corregir el texto y la zona de un tatuaje, o borrarlo. */
export function FichaEditar({ ficha, base, pregunta, guarda, borra, alVolver }: Props) {
  const [texto, setTexto] = useState(ficha.descripcion), [zona, setZona] = useState<Zona>(ficha.zona);
  const [faltaTexto, setFaltaTexto] = useState(''), [fallo, setFallo] = useState(''), [ocupado, setOcupado] = useState<'' | 'guarda' | 'borra'>('');
  const caja = useRef<HTMLTextAreaElement>(null);
  const cambiado = texto.trim() !== ficha.descripcion || zona !== ficha.zona;

  async function guardar() {
    const falta = revisaTexto(texto);
    setFaltaTexto(falta);
    if (falta) return caja.current?.focus();
    if (!cambiado) return alVolver();
    setFallo(''); setOcupado('guarda');
    try { await guarda(texto.trim(), zona); alVolver('Guardado.'); } catch (e) { setFallo(frase(e)); setOcupado(''); }
  }
  async function borrar() {
    if (!ficha.borrando && !(await pregunta('¿Borrar este tatuaje?', `«${nombreDe(ficha.descripcion)}» se quita de la web con sus fotos. No se puede recuperar.`, 'Borrar', 'Cancelar'))) return;
    setFallo(''); setOcupado('borra');
    try { await borra(); alVolver('Borrado.'); } catch (e) { setFallo(frase(e)); setOcupado(''); }
  }
  async function volver() {
    if (ocupado) return;
    if (!cambiado || ficha.borrando) return alVolver();
    const r = await pregunta('¿Guardar los cambios?', 'Has cambiado este tatuaje y no lo has guardado.', 'Guardar', 'Descartar');
    if (r) await guardar(); else if (r === false) alVolver();
  }
  const notas = [ficha.origen === 'agente' && 'Subido por el agente.', ficha.fotos.length > 1 && `Tiene ${ficha.fotos.length} fotos.`].filter(Boolean).join(' ');

  return (
    <section id="ficha">
      <div className="cabeza"><button type="button" id="volver" aria-label="Volver a mis tatuajes" onClick={volver}><Atras /></button><h1 tabIndex={-1}>{nombreDe(ficha.descripcion)}</h1></div>
      <form noValidate onSubmit={(e) => { e.preventDefault(); if (!ocupado) void guardar(); }}>
        <div className="cuadro"><div className="marco" style={{ '--tono': `#${ficha.fotos[0]!.tono}` }}><img src={urlFoto(base, ficha.fotos[0]!.nombre, '480.webp')} alt="" /></div><p className="nota" id="origen">{notas}</p></div>
        {ficha.borrando ? (
          <div className="hoja campos"><p>Ya no se ve en la web, pero falta borrar alguna foto.</p></div>
        ) : (
          <Campos id="texto2" filas={4} caja={caja} texto={texto} zona={zona} falta={faltaTexto} alEscribir={(t) => { setTexto(t); if (faltaTexto) setFaltaTexto(revisaTexto(t)); }} alElegir={setZona} />
        )}
        <div className="pie">
          <p className="falta" role="alert">{fallo}</p>
          {ficha.borrando ? (
            <button type="button" className="papel vino grande" aria-disabled={ocupado ? true : undefined} onClick={() => { if (!ocupado) void borrar(); }}><span>{ocupado ? 'Borrando...' : 'Terminar de borrar'}</span></button>
          ) : (
            <>
              <button type="submit" className="papel vino grande" aria-disabled={ocupado ? true : undefined}><span>{ocupado === 'guarda' ? 'Guardando...' : 'Guardar'}</span></button>
              <p className="dos"><button type="button" className="papel" disabled={Boolean(ocupado)} onClick={borrar}>{ocupado === 'borra' ? 'Borrando...' : 'Borrar'}</button><a className="papel" href={`/tatuajes/${ficha.codigo}`}>Ver en la web</a></p>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
