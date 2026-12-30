import { expect, test, type Page } from '@playwright/test';
import { pequenos, seSale, vigila } from './ayuda.ts';

const TAMANOS = [[320, 568], [390, 844], [768, 1024], [1280, 800], [1920, 1080], [844, 390]] as const;
const PAGINAS = ['/', '/tatuajes', '/tatuajes/ejemplo001', '/tatuajes/ejemplo010', '/tatuajes/no-existe'];

const listo = (page: Page) => page.waitForFunction(() => document.querySelectorAll('.mini').length > 0);
const titulo = (page: Page) => page.locator('#dice h1');
/** Si la página se ha recargado, la marca desaparece. */
const marca = (page: Page) => page.evaluate(() => { (window as unknown as { marca: number }).marca = 1; });
const sigue = (page: Page) => page.evaluate(() => (window as unknown as { marca?: number }).marca === 1);

for (const [ancho, alto] of TAMANOS) {
  test(`cabe en ${ancho} × ${alto}`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    for (const ruta of PAGINAS) {
      await page.goto(ruta, { waitUntil: 'networkidle' });
      expect.soft(await seSale(page), `${ruta} se sale por un lado`).toBeLessThanOrEqual(0);
      expect.soft(await pequenos(page), `botones pequeños en ${ruta}`).toEqual([]);
      const texto = await page.evaluate(() => document.body.innerText);
      expect.soft(texto).not.toMatch(/€|whats|\+34|\b\d{9}\b|[\w.]+@[\w-]+\.\w+/i);
      if (!ruta.startsWith('/tatuajes/ejemplo')) continue;
      // La foto se ve entera y con su forma.
      const f = await page.locator(`#escena [data-id=${ruta.split('/').pop()}] img`).evaluate((m: HTMLImageElement) => { const r = m.getBoundingClientRect(); return { dentro: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, forma: Math.abs(r.width / r.height - m.naturalWidth / m.naturalHeight) }; });
      expect.soft(f.dentro, `la foto de ${ruta} no cabe`).toBe(true);
      expect.soft(f.forma, `la foto de ${ruta} está recortada`).toBeLessThan(0.02);
    }
  });
}

test('recorre la web con el dedo y vuelve al mismo punto', async ({ page }) => {
  const fallos = vigila(page), paginas: string[] = [];
  await page.goto('/', { waitUntil: 'networkidle' });
  page.on('request', (r) => { if (r.isNavigationRequest() || r.url().includes('_rsc')) paginas.push(r.url()); });
  await marca(page);
  await page.waitForTimeout(700);

  // De la portada a un tatuaje de una zona.
  await page.locator('#columnas a').nth(2).scrollIntoViewIfNeeded();
  await page.evaluate(() => addEventListener('click', () => { (window as unknown as { altura: number }).altura = scrollY; }, { capture: true, once: true }));
  const zona = await page.locator('#columnas a').nth(2).getAttribute('href');
  await page.locator('#columnas a').nth(2).tap();
  await expect(page).toHaveURL(new RegExp(`${zona!.replace('?', '\\?')}$`));
  await expect(page.locator('#sala')).toBeVisible();
  const primero = await titulo(page).textContent();
  const cuenta = page.locator('.titulo .cuenta');
  await expect(cuenta).toHaveText(/^\d+ de \d+$/);

  // Desliza al siguiente.
  const antes = await cuenta.textContent();
  await page.locator('#escena').evaluate((e) => e.scrollBy({ left: e.clientWidth, behavior: 'smooth' }));
  await expect(cuenta).not.toHaveText(antes!);
  await expect(page).not.toHaveURL(new RegExp(`${zona!.replace('?', '\\?')}$`));

  // La foto, a pantalla completa y de vuelta.
  await page.locator('#escena .pieza[tabindex="0"]').tap();
  await expect(page.locator('#lupa')).toHaveAttribute('open', '');
  await page.locator('#lupa button').tap();
  await expect(page.locator('#lupa')).not.toHaveAttribute('open', '');

  // Todos juntos, otro tatuaje, y atrás hasta la portada.
  await page.locator('#cambia').tap();
  await expect(page.locator('#busca')).toBeVisible();
  await page.waitForTimeout(500);
  await page.locator('.mini').nth(1).tap();
  await expect(titulo(page)).toBeVisible();
  await page.goBack();
  await expect(page.locator('#busca')).toBeVisible();
  await page.goBack();
  await expect(titulo(page)).toBeVisible();
  expect(await titulo(page).textContent()).not.toBe('');
  await page.goBack();
  await expect(page.locator('.portada')).toBeAttached();
  await expect(page.locator('#sala')).toBeHidden();
  expect(await page.evaluate(() => Math.abs(scrollY - (window as unknown as { altura: number }).altura))).toBeLessThan(2);

  expect(primero).toBeTruthy();
  expect(await sigue(page), 'la página se ha recargado').toBe(true);
  expect(paginas, 'se ha pedido otra página').toEqual([]);
  expect(fallos).toEqual([]);
});

