/*
 * Crea la clave con la que publica el agente. La enseña una sola vez y no la guarda en ningún sitio.
 *   node scripts/crear-clave-agente.ts
 */
import { createHash, randomBytes } from 'node:crypto';

const clave = randomBytes(32).toString('base64url');

console.log(`
Clave, para el agente. Guárdala donde el agente guarde sus secretos: no se puede recuperar.

  ${clave}

Para Vercel, en Settings > Environment Variables:

  AGENTE_CLAVE_HASH=${createHash('sha256').update(clave).digest('hex')}
`);
