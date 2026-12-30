import 'server-only';
import { createHash } from 'node:crypto';
import { revalidateTag, unstable_cache } from 'next/cache';
import { almacen } from '../almacen/index.ts';
import { urlFoto } from '../almacen/direccion.ts';
import { configuracion } from '../configuracion.ts';
import { enOrden, type Ficha } from './esquema.ts';

const ETIQUETA = 'tatuajes';

/** Las fichas publicadas, de la más reciente a la más antigua. Una lectura del almacén vale para todas las páginas. */
export const publicados = unstable_cache(
  async (): Promise<Ficha[]> => enOrden((await almacen().leerFichas()).filter((f) => !f.borrando)),
  [ETIQUETA, configuracion().despliegue],
  { tags: [ETIQUETA] },
);

/** Después de cada cambio: la próxima visita ya lo recibe. */
export const avisaCambio = () => revalidateTag(ETIQUETA, { expire: 0 });

/** Lo que el móvil necesita de cada tatuaje: código, zona, descripción y nombres de sus fotos. */
export type Linea = [codigo: string, zona: string, descripcion: string, fotos: string[]];
export const lineas = (fichas: readonly Ficha[]): Linea[] => fichas.map((f) => [f.codigo, f.zona, f.descripcion, f.fotos.map((x) => x.nombre)]);
/** Cambia cuando cambia la lista, así su dirección se puede guardar para siempre. */
export const huella = (fichas: readonly Ficha[]) => createHash('sha256').update(JSON.stringify(lineas(fichas))).digest('base64url').slice(0, 12);

export const direccionDe = (f: Pick<Ficha, 'codigo'>) => `${configuracion().sitio}/tatuajes/${f.codigo}`;
export const imagenDe = (f: Ficha) => {
  const c = configuracion();
  const u = urlFoto(c.fotos, f.fotos[0]!.nombre, 'compartir.jpg');
  return u.startsWith('/') ? `${c.sitio}${u}` : u;
};