test('busca por palabra y por zona', async ({ page }) => {
  const fallos = vigila(page);
  await page.goto('/tatuajes');
  await listo(page);
  await page.fill('#q', 'olivó');
  await expect(page).toHaveURL(/\?q=oliv/);
  await expect(page.locator('.mini')).toHaveCount(2);
  await page.fill('#q', 'nada de esto');
  await expect(page.locator('#nada')).toContainText('No hay ninguno con «nada de esto»');
  await page.fill('#q', '');
  await expect(page.locator('#nada')).toBeEmpty();
  await page.selectOption('#zona', 'espalda');
  await expect(page).toHaveURL(/\?z=espalda$/);
  await expect(page.locator('.mini')).toHaveCount(await page.locator('#zona option[value=espalda]').evaluate((o) => Number(/\((\d+)\)/.exec(o.textContent)![1])));
  // Un enlace compartido abre lo mismo.
  await page.reload();
  await listo(page);
  await expect(page.locator('#zona')).toHaveValue('espalda');
  expect(fallos).toEqual([]);
});

test('en el ordenador, con teclado y ratón', async ({ browser }) => {
  // Sin esto hereda el modo móvil, que en WebKit no tiene rueda.
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false }), fallos = vigila(page);
  await page.goto('/tatuajes/ejemplo001', { waitUntil: 'networkidle' });
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/ejemplo002$/);
  await page.mouse.move(400, 300);
  await page.waitForTimeout(500);
  await page.mouse.wheel(0, 120);
  await expect(page).toHaveURL(/ejemplo003$/);
  await page.keyboard.press('End');
  await expect(page).toHaveURL(/ejemplo060$/);
  await expect(page.locator('[data-paso="1"]')).toBeDisabled();
  await page.locator('[data-paso="-1"]').click();
  await expect(page).toHaveURL(/ejemplo059$/);
  await page.locator('#zonas a').nth(1).click();
  await expect(page).toHaveURL(/\?z=hombro$/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/ejemplo059$/);
  expect(fallos).toEqual([]);
  await page.close();
});

test('las direcciones, los títulos y lo que leen los buscadores', async ({ page, request }) => {
  await page.goto('/tatuajes/ejemplo001');
  await expect(page).toHaveTitle('Luna con flores · Cariatide Tattoo');
  const imagen = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect((await request.get(imagen!)).headers()['content-type']).toBe('image/jpeg');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/tatuajes\/ejemplo001$/);
  expect(await page.locator('meta[name=robots]').count()).toBe(0);
  const mapa = await (await request.get('/sitemap.xml')).text();
  expect(mapa.match(/<loc>/g)).toHaveLength(62);
  const error = await request.get('/tatuajes/no-existe');
  expect(error.status()).toBe(404);
  expect(await error.text()).toContain('Esta página no existe');
  const panel = await request.get('/panel/entrar');
  expect(panel.headers()['x-robots-tag']).toContain('noindex');
  expect((await request.get('/')).headers()).toMatchObject({ 'x-content-type-options': 'nosniff', 'content-security-policy': "frame-ancestors 'none'" });
});

test('sin JavaScript se puede ver todo', async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false }), page = await c.newPage();
  await page.goto('/');
  await expect(page.locator('#primera')).toBeVisible();
  // Con force: sin JavaScript, Playwright no puede medir en WebKit si el enlace se ha quedado quieto, y espera para siempre.
  await page.waitForTimeout(1500);
  await page.locator('#primera').click({ force: true });
  await expect(page).toHaveURL(/\/tatuajes\/ejemplo001$/);
  await expect(page.locator('#escena img')).toBeVisible();
  await page.goto('/tatuajes');
  await expect(page.locator('#sala noscript a, #sala ul a').first()).toBeAttached();
  await c.close();
});

test('sin animaciones para quien las quita, y sin transiciones donde no existen', async ({ browser }) => {
  for (const quita of ['calma', 'viejo']) {
    const page = await browser.newPage(quita === 'calma' ? { reducedMotion: 'reduce' } : {}), fallos = vigila(page);
    if (quita === 'viejo') await page.addInitScript(() => { delete (Document.prototype as { startViewTransition?: unknown }).startViewTransition; });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);
    await page.locator('#primera').click();
    await expect(titulo(page)).toHaveText('Luna con flores');
    await page.locator('#cambia').click();
    await expect(page.locator('.mini').first()).toBeVisible();
    expect(fallos).toEqual([]);
    await page.close();
  }
});
