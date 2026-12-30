/*
 * Prepara y arranca la web para las pruebas: almacén en disco con 60 tatuajes de ejemplo, compilada como en Vercel.
 * Lo ejecuta Playwright. WEB_ABIERTA decide si está abierta o cerrada.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { hashDe } from '../../src/acceso/contrasena.ts';
import { PRUEBA } from '../datos/muestras.ts';
import { siembra } from '../datos/siembra.ts';
import { DATOS, PUERTO } from './ayuda.ts';

const env = {
  ...process.env,
  ALMACEN: 'disco',
  DATOS,
  // La lista guardada de una compilación anterior no vale: las fotos son otras. En Vercel ya cambia con cada despliegue.
  VERCEL_DEPLOYMENT_ID: String(Date.now()),
  SITIO_URL: `http://localhost:${PUERTO}`,
  PANEL_USUARIO: PRUEBA.usuario,
  PANEL_CONTRASENA_HASH: await hashDe(PRUEBA.contrasena),
  SESION_SECRETO: PRUEBA.secreto,
  AGENTE_CLAVE_HASH: createHash('sha256').update(PRUEBA.agente).digest('hex'),
};
const next = (...args: string[]) =>
  new Promise<void>((bien, mal) => {
    const p = spawn(process.execPath, ['node_modules/next/dist/bin/next', ...args], { stdio: 'inherit', env });
    p.on('exit', (n) => (n ? mal(new Error(`next ${args[0]} ha fallado`)) : bien()));
    for (const s of ['SIGTERM', 'SIGINT'] as const) process.on(s, () => p.kill(s));
  });

await rm(DATOS, { recursive: true, force: true });
await siembra(DATOS, 60);
await next('build');
await next('start', '-p', String(PUERTO));
