import { cookies } from 'next/headers';
import { configuracion } from '../configuracion.ts';
import { COOKIE, leeSesion } from './sesion.ts';

/** Si quien pide la página ha entrado en el panel. */
export const haEntrado = async () => leeSesion((await cookies()).get(COOKIE)?.value, configuracion().panel) !== null;
