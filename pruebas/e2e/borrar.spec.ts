import { readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { expect, test, type Page } from '@playwright/test';
import { pequena, PRUEBA } from '../datos/muestras.ts';
import { DATOS, entra, PUERTO } from './ayuda.ts';

type Ficha = { id: string; codigo: string; fotos: { nombre: string }[]; borrando: boolean };
const origen = { Origin: `http://localhost:${PUERTO}` };

async function publica(page: Page, descripcion: string) {
  const foto = (await (await page.request.post('/api/fotos', { data: await pequena(), headers: { ...origen, 'Content-Type': 'image/png' } })).json()) as { nombre: string };
  const r = await page.request.post('/api/tatuajes', { data: { id: randomUUID(), descripcion, fotos: [foto.nombre] }, headers: origen });
  expect(r.status()).toBe(201);
  return ((await r.json()) as { tatuaje: Ficha }).tatuaje;
}
/** Una palabra distinta cada vez: Android y iPhone se prueban a la vez sobre los mismos datos. */
const palabra = () => `x${randomUUID().slice(0, 8)}`;
const archivos = async (nombre: string) => (await readdir(DATOS, { recursive: true })).filter((a) => a.includes(nombre));
const abre = async (page: Page, busca: string) => {
  await page.goto('/panel/tatuajes');
  await page.fill('#q', busca);
  await expect(page.locator('.mini')).toHaveCount(1);
  await page.locator('.mini').tap();
  await expect(page.locator('#ficha')).toBeVisible();
};

test('corrige un tatuaje y el cambio se ve en la web', async ({ page }) => {
  await entra(page);
  const p = palabra(), f = await publica(page, `Zarza ${p}.`);
  expect(await (await page.request.get(`/tatuajes/${f.codigo}`)).text()).toContain(`Zarza ${p}`);
  await abre(page, p);
  await page.locator('#ficha').getByLabel('Descripción').fill(`Zarzamora ${p}. Con espinas.`);
  await page.locator('#ficha').getByLabel('Zona del cuerpo').selectOption('costado');
  // Salir sin guardar pregunta antes.
  await page.getByRole('button', { name: 'Volver a mis tatuajes' }).tap();
  await expect(page.getByRole('heading', { name: '¿Guardar los cambios?' })).toBeVisible();
  await page.locator('#pregunta').getByRole('button', { name: 'Guardar' }).tap();
  await expect(page.getByText('Guardado.')).toBeVisible();
  await expect(page.locator('#mis')).toBeVisible();
  const html = await (await page.request.get(`/tatuajes/${f.codigo}`)).text();
  expect(html).toContain(`Zarzamora ${p}`);
  expect(html).toContain('Con espinas.');
});

test('borra un tatuaje sin dejar ningún archivo', async ({ page }) => {
  await entra(page);
  const p = palabra(), f = await publica(page, `Hiedra ${p}.`), nombre = f.fotos[0]!.nombre;
  expect(await archivos(nombre)).toHaveLength(7);
  await abre(page, p);
  await page.locator('#ficha').getByRole('button', { name: 'Borrar' }).tap();
  await page.locator('#pregunta').getByRole('button', { name: 'Cancelar' }).tap();
  await expect(page.locator('#ficha')).toBeVisible();
  await page.locator('#ficha').getByRole('button', { name: 'Borrar' }).tap();
  await page.locator('#pregunta').getByRole('button', { name: 'Borrar' }).tap();
  await expect(page.getByText('Borrado.')).toBeVisible();
  await expect(page.locator('#mis')).toBeVisible();
  expect((await page.request.get(`/tatuajes/${f.codigo}`)).status()).toBe(404);
  expect(await (await page.request.get('/')).text()).not.toContain(f.codigo);
  expect(await archivos(nombre)).toEqual([]);
});

test('una web ajena no puede borrar con su sesión, ni nadie sin entrar', async ({ page, playwright }) => {
  await entra(page);
  const f = await publica(page, 'Musgo de la prueba.');
  expect((await page.request.delete(`/api/tatuajes/${f.id}`, { headers: { Origin: 'https://otra.example' } })).status()).toBe(403);
  const nadie = await playwright.request.newContext({ baseURL: `http://localhost:${PUERTO}` });
  expect((await nadie.delete(`/api/tatuajes/${f.id}`, { headers: origen })).status()).toBe(401);
  expect((await nadie.get('/api/tatuajes')).status()).toBe(401);
  expect((await nadie.post('/api/sesion', { data: { usuario: PRUEBA.usuario, contrasena: 'no' }, headers: origen })).status()).toBe(401);
  expect((await page.request.get(`/tatuajes/${f.codigo}`)).status()).toBe(200);
});
