import { configuracion } from '../configuracion.ts';
import { almacenBlob } from './blob.ts';
import { almacenDisco } from './disco.ts';
import type { Almacen } from './tipos.ts';

let elegido: Almacen | undefined;
export function almacen(): Almacen {
  const c = configuracion();
  return (elegido ??= c.almacen === 'blob' ? almacenBlob(c.claves) : almacenDisco(c.datos));
}
