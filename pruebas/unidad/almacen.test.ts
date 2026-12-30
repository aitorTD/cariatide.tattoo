import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { almacenBlob } from '../../src/almacen/blob.ts';
import { almacenDisco } from '../../src/almacen/disco.ts';
import type { Almacen } from '../../src/almacen/tipos.ts';
import type { Ficha } from '../../src/tatuajes/esquema.ts';
import { preparaFoto } from '../../src/tatuajes/fotos.ts';
import { pequena } from '../datos/muestras.ts';

/*
 * Las mismas pruebas para los dos almacenes. Las de Vercel gastan cupo y solo se ejecutan a mano, con dos
 * espacios de prueba vacíos. Nunca con los de verdad: borran las fichas.
 */
const { PRUEBAS_PUBLICO_READ_WRITE_TOKEN: publico, PRUEBAS_PRIVADO_READ_WRITE_TOKEN: privado } = process.env;
const carpeta = mkdtemp(join(tmpdir(), 'cariatide-'));
afterAll(async () => rm(await carpeta, { recursive: true }));

const casos: [string, boolean, () => Promise<Almacen>][] = [
  ['disco', true, async () => almacenDisco(await carpeta)],
  ['Vercel Blob', Boolean(publico && privado), async () => almacenBlob({ publico: publico!, privado: privado! })],
];

describe.each(casos)('almacén en %s', (_, hay, abre) => {
  let a: Almacen;
  const ficha = (id: string) => ({ id, codigo: id }) as Ficha;
  beforeAll(async () => {
    if (!hay) return;
    a = await abre();
    if ((await a.leerFichas()).some((f) => f.descripcion)) throw new Error('Este almacén tiene tatuajes de verdad. No se hacen pruebas en él.');
    await a.cambiarFichas(() => []);
  });

  it.runIf(hay)('guarda, encuentra, lista y borra una foto', async () => {
    const { foto, archivos } = await preparaFoto(await pequena());
    expect(await a.existeFoto(foto.nombre)).toBe(false);
    await a.guardarFoto(foto.nombre, archivos);
    expect(await a.existeFoto(foto.nombre)).toBe(true);
    expect((await a.leerOriginal(foto.nombre))?.equals(archivos.original)).toBe(true);
    expect((await a.listarFotos()).map((f) => f.nombre)).toContain(foto.nombre);
    expect(await a.espacioUsado()).toBeGreaterThan(archivos.original.length);
    await a.borrarFoto(foto.nombre);
    await a.borrarFoto(foto.nombre);
    expect(await a.existeFoto(foto.nombre)).toBe(false);
    expect(await a.leerOriginal(foto.nombre)).toBeNull();
  }, 30_000);

  it.runIf(hay)('no pierde ningún cambio cuando llegan varios a la vez', async () => {
    await Promise.all(['a', 'b', 'c'].map((id) => a.cambiarFichas((l) => [...l, ficha(id)])));
    expect((await a.leerFichas()).map((f) => f.id).sort()).toEqual(['a', 'b', 'c']);
  }, 30_000);

  it.runIf(hay)('un cambio que falla no toca nada', async () => {
    const antes = await a.leerFichas();
    await expect(a.cambiarFichas(() => { throw new Error('no'); })).rejects.toThrow('no');
    expect(await a.leerFichas()).toEqual(antes);
  }, 30_000);
});
