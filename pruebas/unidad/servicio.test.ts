import { randomUUID } from 'node:crypto';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { almacenDisco } from '../../src/almacen/disco.ts';
import type { Almacen } from '../../src/almacen/tipos.ts';
import { ErrorApi } from '../../src/errores.ts';
import { borrar, corregir, crear, fotosDelMes, subirFoto } from '../../src/tatuajes/servicio.ts';
import { pequena } from '../datos/muestras.ts';

let carpeta: string, almacen: Almacen, foto: Buffer;
const codigo = (p: Promise<unknown>) => p.then(() => 'bien', (e: unknown) => (e instanceof ErrorApi ? e.codigo : e));
const sube = async () => (await subirFoto(almacen, foto, 'panel')).nombre;
const nuevo = async (cambios: object = {}) => ({ id: randomUUID() as string, descripcion: 'Una luna.', zona: 'brazo', fotos: [await sube()], ...cambios });
const archivos = async () => (await readdir(carpeta, { recursive: true })).filter((a) => /\.(webp|jpg)$/.test(a)).length;

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'cariatide-'));
  almacen = almacenDisco(carpeta);
  foto = await pequena();
});
afterEach(() => rm(carpeta, { recursive: true }));

describe('crear', () => {
  it('guarda la ficha con sus fotos', async () => {
    const datos = await nuevo(), { ficha, nuevo: es } = await crear(almacen, datos, 'panel');
    expect(es).toBe(true);
    expect(ficha).toMatchObject({ id: datos.id, descripcion: 'Una luna.', zona: 'brazo', origen: 'panel', borrando: false });
    expect(ficha.codigo).toMatch(/^[a-z0-9]{10}$/);
    expect(ficha.fotos[0]).toMatchObject({ ancho: 300, alto: 400 });
    expect(await almacen.leerFichas()).toEqual([ficha]);
  });

  it('si ella repite el envío, guarda lo último y borra las fotos que sobran', async () => {
    const datos = await nuevo(), { ficha } = await crear(almacen, datos, 'panel'), otra = await sube();
    const { ficha: despues, nuevo: es } = await crear(almacen, { ...datos, descripcion: 'Un sol.', fotos: [otra] }, 'panel');
    expect(es).toBe(false);
    expect(despues).toMatchObject({ codigo: ficha.codigo, descripcion: 'Un sol.' });
    expect(despues.fotos.map((f) => f.nombre)).toEqual([otra]);
    expect(await almacen.leerFichas()).toHaveLength(1);
    expect(await almacen.existeFoto(datos.fotos[0]!)).toBe(false);
  });

  it('si lo repite el agente, no cambia nada', async () => {
    const datos = await nuevo(), { ficha } = await crear(almacen, datos, 'agente');
    const r = await crear(almacen, { ...datos, descripcion: 'Otra cosa.', fotos: [await sube()] }, 'agente');
    expect(r).toEqual({ ficha, nuevo: false });
  });

  it('el mismo envío dos veces a la vez crea uno', async () => {
    const datos = await nuevo();
    await Promise.all([crear(almacen, datos, 'agente'), crear(almacen, datos, 'agente')]);
    expect(await almacen.leerFichas()).toHaveLength(1);
  });

  it('dos distintos a la vez se guardan los dos', async () => {
    const [a, b] = [await nuevo(), await nuevo()];
    await Promise.all([crear(almacen, a, 'panel'), crear(almacen, b, 'agente')]);
    expect((await almacen.leerFichas()).map((f) => f.id).sort()).toEqual([a.id, b.id].sort());
  });

  it('rechaza una foto que no existe, mal escrita o de otro tatuaje', async () => {
    const datos = await nuevo();
    await crear(almacen, datos, 'panel');
    expect(await codigo(crear(almacen, { ...datos, id: randomUUID() }, 'panel'))).toBe('foto_perdida');
    expect(await codigo(crear(almacen, await nuevo({ fotos: [`${'a'.repeat(32)}-300x400-d4a198`] }), 'panel'))).toBe('foto_perdida');
    expect(await codigo(crear(almacen, await nuevo({ fotos: ['../../tatuajes'] }), 'panel'))).toBe('foto_perdida');
  });

  it('rechaza datos que no valen, cada uno con su error', async () => {
    const con = async (c: object) => codigo(crear(almacen, await nuevo(c), 'panel'));
    expect(await con({ descripcion: '  ' })).toBe('falta_descripcion');
    expect(await con({ descripcion: 'a'.repeat(2001) })).toBe('descripcion_larga');
    expect(await con({ fotos: [] })).toBe('numero_de_fotos');
    expect(await con({ fotos: Array.from({ length: 11 }, (_, i) => `f${i}`) })).toBe('numero_de_fotos');
    expect(await con({ zona: 'oreja' })).toBe('datos_no_validos');
    expect(await con({ id: '1' })).toBe('datos_no_validos');
    expect(await codigo(crear(almacen, null, 'panel'))).toBe('datos_no_validos');
  });
});

