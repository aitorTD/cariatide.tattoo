import { ERRORES, type CodigoError } from '../errores.ts';

/** Un fallo con la frase que ve ella. `sin_red` y `demasiados_intentos` no vienen de la API. */
export class Fallo extends Error {
  readonly codigo: CodigoError | 'sin_red' | 'demasiados_intentos';
  constructor(codigo: Fallo['codigo'], mensaje: string) {
    super(mensaje);
    this.codigo = codigo;
  }
}

/** Se llama si la sesión ha caducado. Devuelve si ha vuelto a entrar. */
type Entra = () => Promise<boolean>;

/** Pide algo a la API. Si hay que volver a entrar, lo pregunta y repite la petición. */
export async function pide<T>(metodo: string, ruta: string, cuerpo?: Blob | object, entra?: Entra): Promise<T> {
  const esFoto = cuerpo instanceof Blob;
  let r: Response;
  try {
    r = await fetch(ruta, {
      method: metodo,
      body: esFoto ? cuerpo : cuerpo && JSON.stringify(cuerpo),
      headers: cuerpo ? { 'Content-Type': esFoto ? cuerpo.type : 'application/json' } : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new Fallo('sin_red', 'No hay conexión. Prueba otra vez en un momento.');
  }
  if (r.ok) return (r.status === 204 ? undefined : await r.json()) as T;
  // Vercel responde por su cuenta, sin nuestra frase, si el envío es enorme o se repite demasiado.
  const suyo = ((await r.json().catch(() => null)) as { error?: { codigo: CodigoError; mensaje: string } } | null)?.error;
  if (suyo?.codigo === 'no_autorizado' && entra && (await entra())) return pide(metodo, ruta, cuerpo);
  if (suyo?.codigo) throw new Fallo(suyo.codigo, suyo.mensaje);
  if (r.status === 429) throw new Fallo('demasiados_intentos', 'Demasiados intentos. Espera un minuto.');
  const codigo = r.status === 413 ? 'foto_demasiado_grande' : 'error_interno';
  throw new Fallo(codigo, ERRORES[codigo][1]);
}

export const frase = (e: unknown) => (e instanceof Fallo ? e.message : ERRORES.error_interno[1]);
