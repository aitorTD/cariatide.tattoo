import { expect, test, type Page } from '@playwright/test';
import { conUbicacion, girada, heic, pequena, PRUEBA } from '../datos/muestras.ts';
import { entra, pequenos, seSale, vigila } from './ayuda.ts';

const archivo = (name: string, buffer: Buffer, mimeType = 'image/jpeg') => ({ name, mimeType, buffer });
const elige = async (page: Page, ...fotos: ReturnType<typeof archivo>[]) => {
  await page.setInputFiles('#elige', fotos);
  await expect(page.locator('#fotos .espera')).toHaveCount(0);
};
const publica = (page: Page) => page.getByRole('button', { name: 'Publicar', exact: true });
const visible = (page: Page, texto: string) => page.locator('main > section:not([hidden]) h1', { hasText: texto });

test('entrar: avisa si algo no coincide y deja la sesión abierta', async ({ page }) => {
  await page.goto('/panel');
  await expect(page).toHaveURL(/\/panel\/entrar$/);
  expect(await seSale(page)).toBeLessThanOrEqual(0);
  expect(await pequenos(page)).toEqual([]);
  await page.getByRole('button', { name: 'Entrar' }).tap();
  await expect(page.getByText('Escribe tu usuario y tu contraseña.')).toBeVisible();
  await page.getByLabel('Usuario').fill(PRUEBA.usuario);
  await page.getByLabel('Contraseña').fill('otra cosa');
  await page.getByRole('button', { name: 'Entrar' }).tap();
  await expect(page.getByText('El usuario o la contraseña no son correctos.')).toBeVisible();
  await page.getByLabel('Contraseña').fill(PRUEBA.contrasena);
  await page.getByRole('button', { name: 'Entrar' }).tap();
  await expect(visible(page, 'Nuevo tatuaje')).toBeVisible();
  const [sesion] = (await page.context().cookies()).filter((c) => c.name === 'sesion');
  expect(sesion).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
  expect(sesion!.expires - Date.now() / 1000).toBeGreaterThan(179 * 24 * 3600);
  // Salir cierra la sesión.
  await page.getByRole('link', { name: 'Mis tatuajes' }).tap();
  await page.getByRole('button', { name: 'Salir' }).tap();
  await expect(page).toHaveURL(/\/panel\/entrar$/);
  await page.goto('/panel/tatuajes');
  await expect(page).toHaveURL(/\/panel\/entrar$/);
});

