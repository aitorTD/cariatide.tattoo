import type { MetadataRoute } from 'next';
import { configuracion } from '@/configuracion.ts';
import { direccionDe, publicados } from '@/tatuajes/lectura.ts';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { abierta, sitio } = configuracion();
  if (!abierta) return [];
  const fichas = await publicados();
  return [{ url: `${sitio}/` }, { url: `${sitio}/tatuajes` }, ...fichas.map((f) => ({ url: direccionDe(f), lastModified: f.subido }))];
}
