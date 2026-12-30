import { createHash, timingSafeEqual } from 'node:crypto';
import type { Configuracion } from '../configuracion.ts';
import { ErrorApi } from '../errores.ts';
import { COOKIE, leeSesion } from './sesion.ts';

export type Quien = { quien: 'panel'; emitida: number } | { quien: 'agente' };

const cookieDe = (peticion: Request, nombre: string) =>
  peticion.headers.get('cookie')?.split(/;\s*/).find((c) => c.startsWith(`${nombre}=`))?.slice(nombre.length + 1);

const CAMBIAN = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/** Una web ajena no puede usar la sesión de ella: su dirección no coincide con esta. */
export function compruebaOrigen(peticion: Request) {
  const origen = peticion.headers.get('origin');
  const aqui = peticion.headers.get('x-forwarded-host') ?? peticion.headers.get('host') ?? new URL(peticion.url).host;
  if (!origen || !URL.canParse(origen) || new URL(origen).host !== aqui) throw new ErrorApi('no_permitido');
}

/** Dice si la petición es de ella o del agente. Si llegan clave y sesión, cuenta la clave. */
export function quienEs(peticion: Request, c: Pick<Configuracion, 'panel' | 'agente'>): Quien {
  const autorizacion = peticion.headers.get('authorization');
  if (autorizacion !== null) {
    const clave = /^Bearer\s+(\S+)$/i.exec(autorizacion)?.[1] ?? '';
    const dado = createHash('sha256').update(clave).digest();
    const esperado = Buffer.from(c.agente, 'hex');
    if (!clave || esperado.length !== dado.length || !timingSafeEqual(dado, esperado)) throw new ErrorApi('no_autorizado');
    return { quien: 'agente' };
  }
  const emitida = leeSesion(cookieDe(peticion, COOKIE), c.panel);
  if (emitida === null) throw new ErrorApi('no_autorizado');
  if (CAMBIAN.has(peticion.method)) compruebaOrigen(peticion);
  return { quien: 'panel', emitida };
}
