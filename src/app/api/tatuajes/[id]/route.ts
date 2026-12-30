import { atiende, json } from '@/acceso/ruta.ts';
import { almacen } from '@/almacen/index.ts';
import { avisaCambio, direccionDe } from '@/tatuajes/lectura.ts';
import { borrar, corregir } from '@/tatuajes/servicio.ts';

type Contexto = { params: Promise<{ id: string }> };

export const PATCH = (peticion: Request, { params }: Contexto) =>
  atiende(peticion, ['panel'], async () => {
    const ficha = await corregir(almacen(), (await params).id, await json(peticion));
    avisaCambio();
    return Response.json({ tatuaje: ficha, url: direccionDe(ficha) });
  });

export const DELETE = (peticion: Request, { params }: Contexto) =>
  atiende(peticion, ['panel'], async () => {
    // La web deja de enseñarlo en cuanto se marca, aunque luego falle el borrado de alguna foto.
    await borrar(almacen(), (await params).id, avisaCambio);
    avisaCambio();
    return new Response(null, { status: 204 });
  });
