/*
 * Vuelve a montar la web a partir de copias/, en un almacén vacío.
 *   node --env-file=.env.vercel scripts/restaurar.ts
 */
import { almacen } from '../src/almacen/index.ts';
import { restaurar } from './copia.ts';

const r = await restaurar(almacen(), 'copias', (n, todas) => process.stdout.write(`\rFoto ${n} de ${todas}`));
console.log(`\nRestaurados ${r.tatuajes} tatuajes con ${r.fotos} fotos.`);
console.log('Falta volver a desplegar en Vercel para que la web los enseñe: Deployments > Redeploy.');
