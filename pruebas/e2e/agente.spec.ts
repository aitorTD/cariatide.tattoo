import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { heic, pequena, PRUEBA } from '../datos/muestras.ts';
import { entra } from './ayuda.ts';

type Error = { error: { codigo: string; mensaje: string } };

test('el agente publica, y no puede hacer nada más', async ({ page, request }) => {
  const headers = { Authorization: `Bearer ${PRUEBA.agente}` };
  const foto = async () => ((await (await request.post('/api/fotos', { headers: { ...headers, 'Content-Type': 'image/png' }, data: await pequena() })).json()) as { nombre: string }).nombre;
  const crea = async (data: object) => request.post('/api/tatuajes', { headers, data });

  const datos = { id: randomUUID(), descripcion: 'Cardo del agente.', zona: 'gemelo', fotos: [await foto()] };
  const r = await crea(datos);
  expect(r.status()).toBe(201);
  const { tatuaje, url } = (await r.json()) as { tatuaje: { id: string; codigo: string; origen: string }; url: string };
  expect(tatuaje.origen).toBe('agente');
  expect(await (await request.get(url)).text()).toContain('Cardo del agente');

  // Repetir no cambia nada.
  const otra = await crea({ ...datos, descripcion: 'Otra cosa.' });
  expect(otra.status()).toBe(200);
  expect(((await otra.json()) as { tatuaje: { descripcion: string } }).tatuaje.descripcion).toBe('Cardo del agente.');

  // Ni listar, ni corregir, ni borrar.
  for (const x of [await request.get('/api/tatuajes', { headers }), await request.patch(`/api/tatuajes/${tatuaje.id}`, { headers, data: { zona: 'pie' } }), await request.delete(`/api/tatuajes/${tatuaje.id}`, { headers })]) {
    expect(x.status()).toBe(403);
    expect(((await x.json()) as Error).error.codigo).toBe('no_permitido');
  }
  // Los errores dicen qué pasa.
  const mala = await request.post('/api/fotos', { headers: { ...headers, 'Content-Type': 'image/heic' }, data: heic() });
  expect([mala.status(), ((await mala.json()) as Error).error.codigo]).toEqual([415, 'formato_no_admitido']);
  expect((await request.post('/api/tatuajes', { headers: { Authorization: 'Bearer mala' }, data: datos })).status()).toBe(401);

  // Diez al día.
  for (let i = 0; i < 9; i++) expect((await crea({ id: randomUUID(), descripcion: `Agente ${i}.`, fotos: [await foto()] })).status()).toBe(201);
  const tope = await request.post('/api/fotos', { headers: { ...headers, 'Content-Type': 'image/png' }, data: await pequena() });
  expect([tope.status(), ((await tope.json()) as Error).error.codigo]).toEqual([429, 'limite_diario']);

  // Ella los ve marcados.
  await entra(page);
  await page.goto('/panel/tatuajes');
  await page.fill('#q', 'cardo');
  await expect(page.locator('.mini span')).toHaveText('Agente');
  await page.locator('.mini').tap();
  await expect(page.getByText('Subido por el agente.')).toBeVisible();
});
