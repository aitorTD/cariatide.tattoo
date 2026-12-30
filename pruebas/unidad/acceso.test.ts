import { createHash } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { coincide, hashDe } from '../../src/acceso/contrasena.ts';
import { quienEs } from '../../src/acceso/quien.ts';
import { cabeceraCookie, creaSesion, DURA, leeSesion, tocaRenovar } from '../../src/acceso/sesion.ts';
import { lee } from '../../src/configuracion.ts';
import { ErrorApi } from '../../src/errores.ts';

const DIA = 24 * 3600 * 1000, panel = { usuario: 'ella', hash: 'aa:bb', secreto: 's'.repeat(43) };
const c = { panel, agente: createHash('sha256').update('clave').digest('hex') };
const pide = (metodo: string, cabeceras: Record<string, string>) => new Request('https://web.test/api/tatuajes', { method: metodo, headers: { host: 'web.test', ...cabeceras } });
const quien = (metodo: string, cabeceras: Record<string, string>, conf = c) => {
  try { return quienEs(pide(metodo, cabeceras), conf).quien; } catch (e) { return e instanceof ErrorApi ? e.codigo : e; }
};

describe('contraseña', () => {
  let hash: string;
  beforeAll(async () => { hash = await hashDe('roble taza nube faro'); });
  it('reconoce la buena y rechaza las demás', async () => {
    expect(hash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{64}$/);
    expect(await coincide('roble taza nube faro', hash)).toBe(true);
    expect(await coincide(' Roble  tazá nube FARO ', hash)).toBe(true);
    expect(await coincide('roble taza nube fara', hash)).toBe(false);
    expect(await coincide('robletazanubefaro', hash)).toBe(false);
    expect(await coincide('', hash)).toBe(false);
    expect(await coincide('roble taza nube faro', '')).toBe(false);
  });
});

describe('sesión', () => {
  const hoy = Date.parse('2026-06-01T00:00:00Z'), sesion = creaSesion(panel, hoy);
  it('vale 180 días', () => {
    expect(leeSesion(sesion, panel, hoy)).toBe(hoy);
    expect(leeSesion(sesion, panel, hoy + DURA - 1)).toBe(hoy);
    expect(leeSesion(sesion, panel, hoy + DURA)).toBeNull();
  });
  it('no vale alterada, con otra contraseña ni con otro secreto', () => {
    const [, firma] = sesion.split('.');
    expect(leeSesion(`${(hoy + DIA).toString(36)}.${firma}`, panel, hoy)).toBeNull();
    expect(leeSesion(sesion.slice(0, -1), panel, hoy)).toBeNull();
    expect(leeSesion(sesion, { ...panel, hash: 'cc:dd' }, hoy)).toBeNull();
    expect(leeSesion(sesion, { ...panel, secreto: 'x'.repeat(43) }, hoy)).toBeNull();
    for (const v of [undefined, '', '.', 'a.b.c']) expect(leeSesion(v, panel, hoy)).toBeNull();
  });
  it('sin contraseña configurada no vale ninguna', () => {
    expect(leeSesion(sesion, { hash: '', secreto: '' }, hoy)).toBeNull();
    expect(() => creaSesion({ hash: '', secreto: '' })).toThrow();
  });
  it('se renueva después de un día', () => {
    expect(tocaRenovar(hoy, hoy + DIA - 1)).toBe(false);
    expect(tocaRenovar(hoy, hoy + DIA + 1)).toBe(true);
  });
  it('la cookie no se puede leer desde la página y en Vercel solo va cifrada', () => {
    expect(cabeceraCookie('x', true)).toBe('sesion=x; Path=/; HttpOnly; SameSite=Lax; Max-Age=15552000; Secure');
    expect(cabeceraCookie('', true)).toContain('Max-Age=0');
  });
});

describe('quién pide', () => {
  const cookie = `otra=1; sesion=${creaSesion(panel)}`, origin = 'https://web.test';
  it('ella, con su sesión', () => {
    expect(quien('GET', { cookie })).toBe('panel');
    expect(quien('POST', { cookie, origin })).toBe('panel');
  });
  it('una web ajena no puede usar su sesión', () => {
    expect(quien('POST', { cookie })).toBe('no_permitido');
    expect(quien('DELETE', { cookie, origin: 'https://mala.test' })).toBe('no_permitido');
    expect(quien('POST', { cookie, origin: 'null' })).toBe('no_permitido');
  });
  it('el agente, con su clave', () => {
    expect(quien('POST', { authorization: 'Bearer clave' })).toBe('agente');
    expect(quien('POST', { authorization: 'Bearer clave', cookie })).toBe('agente');
    expect(quien('POST', { authorization: 'Bearer otra', cookie, origin })).toBe('no_autorizado');
    expect(quien('POST', { authorization: 'Basic clave' })).toBe('no_autorizado');
    expect(quien('POST', { authorization: 'Bearer clave' }, { ...c, agente: '' })).toBe('no_autorizado');
  });
  it('nadie', () => expect(quien('GET', {})).toBe('no_autorizado'));
});

describe('configuración', () => {
  const vercel = { VERCEL: '1', ALMACEN: 'blob', PUBLICO_READ_WRITE_TOKEN: 'vercel_blob_rw_AbC123_x', PRIVADO_READ_WRITE_TOKEN: 'y', PANEL_USUARIO: 'u', PANEL_CONTRASENA_HASH: 'h', SESION_SECRETO: 's'.repeat(43), VERCEL_PROJECT_PRODUCTION_URL: 'web.vercel.app' };
  it('dice qué falta en vez de arrancar a medias', () => {
    expect(() => lee({})).toThrow('ALMACEN');
    expect(() => lee({ ...vercel, ALMACEN: 'disco' })).toThrow('blob');
    expect(() => lee({ ...vercel, PRIVADO_READ_WRITE_TOKEN: '' })).toThrow('PRIVADO_READ_WRITE_TOKEN');
    expect(() => lee({ ...vercel, PANEL_USUARIO: ' ' })).toThrow('PANEL_USUARIO');
    expect(() => lee({ ...vercel, SESION_SECRETO: 'corto' })).toThrow('SESION_SECRETO');
  });
  it('saca lo que puede de lo que ya hay', () => {
    expect(lee(vercel)).toMatchObject({ sitio: 'https://web.vercel.app', abierta: false, fotos: 'https://abc123.public.blob.vercel-storage.com' });
    expect(lee({ ...vercel, WEB_ABIERTA: 'si', SITIO_URL: 'https://otra.test/' })).toMatchObject({ sitio: 'https://otra.test', abierta: true });
    expect(lee({ ...vercel, WEB_ABIERTA: 'Sí' }).abierta).toBe(false);
  });
});
