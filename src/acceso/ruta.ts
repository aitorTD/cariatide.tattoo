import { configuracion } from '../configuracion.ts';
import { ErrorApi, respuestaDeError } from '../errores.ts';
import { quienEs, type Quien } from './quien.ts';
import { cabeceraCookie, creaSesion, tocaRenovar } from './sesion.ts';

/** Envuelve una operación de la API: comprueba quién la pide, convierte los fallos y renueva la sesión. */
export async function atiende(peticion: Request, pueden: readonly Quien['quien'][], hace: (quien: Quien['quien']) => Promise<Response>): Promise<Response> {
  try {
    const c = configuracion();
    const q = quienEs(peticion, c);
    if (!pueden.includes(q.quien)) throw new ErrorApi('no_permitido');
    const respuesta = await hace(q.quien);
    respuesta.headers.set('Cache-Control', 'no-store');
    if (q.quien === 'panel' && tocaRenovar(q.emitida)) respuesta.headers.append('Set-Cookie', cabeceraCookie(creaSesion(c.panel), c.enVercel));
    return respuesta;
  } catch (e) {
    return respuestaDeError(e);
  }
}

export async function json(peticion: Request): Promise<unknown> {
  try {
    return await peticion.json();
  } catch {
    throw new ErrorApi('datos_no_validos');
  }
}
