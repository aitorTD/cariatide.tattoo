import type { Copia } from './tipos.ts';

/** Dirección de una copia. Es una cuenta, sin preguntar nada al almacén: también la usa el móvil. */
export const urlFoto = (base: string, nombre: string, copia: Copia) => `${base}/fotos/${nombre}/${copia}`;
