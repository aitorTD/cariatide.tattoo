/*
 * Crea la contraseña del panel. La enseña una sola vez y no la guarda en ningún sitio.
 *   node scripts/crear-contrasena.ts
 */
import { randomBytes, randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hashDe } from '../src/acceso/contrasena.ts';

// La lista española de BIP39: 2.048 palabras cortas y fáciles de distinguir. Cinco dan 36.000 billones de combinaciones.
const palabras = (await readFile(join(import.meta.dirname, 'palabras.txt'), 'utf8')).trim().split('\n');
const contrasena = Array.from({ length: 5 }, () => palabras[randomInt(palabras.length)]).join(' ');

console.log(`
Contraseña, para ella. Guárdala en un gestor de contraseñas: no se puede recuperar.

  ${contrasena}

Se puede escribir sin tildes y con o sin mayúsculas.

Para Vercel, en Settings > Environment Variables:

  PANEL_CONTRASENA_HASH=${await hashDe(contrasena)}
  SESION_SECRETO=${randomBytes(32).toString('base64url')}

SESION_SECRETO solo hace falta la primera vez.
`);
