import { defineConfig, devices } from '@playwright/test';
import { PUERTO } from './pruebas/e2e/ayuda.ts';

/** Con WEB_ABIERTA=no se prueba solo lo que ve un visitante con la web cerrada. */
const cerrada = process.env.WEB_ABIERTA === 'no';
const movil = { ...devices['Pixel 7'], locale: 'es-ES' };
const iphone = { ...devices['iPhone 15'], locale: 'es-ES' };
const mirar = /(visitante|respuesta)\.spec\.ts/, cambiar = /(publicar|borrar|agente)\.spec\.ts/;

export default defineConfig({
  testDir: 'pruebas/e2e',
  timeout: 30_000,
  expect: { timeout: 6_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { baseURL: `http://localhost:${PUERTO}` },
  webServer: {
    command: 'node pruebas/e2e/servidor.ts',
    url: `http://localhost:${PUERTO}/robots.txt`,
    env: { WEB_ABIERTA: cerrada ? 'no' : 'si' },
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
  },
  // Primero las que solo miran: las demás publican y borran. WebKit, el motor del iPhone, se prueba en GitHub.
  projects: cerrada
    ? [{ name: 'cerrada', testMatch: /cerrada\.spec\.ts/, use: movil }]
    : [
        { name: 'mirar', testMatch: mirar, use: movil },
        { name: 'cambiar', testMatch: cambiar, use: movil, dependencies: ['mirar'] },
        ...(process.env.CI
          ? [
              { name: 'mirar-iphone', testMatch: /visitante\.spec\.ts/, use: iphone },
              { name: 'cambiar-iphone', testMatch: /(publicar|borrar)\.spec\.ts/, use: iphone, dependencies: ['mirar-iphone', 'mirar'] },
            ]
          : []),
      ],
});
