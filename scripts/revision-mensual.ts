/*
 * Una vez al mes: copia de seguridad, espacio usado y limpieza de fotos sueltas.
 *   node --env-file=.env.vercel scripts/revision-mensual.ts
 */
import { createInterface } from 'node:readline/promises';
import { almacen } from '../src/almacen/index.ts';
import { LIMITES } from '../src/tatuajes/limites.ts';
import { fotosDelMes } from '../src/tatuajes/servicio.ts';
import { copiar, sueltas } from './copia.ts';

const GRATIS = 1024 ** 3;
const a = almacen();

console.log('Descargando la copia de seguridad...');
const c = await copiar(a, 'copias');
console.log(`  ${c.tatuajes} tatuajes en copias/. Fotos nuevas: ${c.nuevas}. Quitadas porque ya no están en la web: ${c.quitadas}.`);
for (const n of c.perdidas) console.log(`  AVISO: falta el original de ${n}.`);

const usado = await a.espacioUsado();
console.log(`\nEspacio usado: ${(usado / 1024 ** 2).toFixed(0)} MB, el ${((usado / GRATIS) * 100).toFixed(0)} % de 1 GB, lo que da el plan gratuito.`);
console.log(`Fotos subidas este mes: ${fotosDelMes(await a.leerFichas())} de ${LIMITES.fotosAlMes}.`);

const viejas = await sueltas(a);
if (!viejas.length) console.log('\nNo hay fotos sueltas.');
else {
  console.log(`\nHay ${viejas.length} fotos que no son de ningún tatuaje: envíos que no llegaron a terminar.`);
  const pregunta = createInterface({ input: process.stdin, output: process.stdout });
  const r = await pregunta.question('¿Las borro? Escribe "si": ');
  pregunta.close();
  if (/^s[ií]$/i.test(r.trim())) {
    for (const n of viejas) await a.borrarFoto(n);
    console.log('Borradas.');
  } else console.log('No se ha borrado nada.');
}
console.log('\nMira también en Vercel, en Storage y en Usage, el consumo de lecturas, escrituras y descargas.');