describe('límites', () => {
  const llena = (n: number, cambios: object) =>
    almacen.cambiarFichas(async () => Array.from({ length: n }, (_, i) => ({ id: randomUUID(), codigo: `c${i}`, descripcion: 'x', zona: '', fotos: [{ nombre: `n${i}`, ancho: 3, alto: 4, tono: '000000' }], origen: 'panel', fecha: '2026-05-10T00:00:00.000Z', subido: '2026-05-10T00:00:00.000Z', borrando: false, ...cambios }) as never));
  const mayo = new Date('2026-05-10T12:00:00Z'), junio = new Date('2026-06-01T00:00:00Z');

  it('220 fotos al mes, contando desde el día 1', async () => {
    const datos = await nuevo();
    await llena(220, {});
    expect(fotosDelMes(await almacen.leerFichas(), mayo)).toBe(220);
    expect(await codigo(subirFoto(almacen, foto, 'panel', mayo))).toBe('limite_mensual');
    expect(await codigo(crear(almacen, datos, 'panel', { ahora: mayo }))).toBe('limite_mensual');
    expect(await codigo(crear(almacen, datos, 'panel', { ahora: junio }))).toBe('bien');
  });

  it('10 tatuajes del agente en 24 horas, sin frenarla a ella', async () => {
    const datos = await nuevo();
    await llena(10, { origen: 'agente' });
    expect(await codigo(subirFoto(almacen, foto, 'agente', mayo))).toBe('limite_diario');
    expect(await codigo(crear(almacen, datos, 'agente', { ahora: mayo }))).toBe('limite_diario');
    expect(await codigo(crear(almacen, datos, 'panel', { ahora: mayo }))).toBe('bien');
    expect(await codigo(subirFoto(almacen, foto, 'agente', new Date('2026-05-11T00:00:01Z')))).toBe('bien');
  });
});

describe('corregir', () => {
  it('cambia el texto, la zona o las dos cosas', async () => {
    const { ficha } = await crear(almacen, await nuevo(), 'panel');
    expect(await corregir(almacen, ficha.id, { descripcion: ' Media luna. ' })).toEqual({ ...ficha, descripcion: 'Media luna.' });
    expect(await corregir(almacen, ficha.id, { zona: '' })).toEqual({ ...ficha, descripcion: 'Media luna.', zona: '' });
    expect(await codigo(corregir(almacen, ficha.id, {}))).toBe('datos_no_validos');
    expect(await codigo(corregir(almacen, ficha.id, { descripcion: '' }))).toBe('falta_descripcion');
    expect(await codigo(corregir(almacen, randomUUID(), { zona: 'pie' }))).toBe('no_encontrado');
  });
});

describe('borrar', () => {
  it('no deja ningún archivo', async () => {
    const { ficha } = await crear(almacen, await nuevo({ fotos: [await sube(), await sube()] }), 'panel');
    for (const f of await almacen.listarFotos()) if (!ficha.fotos.some((x) => x.nombre === f.nombre)) await almacen.borrarFoto(f.nombre);
    expect(await archivos()).toBe(12);
    await borrar(almacen, ficha.id);
    expect(await archivos()).toBe(0);
    expect(await almacen.leerFichas()).toEqual([]);
    expect(await codigo(borrar(almacen, ficha.id))).toBe('no_encontrado');
  });

  it('si falla una foto, deja de verse, y al repetir termina', async () => {
    const { ficha } = await crear(almacen, await nuevo(), 'panel'), alQuitar = vi.fn(), registro = vi.spyOn(console, 'error').mockImplementation(() => {});
    const roto: Almacen = { ...almacen, borrarFoto: () => Promise.reject(new Error('sin red')) };
    expect(await codigo(borrar(roto, ficha.id, alQuitar))).toBe('borrado_incompleto');
    expect(alQuitar).toHaveBeenCalledOnce();
    expect((await almacen.leerFichas())[0]).toMatchObject({ id: ficha.id, borrando: true });
    expect(await codigo(corregir(almacen, ficha.id, { zona: 'pie' }))).toBe('no_encontrado');
    await borrar(almacen, ficha.id);
    expect(await almacen.leerFichas()).toEqual([]);
    registro.mockRestore();
  });
});
