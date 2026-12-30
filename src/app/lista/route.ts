import type { NextRequest } from 'next/server';
import { configuracion } from '@/configuracion.ts';
import { huella, lineas, publicados } from '@/tatuajes/lectura.ts';
import { puedeVer } from '@/web/cerrada.tsx';

/** La lista completa, para la tira, la pared y el buscador. */
export async function GET(peticion: NextRequest) {
  if (!(await puedeVer())) return new Response(null, { status: 404 });
  const fichas = await publicados();
  // Con la huella del contenido en la dirección se puede guardar para siempre. Sin ella, o cambiada, no.
  const vigente = configuracion().abierta && peticion.nextUrl.searchParams.get('v') === huella(fichas);
  return Response.json(lineas(fichas), { headers: { 'Cache-Control': vigente ? 'public, max-age=31536000, s-maxage=31536000, immutable' : 'private, no-store' } });
}