test('publica varias fotos, lo ve en la web y lo deshace', async ({ page }) => {
  const fallos = vigila(page);
  await entra(page);
  await page.goto('/panel');
  await publica(page).tap();
  await expect(page.getByText('Falta la foto.')).toBeVisible();
  await elige(page, archivo('a.jpg', await conUbicacion()), archivo('b.jpg', await girada()), archivo('c.png', await pequena(), 'image/png'));
  await expect(page.locator('#fotos [data-k]')).toHaveCount(3);
  expect(await pequenos(page)).toEqual([]);
  await page.getByRole('button', { name: 'Poner la primera la foto 2' }).tap();
  await page.getByRole('button', { name: 'Quitar esta foto' }).tap();
  await expect(page.locator('#fotos [data-k]')).toHaveCount(2);
  await publica(page).tap();
  await expect(page.getByText('Escribe algo sobre el tatuaje.')).toBeVisible();
  await page.getByLabel('Descripción').fill('Tatuaje de la prueba. Con dos fotos.');
  await page.getByLabel('Zona del cuerpo').selectOption('pecho');
  await publica(page).tap();
  await expect(visible(page, 'Publicado')).toBeVisible({ timeout: 15_000 });

  // Está en la web, el primero, y sin la ubicación de la foto.
  const ver = await page.getByRole('link', { name: 'Ver en la web' }).getAttribute('href');
  await page.getByRole('link', { name: 'Ver en la web' }).tap();
  await expect(page.locator('#dice h1')).toHaveText('Tatuaje de la prueba');
  await expect(page.locator('#otras button')).toHaveCount(2);
  await expect(page.locator('.titulo .cuenta')).toHaveText(/^\d+ de \d+$/);
  // Desde aquí se vuelve al panel.
  await expect(page.locator('#barra a').last()).toHaveAttribute('href', '/panel');
  const portada = await (await page.request.get('/')).text();
  expect(portada).toContain(ver);

  // Deshacer, con otro recién publicado.
  await page.goto('/panel');
  await elige(page, archivo('c.png', await pequena(), 'image/png'));
  await page.getByLabel('Descripción').fill('Esto se deshace.');
  await publica(page).tap();
  await expect(visible(page, 'Publicado')).toBeVisible({ timeout: 15_000 });
  const deshecho = (await page.getByRole('link', { name: 'Ver en la web' }).getAttribute('href'))!;
  expect((await page.request.get(deshecho)).status()).toBe(200);
  await page.getByRole('button', { name: 'Deshacer' }).tap();
  await expect(page.getByText('Deshecho. Ya no está en la web.')).toBeVisible();
  expect((await page.request.get(deshecho)).status()).toBe(404);
  // El formulario vuelve con todo puesto, y se puede publicar otra vez.
  await expect(page.getByLabel('Descripción')).toHaveValue('Esto se deshace.');
  await expect(page.locator('#fotos [data-k]')).toHaveCount(1);
  await publica(page).tap();
  await expect(visible(page, 'Publicado')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Publicar otro' }).tap();
  await expect(page.getByLabel('Descripción')).toHaveValue('');
  await expect(page.locator('#fotos [data-k]')).toHaveCount(0);
  expect(fallos.filter((f) => !f.includes('404'))).toEqual([]);
});

test('si se corta internet no se pierde nada ni se repite', async ({ page }) => {
  // Android y iPhone se prueban a la vez sobre los mismos datos.
  const texto = `Corte (${test.info().project.name})`;
  await entra(page);
  await page.goto('/panel');
  await elige(page, archivo('a.png', await pequena(), 'image/png'), archivo('b.png', await pequena(), 'image/png'));
  await page.getByLabel('Descripción').fill(`${texto}.`);
  // La primera foto se sube y la segunda no.
  let subidas = 0;
  await page.route('**/api/fotos', (r) => (++subidas === 2 ? r.abort() : r.continue()));
  await publica(page).tap();
  await expect(page.getByText('No se ha podido subir. Tus fotos y tu texto siguen aquí.')).toBeVisible();
  await expect(page.getByLabel('Descripción')).toHaveValue(`${texto}.`);
  await expect(page.locator('#fotos [data-k]')).toHaveCount(2);
  // El tatuaje se crea, pero la respuesta se pierde por el camino.
  await page.route('**/api/tatuajes', async (r) => { await r.fetch(); await r.abort(); }, { times: 1 });
  await page.getByRole('button', { name: 'Reintentar' }).tap();
  await expect(page.getByText('No se ha podido subir.')).toBeVisible();
  expect(subidas, 'la que ya estaba subida no se repite').toBe(3);
  await page.getByLabel('Descripción').fill(`${texto}, corregido.`);
  await page.getByRole('button', { name: 'Reintentar' }).tap();
  await expect(visible(page, 'Publicado')).toBeVisible();
  const { tatuajes } = await (await page.request.get('/api/tatuajes')).json() as { tatuajes: { descripcion: string }[] };
  expect(tatuajes.filter((t) => t.descripcion.startsWith(texto)).map((t) => t.descripcion)).toEqual([`${texto}, corregido.`]);
});

test('si caduca la sesión, entra otra vez sin perder nada', async ({ page, context }) => {
  await entra(page);
  await page.goto('/panel');
  await elige(page, archivo('a.png', await pequena(), 'image/png'));
  await page.getByLabel('Descripción').fill('Sesión de la prueba.');
  await context.clearCookies();
  await publica(page).tap();
  await expect(page.getByRole('heading', { name: 'Entra otra vez' })).toBeVisible();
  await page.getByLabel('Usuario').fill(PRUEBA.usuario);
  await page.getByLabel('Contraseña').fill(PRUEBA.contrasena);
  await page.getByRole('button', { name: 'Entrar' }).tap();
  await expect(visible(page, 'Publicado')).toBeVisible();
});

test('fotos que no valen, demasiadas y texto demasiado largo', async ({ page }) => {
  await entra(page);
  await page.goto('/panel');
  await elige(page, archivo('a.heic', heic(), 'image/heic'));
  await expect(page.getByText('Esta foto no se puede usar. Prueba con otra.')).toBeVisible();
  const foto = await pequena();
  await elige(page, ...Array.from({ length: 12 }, (_, i) => archivo(`${i}.png`, foto, 'image/png')));
  await expect(page.getByText('Caben 10 fotos. Se quedan las 10 primeras.')).toBeVisible();
  await expect(page.locator('#fotos [data-k]')).toHaveCount(10);
  await expect(page.getByRole('button', { name: 'Añadir fotos' })).toHaveCount(0);
  await page.getByLabel('Descripción').fill('a'.repeat(2003));
  await expect(page.getByText('El texto es demasiado largo. Sobran 3 letras.')).toBeVisible();
  // Mirar la lista no borra lo que hay a medias.
  await page.getByRole('link', { name: 'Mis tatuajes' }).tap();
  await expect(visible(page, 'Mis tatuajes')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#fotos [data-k]')).toHaveCount(10);
});

for (const [ancho, alto] of [[320, 568], [390, 844], [768, 1024], [1440, 900], [844, 390]] as const) {
  test(`el panel cabe en ${ancho} × ${alto}`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: alto });
    await entra(page);
    for (const ruta of ['/panel', '/panel/tatuajes']) {
      await page.goto(ruta, { waitUntil: 'networkidle' });
      expect.soft(await seSale(page), ruta).toBeLessThanOrEqual(0);
      expect.soft(await pequenos(page), ruta).toEqual([]);
    }
    await page.locator('.mini').nth(4).click();
    await expect(page.locator('#ficha')).toBeVisible();
    expect.soft(await seSale(page), 'corregir').toBeLessThanOrEqual(0);
    expect.soft(await pequenos(page), 'corregir').toEqual([]);
  });
}
