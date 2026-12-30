import { randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { copiar, restaurar, sueltas } from '../../scripts/copia.ts';
import { leePublicaciones } from '../../scripts/instagram.ts';
import { almacenDisco } from '../../src/almacen/disco.ts';
import { esquemaId } from '../../src/tatuajes/esquema.ts';
import { borrar, crear, subirFoto } from '../../src/tatuajes/servicio.ts';
import { girada, pequena } from '../datos/muestras.ts';

let raiz: string;
beforeEach(async () => { raiz = await mkdtemp(join(tmpdir(), 'cariatide-')); });
afterEach(() => rm(raiz, { recursive: true }));

describe('copia de seguridad', () => {
  it('copia, vacía, restaura y queda la misma web, sin lo borrado', async () => {
    const a = almacenDisco(join(raiz, 'a')), b = almacenDisco(join(raiz, 'b')), copias = join(raiz, 'copias');
    const nuevo = async (descripcion: string) => (await crear(a, { id: randomUUID(), descripcion, fotos: [(await subirFoto(a, await girada(), 'panel')).nombre] }, 'panel')).ficha;
    const [uno, dos] = [await nuevo('Uno.'), await nuevo('Dos.')];
    expect(await copiar(a, copias)).toEqual({ tatuajes: 2, nuevas: 2, quitadas: 0, perdidas: [] });
    await borrar(a, dos.id);
    expect(await copiar(a, copias)).toEqual({ tatuajes: 1, nuevas: 0, quitadas: 1, perdidas: [] });
    expect(await readdir(join(copias, 'originales'))).toEqual([`${uno.fotos[0]!.nombre}.jpg`]);

    expect(await restaurar(b, copias)).toEqual({ tatuajes: 1, fotos: 1 });
    expect(await b.leerFichas()).toEqual(await a.leerFichas());
    const archivos = async (n: string) => (await readdir(join(raiz, n), { recursive: true })).filter((x) => /\.(webp|jpg)$/.test(x)).sort();
    expect(await archivos('b')).toEqual(await archivos('a'));
    expect((await b.leerOriginal(uno.fotos[0]!.nombre))!.equals((await a.leerOriginal(uno.fotos[0]!.nombre))!)).toBe(true);
    // Repetirla no hace nada, y no pisa un almacén con otras cosas.
    await restaurar(b, copias);
    await crear(b, { id: randomUUID(), descripcion: 'Tres.', fotos: [(await subirFoto(b, await pequena(), 'panel')).nombre] }, 'panel');
    await expect(restaurar(b, copias)).rejects.toThrow('No se toca nada');
  });

  it('encuentra las fotos sueltas de más de un día', async () => {
    const a = almacenDisco(join(raiz, 'a')), { nombre } = await subirFoto(a, await pequena(), 'panel');
    expect(await sueltas(a)).toEqual([]);
    expect(await sueltas(a, Date.now() + 25 * 3600 * 1000)).toEqual([nombre]);
  });
});

describe('la copia de Instagram', () => {
  it('lee fotos, textos y fechas, y quita vídeos, etiquetas y menciones', async () => {
    const lista = join(raiz, 'your_instagram_activity/media');
    await mkdir(lista, { recursive: true });
    const mal = (s: string) => Buffer.from(s, 'utf8').toString('latin1');
    await writeFile(join(lista, 'posts_1.json'), JSON.stringify([
      { media: [{ uri: 'media/posts/b.jpg', creation_timestamp: 1700000000, title: mal('Peonía en el gemelo 🌸\n\nGracias @alguien_1 #tattoo #línea') }] },
      { media: [{ uri: 'media/posts/a.jpg', creation_timestamp: 1600000000 }, { uri: 'media/posts/v.mp4' }, { uri: 'media/posts/c.jpg' }], title: 'Dos fotos', creation_timestamp: 1600000001 },
      { media: [{ uri: 'media/posts/solo.mp4', creation_timestamp: 1650000000 }] },
    ]));
    const p = await leePublicaciones(raiz);
    expect(p.map((x) => [x.texto, x.fecha, x.fotos.length])).toEqual([['Dos fotos', '2020-09-13T12:26:41.000Z', 2], ['Peonía en el gemelo 🌸\n\nGracias', '2023-11-14T22:13:20.000Z', 1]]);
    expect(p.every((x) => esquemaId.safeParse(x.id).success)).toBe(true);
    expect((await leePublicaciones(raiz)).map((x) => x.id)).toEqual(p.map((x) => x.id));
  });
  it('explica qué hacer si la copia no vale', async () => {
    await expect(leePublicaciones(raiz)).rejects.toThrow('formato JSON');
  });
});
