import { z } from 'zod';

const opcional = z.string().trim().transform((v) => v || undefined).optional();
const esquema = z.object({
  SITIO_URL: opcional,
  WEB_ABIERTA: opcional,
  ALMACEN: z.enum(['blob', 'disco'], { error: 'tiene que ser "blob" o "disco"' }),
  PUBLICO_READ_WRITE_TOKEN: opcional,
  PRIVADO_READ_WRITE_TOKEN: opcional,
  PUBLICO_URL: opcional,
  PANEL_USUARIO: opcional,
  PANEL_CONTRASENA_HASH: opcional,
  SESION_SECRETO: opcional,
  AGENTE_CLAVE_HASH: opcional,
  VERCEL: opcional,
  VERCEL_PROJECT_PRODUCTION_URL: opcional,
  VERCEL_DEPLOYMENT_ID: opcional,
  DATOS: opcional,
});

export type Configuracion = ReturnType<typeof lee>;

/** La dirección del espacio público va dentro de su clave: vercel_blob_rw_<espacio>_<secreto>. */
const direccionPublica = (clave: string | undefined) => {
  const espacio = clave?.split('_')[3];
  return espacio ? `https://${espacio.toLowerCase()}.public.blob.vercel-storage.com` : undefined;
};

export function lee(entorno: Record<string, string | undefined>) {
  const r = esquema.safeParse(entorno);
  if (!r.success) throw new Error(`Faltan datos de configuración. ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('. ')}. La lista está en .env.example.`);
  const v = r.data;
  const enVercel = Boolean(v.VERCEL);
  const exige = (nombre: keyof typeof v) => {
    if (!v[nombre]) throw new Error(`Falta ${nombre}. La lista de variables está en .env.example.`);
  };
  if (enVercel && v.ALMACEN === 'disco') throw new Error('En Vercel, ALMACEN tiene que valer "blob": lo que se guarda en su disco se pierde.');
  if (v.ALMACEN === 'blob') {
    exige('PUBLICO_READ_WRITE_TOKEN');
    exige('PRIVADO_READ_WRITE_TOKEN');
  }
  if (enVercel) {
    exige('PANEL_USUARIO');
    exige('PANEL_CONTRASENA_HASH');
    exige('SESION_SECRETO');
  }
  if (v.SESION_SECRETO && v.SESION_SECRETO.length < 43) throw new Error('SESION_SECRETO es demasiado corto: hacen falta 32 bytes al azar.');
  return {
    sitio: (v.SITIO_URL ?? (v.VERCEL_PROJECT_PRODUCTION_URL ? `https://${v.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/+$/, ''),
    abierta: v.WEB_ABIERTA === 'si',
    almacen: v.ALMACEN,
    enVercel,
    claves: { publico: v.PUBLICO_READ_WRITE_TOKEN ?? '', privado: v.PRIVADO_READ_WRITE_TOKEN ?? '' },
    /** De dónde se descargan las fotos. */
    fotos: v.ALMACEN === 'disco' ? '/fotos-locales' : (v.PUBLICO_URL ?? direccionPublica(v.PUBLICO_READ_WRITE_TOKEN) ?? '').replace(/\/+$/, ''),
    datos: v.DATOS ?? '.datos',
    panel: { usuario: v.PANEL_USUARIO ?? '', hash: v.PANEL_CONTRASENA_HASH ?? '', secreto: v.SESION_SECRETO ?? '' },
    agente: v.AGENTE_CLAVE_HASH ?? '',
    despliegue: v.VERCEL_DEPLOYMENT_ID ?? '',
  };
}

let guardada: Configuracion | undefined;
export const configuracion = () => (guardada ??= lee(process.env));
