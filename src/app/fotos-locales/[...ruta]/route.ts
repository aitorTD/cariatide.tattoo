import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { configuracion } from '@/configuracion.ts';

/** Enseña las fotos guardadas en el ordenador. En Vercel no existe. */
export async function GET(_: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  const c = configuracion();
  const ruta = (await params).ruta;
  if (c.almacen !== 'disco' || ruta.some((p) => !/^[\w-]+(\.\w+)?$/.test(p))) return new Response(null, { status: 404 });
  try {
    const datos = await readFile(resolve(/* turbopackIgnore: true */ c.datos, 'publico', ...ruta));
    return new Response(new Uint8Array(datos), { headers: { 'Content-Type': ruta.at(-1)!.endsWith('.jpg') ? 'image/jpeg' : 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response(null, { status: 404 });
  }
}
