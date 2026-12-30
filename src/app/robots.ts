import type { MetadataRoute } from 'next';
import { configuracion } from '@/configuracion.ts';

/** /panel no se bloquea aquí: los buscadores tienen que poder leer la orden de no recogerlo. */
export default function robots(): MetadataRoute.Robots {
  const { abierta, sitio } = configuracion();
  return { rules: { userAgent: '*', allow: '/' }, sitemap: abierta ? `${sitio}/sitemap.xml` : undefined };
}
