import { expect, test } from '@playwright/test';
import { entra, pequenos, seSale } from './ayuda.ts';

const RUTAS = ['/', '/tatuajes', '/tatuajes/ejemplo001', '/tatuajes/no-existe'];

test('con la web cerrada, un visitante no ve ningún tatuaje', async ({ page, request }) => {
  const visto: Record<string, string> = {};
  for (const ruta of RUTAS) {
    const r = await request.get(ruta), html = await r.text();
    // Next repite en la página la dirección pedida: solo eso puede aparecer.
    const resto = html.replaceAll(ruta.split('/').pop() || '\0', 'CODIGO');
    expect(resto, ruta).not.toMatch(/fotos-locales|ejemplo0|Texto de ejemplo|Luna con flores/);
    expect(r.headers()['x-robots-tag']).toContain('noindex');
    expect(r.headers()['cache-control']).toContain('no-store');
    visto[ruta] = `${r.status()} ${await page.evaluate((h) => new DOMParser().parseFromString(h, 'text/html').querySelector('main')?.textContent, html)}`;
  }
  // Un código que existe y otro inventado se ven igual: no se puede averiguar cuáles hay.
  expect(visto['/tatuajes/ejemplo001']).toBe(visto['/tatuajes/no-existe']);
  expect((await request.get('/lista')).status()).toBe(404);
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>');
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Ver en Instagram' })).toBeVisible();
  expect(await seSale(page)).toBeLessThanOrEqual(0);
  expect(await pequenos(page)).toEqual([]);
});

test('ella sí la ve, con la sesión del panel', async ({ page }) => {
  await entra(page);
  await page.goto('/');
  await page.locator('#primera').tap();
  await expect(page.locator('#dice h1')).toHaveText('Luna con flores');
  expect((await page.request.get('/lista')).status()).toBe(200);
  expect((await page.request.get('/tatuajes/no-existe')).status()).toBe(404);
});
