'use client';
import { useRef, useState, type FormEvent } from 'react';
import { calma } from '@/motor/util.ts';
import type { Ficha, Foto } from '@/tatuajes/esquema.ts';
import { LIMITES } from '@/tatuajes/limites.ts';
import type { Zona } from '@/tatuajes/zonas.ts';
import { Fallo, frase } from './api.ts';
import { Campos, revisaTexto } from './campos.tsx';
import { FotosElegidas, type Elegida } from './fotos-elegidas.tsx';
import { reducirFoto } from './reducir-foto.ts';

/** Lo que hay en el formulario. El `id` se decide aquí: repetir el envío no crea dos tatuajes. */
export type Borrador = { id: string; fotos: Elegida[]; texto: string; zona: Zona };
export const borradorVacio = (): Borrador => ({ id: crypto.randomUUID(), fotos: [], texto: '', zona: '' });

type Pide = <T>(metodo: string, ruta: string, cuerpo?: Blob | object) => Promise<T>;
type Props = { oculto: boolean; borrador: Borrador; /** Lo último que hay, aunque todavía no se haya pintado. */ actual: () => Borrador; cambia: (f: (b: Borrador) => Borrador) => void; pide: Pide; alAvanzar: (parte: number | null) => void; alPublicar: (ficha: Ficha) => void };

export function FormularioPublicar({ oculto, borrador, actual, cambia, pide, alAvanzar, alPublicar }: Props) {
  const [faltaFoto, setFaltaFoto] = useState(''), [faltaTexto, setFaltaTexto] = useState(''), [faltaRed, setFaltaRed] = useState('');
  const [boton, setBoton] = useState<{ dice: string; lleva: number } | null>(null);
  const entrada = useRef<HTMLInputElement>(null), caja = useRef<HTMLTextAreaElement>(null), subiendo = useRef(false), preparando = useRef(Promise.resolve());
  const pon = (clave: string, datos: Partial<Elegida>) => cambia((b) => ({ ...b, fotos: b.fotos.map((f) => (f.clave === clave ? { ...f, ...datos } : f)) }));

  function anade(archivos: File[]) {
    const caben = LIMITES.fotos - borrador.fotos.length;
    const nuevas = archivos.slice(0, caben).map((archivo) => ({ clave: crypto.randomUUID() as string, archivo }));
    setFaltaFoto(archivos.length > caben ? `Caben ${LIMITES.fotos} fotos. Se quedan las ${LIMITES.fotos} primeras.` : '');
    cambia((b) => ({ ...b, fotos: [...b.fotos, ...nuevas.map(({ clave }) => ({ clave }))] }));
    // De una en una: varias fotos grandes a la vez agotan la memoria del móvil.
    preparando.current = preparando.current.then(async () => {
      const malas = new Set<string>();
      for (const { clave, archivo } of nuevas) {
        try {
          const lista = await reducirFoto(archivo), url = URL.createObjectURL(lista.archivo);
          pon(clave, { ...lista, url });
        } catch {
          malas.add(clave);
        }
      }
      if (!malas.size) return;
      cambia((b) => ({ ...b, fotos: b.fotos.filter((f) => !malas.has(f.clave)) }));
      setFaltaFoto(malas.size > 1 ? 'Algunas fotos no se pueden usar. Prueba con otras.' : 'Esta foto no se puede usar. Prueba con otra.');
    });
  }

  async function publica(e: FormEvent) {
    e.preventDefault();
    if (subiendo.current) return;
    setFaltaRed('');
    if (!borrador.fotos.length) {
      setFaltaFoto('Falta la foto.');
      const elige = entrada.current!;
      elige.closest('.cuadro')?.scrollIntoView({ block: 'center', behavior: calma() ? 'instant' : 'smooth' });
      return elige.focus({ preventScroll: true });
    }
    setFaltaFoto('');
    const falta = revisaTexto(borrador.texto);
    setFaltaTexto(falta);
    if (falta) return caja.current?.focus();

    subiendo.current = true;
    (document.activeElement as HTMLElement | null)?.blur();
    const avanza = (dice: string, lleva: number) => { setBoton({ dice, lleva }); alAvanzar(lleva); };
    try {
      avanza('Preparando...', 0);
      await preparando.current;
      const { fotos, id, texto, zona } = actual();
      if (!fotos.length) throw new Fallo('formato_no_admitido', '');
      const nombres: string[] = [];
      for (const [k, f] of fotos.entries()) {
        avanza(fotos.length > 1 ? `Subiendo foto ${k + 1} de ${fotos.length}` : 'Subiendo la foto', (k + 0.5) / fotos.length);
        // Al reintentar, las que ya están subidas no se repiten.
        const nombre = f.nombre ?? (await pide<Foto>('POST', '/api/fotos', f.archivo!)).nombre;
        nombres.push(nombre);
        pon(f.clave, { nombre });
      }
      avanza('Un momento...', 1);
      const { tatuaje } = await pide<{ tatuaje: Ficha }>('POST', '/api/tatuajes', { id, descripcion: texto, zona, fotos: nombres });
      alPublicar(tatuaje);
      setBoton(null);
    } catch (error) {
      const codigo = error instanceof Fallo ? error.codigo : 'error_interno';
      if (codigo === 'foto_perdida') cambia((b) => ({ ...b, fotos: b.fotos.map((f) => ({ ...f, nombre: undefined })) }));
      setFaltaRed(codigo === 'sin_red' || codigo === 'error_interno' ? 'No se ha podido subir. Tus fotos y tu texto siguen aquí.' : frase(error));
      setBoton(actual().fotos.length ? { dice: 'Reintentar', lleva: 0 } : null);
      alAvanzar(null);
    } finally {
      subiendo.current = false;
    }
  }

  return (
    <section id="publicar" hidden={oculto}>
      <h1 tabIndex={-1}>Nuevo tatuaje</h1>
      <form noValidate onSubmit={publica}>
        <FotosElegidas
          fotos={borrador.fotos}
          falta={faltaFoto}
          entrada={entrada}
          alAnadir={anade}
          alQuitar={(clave) => { setFaltaFoto(''); cambia((b) => ({ ...b, fotos: b.fotos.filter((f) => f.clave !== clave) })); }}
          alPonerPrimera={(clave) => cambia((b) => ({ ...b, fotos: [...b.fotos.filter((f) => f.clave === clave), ...b.fotos.filter((f) => f.clave !== clave)] }))}
        />
        <Campos
          id="texto" filas={3} pista="La primera frase será el título." caja={caja}
          texto={borrador.texto} zona={borrador.zona} falta={faltaTexto}
          alEscribir={(texto) => { cambia((b) => ({ ...b, texto })); if (faltaTexto || texto.length > LIMITES.descripcion) setFaltaTexto(revisaTexto(texto)); }}
          alElegir={(zona) => cambia((b) => ({ ...b, zona }))}
        />
        <div className="pie">
          <p className="falta" role="alert">{faltaRed}</p>
          <button type="submit" className="papel vino grande" aria-disabled={boton && boton.dice !== 'Reintentar' ? true : undefined}>
            <i style={{ transform: `scaleX(${boton?.lleva ?? 0})` }} /><span aria-live="polite">{boton?.dice ?? 'Publicar'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
