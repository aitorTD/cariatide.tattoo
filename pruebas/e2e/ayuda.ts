import { expect, type Page } from '@playwright/test';
import { PRUEBA } from '../datos/muestras.ts';

export const PUERTO = 3210;
/** Aparte de `.datos/`, para que las pruebas nunca toquen lo que haya ahí. */
export const DATOS = '.datos-pruebas';

/** Entra en el panel por la API y deja la sesión puesta en el navegador. */
export async function entra(page: Page) {
  const r = await page.request.post('/api/sesion', { data: { usuario: PRUEBA.usuario, contrasena: PRUEBA.contrasena }, headers: { Origin: `http://localhost:${PUERTO}` } });
  expect(r.status()).toBe(204);
}

/** Avisa de cualquier error de la página y de las peticiones que fallan. Se comprueba al terminar. */
export function vigila(page: Page) {
  const fallos: string[] = [];
  page.on('pageerror', (e) => fallos.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') fallos.push(m.text()); });
  return fallos;
}

/**
 * Botones y enlaces visibles de menos de 44 × 44 px. No cuentan los que van dentro de un texto ni las miniaturas de la
 * tira: se recorre arrastrando, y a cada foto también se llega deslizando, con las flechas o desde la pared.
 */
export const pequenos = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('a, button, input, select, textarea')]
      .filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.classList.contains('oculto') && !e.closest('#nombres, .hoja p, [data-modo=cerca] .cinta'))
      .map((e) => [e, e.getBoundingClientRect()] as const)
      .filter(([, r]) => r.width > 0 && r.right > 0 && r.left < innerWidth && (r.height < 43.5 || r.width < 43.5))
      .map(([e, r]) => `${(e.textContent.trim() || e.ariaLabel || e.id || e.className).slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`),
  );

export const seSale = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
