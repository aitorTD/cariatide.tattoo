import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { COPIAS } from '../../src/almacen/tipos.ts';
import { ErrorApi } from '../../src/errores.ts';
import { preparaFoto } from '../../src/tatuajes/fotos.ts';
import { conUbicacion, girada, heic, pequena, transparente } from '../datos/muestras.ts';

const codigo = (p: Promise<unknown>) => p.then(() => 'bien', (e: unknown) => (e instanceof ErrorApi ? e.codigo : e));

describe('preparar una foto', () => {
  it('quita la ubicación y cualquier otro dato de la cámara de los seis archivos', async () => {
    const entrada = await conUbicacion();
    expect((await sharp(entrada).metadata()).exif?.toString('latin1')).toContain('CamaraDePrueba');
    const { archivos } = await preparaFoto(entrada);
    for (const nombre of ['original', ...COPIAS] as const) {
      const m = await sharp(archivos[nombre]).metadata();
      expect([nombre, m.exif, m.xmp, m.iptc, m.orientation]).toEqual([nombre, undefined, undefined, undefined, undefined]);
      expect(archivos[nombre].includes('CamaraDePrueba')).toBe(false);
    }
  });

  it('guarda cada copia con su medida y no pasa de 3000 px', async () => {
    const { foto, archivos } = await preparaFoto(await conUbicacion());
    expect([foto.ancho, foto.alto]).toEqual([3000, 2250]);
    const anchos = await Promise.all(COPIAS.map(async (c) => (await sharp(archivos[c]).metadata()).width));
    expect(anchos).toEqual([200, 480, 960, 1600, 1200]);
    expect((await sharp(archivos.original).metadata()).format).toBe('jpeg');
  });

  it('pone derecha la foto de un móvil', async () => {
    const { foto, archivos } = await preparaFoto(await girada());
    expect([foto.ancho, foto.alto]).toEqual([600, 800]);
    // La mitad oscura estaba a la izquierda: al girarla queda arriba.
    const punto = async (top: number) => (await sharp(archivos.original).extract({ left: 300, top, width: 1, height: 1 }).raw().toBuffer())[0]!;
    expect(await punto(60)).toBeLessThan(60);
    expect(await punto(740)).toBeGreaterThan(180);
  });

  it('no amplía las pequeñas', async () => {
    const { archivos } = await preparaFoto(await pequena());
    const anchos = await Promise.all(COPIAS.map(async (c) => (await sharp(archivos[c]).metadata()).width));
    expect(anchos).toEqual([200, 300, 300, 300, 300]);
  });

  it('pone fondo blanco a las transparentes', async () => {
    const { foto } = await preparaFoto(await transparente());
    expect(foto.tono).toBe('ffffff');
  });

  it('el nombre lleva las medidas y el color, y nunca se repite', async () => {
    const entrada = await pequena(), [a, b] = await Promise.all([preparaFoto(entrada), preparaFoto(entrada)]);
    expect(a.foto.nombre).toMatch(/^[0-9a-f]{32}-300x400-[0-9a-f]{6}$/);
    expect(a.foto.nombre).not.toBe(b.foto.nombre);
  });

  it('rechaza el HEIC, lo que no es una imagen y lo que pesa demasiado', async () => {
    expect(await codigo(preparaFoto(heic()))).toBe('formato_no_admitido');
    expect(await codigo(preparaFoto(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')))).toBe('formato_no_admitido');
    expect(await codigo(preparaFoto(Buffer.from('hola')))).toBe('formato_no_admitido');
    expect(await codigo(preparaFoto(Buffer.alloc(4 * 1024 * 1024 + 1)))).toBe('foto_demasiado_grande');
  });
});
