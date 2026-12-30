import { haEntrado } from '@/acceso/pagina.ts';
import { configuracion } from '@/configuracion.ts';

/** Con la web cerrada, solo la ve quien ha entrado en el panel. */
export const puedeVer = async () => configuracion().abierta || haEntrado();

export { Cerrada } from './sueltas.tsx';
