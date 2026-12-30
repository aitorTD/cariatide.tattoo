import type { Ficha } from '../tatuajes/esquema.ts';

/** Las copias de cada foto que usa la web. El original va aparte, en el espacio privado. */
export const COPIAS = ['200.webp', '480.webp', '960.webp', '1600.webp', 'compartir.jpg'] as const;
export type Copia = (typeof COPIAS)[number];
export type Archivos = Record<Copia, Buffer> & { original: Buffer };

export type Cambio = (fichas: Ficha[]) => Ficha[] | Promise<Ficha[]>;

export interface Almacen {
  /** Guarda el original y las cinco copias. */
  guardarFoto(nombre: string, archivos: Archivos): Promise<void>;
  existeFoto(nombre: string): Promise<boolean>;
  leerOriginal(nombre: string): Promise<Buffer | null>;
  /** Borra los seis archivos. No falla si ya no están. */
  borrarFoto(nombre: string): Promise<void>;
  /** Nombre y fecha de cada foto guardada. Gasta escrituras: solo para los programas de scripts/. */
  listarFotos(): Promise<{ nombre: string; fecha: Date }[]>;
  /** Todas las fichas, sin caché. */
  leerFichas(): Promise<Ficha[]>;
  /** Lee, aplica el cambio, guarda la versión anterior y escribe. Si otro cambio se adelanta, repite. */
  cambiarFichas(cambio: Cambio): Promise<Ficha[]>;
  /** Bytes ocupados. Solo para los programas de scripts/. */
  espacioUsado(): Promise<number>;
}

export const INTENTOS = 3;
