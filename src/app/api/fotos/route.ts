import { atiende } from '@/acceso/ruta.ts';
import { almacen } from '@/almacen/index.ts';
import { ErrorApi } from '@/errores.ts';
import { LIMITES } from '@/tatuajes/limites.ts';
import { subirFoto } from '@/tatuajes/servicio.ts';

export const maxDuration = 60;

export const POST = (peticion: Request) =>
  atiende(peticion, ['panel', 'agente'], async (quien) => {
    if (Number(peticion.headers.get('content-length') ?? 0) > LIMITES.bytes) throw new ErrorApi('foto_demasiado_grande');
    const foto = await subirFoto(almacen(), Buffer.from(await peticion.arrayBuffer()), quien);
    return Response.json(foto, { status: 201 });
  });
