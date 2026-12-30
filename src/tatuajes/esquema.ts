import { z } from 'zod';
import { ZONAS, type Zona } from './zonas.ts';

/** 32 caracteres al azar, medidas y color medio: 8f3k…-2400x3000-d4a198 */
const NOMBRE_FOTO = /^[0-9a-f]{32}-([1-9]\d{0,4})x([1-9]\d{0,4})-([0-9a-f]{6})$/;

export type Foto = { nombre: string; ancho: number; alto: number; tono: string };
export function fotoDeNombre(nombre: string): Foto | null {
  const m = NOMBRE_FOTO.exec(nombre);
  return m ? { nombre, ancho: Number(m[1]), alto: Number(m[2]), tono: m[3]! } : null;
}

export type Origen = 'panel' | 'agente' | 'carga';
export type Ficha = {
  id: string;
  codigo: string;
  descripcion: string;
  zona: Zona;
  fotos: Foto[];
  origen: Origen;
  /** Fecha del tatuaje: ordena la galería. */
  fecha: string;
  /** Fecha en que se subió a la web. */
  subido: string;
  borrando: boolean;
};

const zona = z.enum(['', ...ZONAS.map((x) => x.id)]) as z.ZodType<Zona>;
const descripcion = z.string().trim();
export const esquemaId = z.uuid({ version: 'v4' });

export const esquemaNuevo = z.object({
  id: esquemaId,
  descripcion,
  zona: zona.default(''),
  fotos: z.array(z.string()).transform((l) => [...new Set(l)]),
});
export type Nuevo = z.infer<typeof esquemaNuevo>;

export const esquemaCorreccion = z
  .object({ descripcion: descripcion.optional(), zona: zona.optional() })
  .refine((c) => c.descripcion !== undefined || c.zona !== undefined);
export type Correccion = z.infer<typeof esquemaCorreccion>;

/** Lo más reciente, primero. */
export const enOrden = (fichas: readonly Ficha[]) =>
  [...fichas].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.subido.localeCompare(a.subido));
