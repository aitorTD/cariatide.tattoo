import { timingSafeEqual, createHash } from 'node:crypto';
import { z } from 'zod';
import { coincide } from '@/acceso/contrasena.ts';
import { compruebaOrigen } from '@/acceso/quien.ts';
import { json } from '@/acceso/ruta.ts';
import { cabeceraCookie, creaSesion } from '@/acceso/sesion.ts';
import { configuracion } from '@/configuracion.ts';
import { ErrorApi, respuestaDeError } from '@/errores.ts';

const esquema = z.object({ usuario: z.string().max(200), contrasena: z.string().max(500) });
const resumen = (s: string) => createHash('sha256').update(s.trim().toLowerCase()).digest();

export async function POST(peticion: Request) {
  try {
    compruebaOrigen(peticion);
    const { panel, enVercel } = configuracion();
    const r = esquema.safeParse(await json(peticion));
    if (!r.success) throw new ErrorApi('datos_no_validos');
    // Se comprueban siempre las dos cosas, para que el tiempo no diga cuál falla.
    const clave = await coincide(r.data.contrasena.trim(), panel.hash);
    const usuario = timingSafeEqual(resumen(r.data.usuario), resumen(panel.usuario));
    if (!clave || !usuario || !panel.usuario) throw new ErrorApi('credenciales_incorrectas');
    return new Response(null, { status: 204, headers: { 'Set-Cookie': cabeceraCookie(creaSesion(panel), enVercel), 'Cache-Control': 'no-store' } });
  } catch (e) {
    return respuestaDeError(e);
  }
}

export async function DELETE(peticion: Request) {
  try {
    compruebaOrigen(peticion);
    return new Response(null, { status: 204, headers: { 'Set-Cookie': cabeceraCookie('', configuracion().enVercel), 'Cache-Control': 'no-store' } });
  } catch (e) {
    return respuestaDeError(e);
  }
}
