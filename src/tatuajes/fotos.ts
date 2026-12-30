import { randomBytes } from 'node:crypto';
import sharp, { type OutputInfo } from 'sharp';
import type { Archivos } from '../almacen/tipos.ts';
import { ErrorApi } from '../errores.ts';
import { fotoDeNombre, type Foto } from './esquema.ts';
import { LIMITES } from './limites.ts';

/** Una foto falsa puede ocupar poco y desplegarse en miles de millones de puntos. */
const PUNTOS = 80_000_000;
const ADMITIDAS = new Set(['jpeg', 'png', 'webp', 'avif', 'heif']);

/** Comprueba que es una imagen, la gira, le quita los metadatos y prepara los seis archivos. */
export async function preparaFoto(entrada: Buffer): Promise<{ foto: Foto; archivos: Archivos }> {
  if (entrada.length > LIMITES.bytes) throw new ErrorApi('foto_demasiado_grande');
  let base: { data: Buffer; info: OutputInfo };
  try {
    const meta = await sharp(entrada, { limitInputPixels: PUNTOS }).metadata();
    // sharp llama «heif» también al AVIF, que sí se puede abrir. El HEIC de los iPhone, no.
    if (!meta.format || !ADMITIDAS.has(meta.format) || (meta.format === 'heif' && meta.compression !== 'av1')) throw new Error('formato');
    base = await sharp(entrada, { limitInputPixels: PUNTOS })
      .rotate()
      .flatten({ background: '#ffffff' })
      .resize({ width: LIMITES.lado, height: LIMITES.lado, fit: 'inside', withoutEnlargement: true })
      .toColourspace('srgb')
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new ErrorApi('formato_no_admitido');
  }
  const { width: ancho, height: alto, channels } = base.info;
  // Se parte siempre de los puntos ya limpios: ningún metadato puede llegar a las copias.
  const limpia = () => sharp(base.data, { raw: { width: ancho, height: alto, channels } });
  const copia = (width: number, quality: number) => limpia().resize({ width, withoutEnlargement: true }).webp({ quality, effort: 5 }).toBuffer();
  const [original, c200, c480, c960, c1600, compartir, medio] = await Promise.all([
    limpia().jpeg({ quality: 85, mozjpeg: true }).toBuffer(),
    copia(200, 70),
    copia(480, 80),
    copia(960, 80),
    copia(1600, 80),
    limpia().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer(),
    limpia().resize(1, 1, { fit: 'cover' }).toColourspace('srgb').removeAlpha().raw().toBuffer(),
  ]);
  const tono = [0, 1, 2].map((i) => (medio[i] ?? medio[0] ?? 0).toString(16).padStart(2, '0')).join('');
  const nombre = `${randomBytes(16).toString('hex')}-${ancho}x${alto}-${tono}`;
  return {
    foto: fotoDeNombre(nombre)!,
    archivos: { original, '200.webp': c200, '480.webp': c480, '960.webp': c960, '1600.webp': c1600, 'compartir.jpg': compartir },
  };
}
