import { atiende, json } from '@/acceso/ruta.ts';
import { almacen } from '@/almacen/index.ts';
import { enOrden } from '@/tatuajes/esquema.ts';
import { avisaCambio, direccionDe } from '@/tatuajes/lectura.ts';
import { crear } from '@/tatuajes/servicio.ts';

export const GET = (peticion: Request) =>
  atiende(peticion, ['panel'], async () => Response.json({ tatuajes: enOrden(await almacen().leerFichas()) }));

export const POST = (peticion: Request) =>
  atiende(peticion, ['panel', 'agente'], async (quien) => {
    const { ficha, nuevo } = await crear(almacen(), await json(peticion), quien);
    avisaCambio();
    return Response.json({ tatuaje: ficha, url: direccionDe(ficha) }, { status: nuevo ? 201 : 200 });
  });
