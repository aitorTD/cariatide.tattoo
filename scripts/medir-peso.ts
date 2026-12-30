/*
 * Mide lo que descarga cada página pública ya compilada y falla si pasa de los límites del plan.
 *   npm run build && npm run peso
 */
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const LIMITE = { js: 180, css: 40, letras: 100, fuentes: 2 };
const PAGINAS = { Portada: 'index', Galería: 'tatuajes', 'Página de error': '_not-found' };
const SALIDA = '.next';

const pesa = async (url: string, comprime = true) => {
  const datos = await readFile(join(SALIDA, decodeURIComponent(url.split('?')[0]!.replace('/_next/', ''))));
  return (comprime ? gzipSync(datos).length : datos.length) / 1024;
};
const suma = async (urls: string[], comprime = true) => (await Promise.all(urls.map((u) => pesa(u, comprime)))).reduce((a, b) => a + b, 0);
const unicas = (html: string, patron: RegExp) => [...new Set([...html.matchAll(patron)].map((m) => m[1]!))];

let mal = false;
for (const [nombre, archivo] of Object.entries(PAGINAS)) {
  const ruta = join(SALIDA, 'server/app', `${archivo}.html`);
  if (!existsSync(ruta)) throw new Error(`No está ${ruta}. Antes hay que ejecutar "npm run build" con la web abierta.`);
  const html = await readFile(ruta, 'utf8');
  // Los navegadores actuales no descargan los archivos marcados con noModule.
  const guiones = unicas(html.replace(/<script[^>]*noModule[^>]*>/gi, ''), /<script[^>]+src="([^"]+\.js[^"]*)"/g);
  const hojas = unicas(html, /<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g);
  const fuentes = unicas(html, /href="([^"]+\.woff2)"/g);
  const peso = { js: await suma(guiones), css: await suma(hojas), letras: await suma(fuentes, false), html: gzipSync(html).length / 1024 };
  const pasa = peso.js > LIMITE.js || peso.css > LIMITE.css || peso.letras > LIMITE.letras || fuentes.length > LIMITE.fuentes;
  mal ||= pasa;
  console.log(`${pasa ? 'MAL ' : 'bien'}  ${nombre.padEnd(16)} JS ${peso.js.toFixed(0)} KB de ${LIMITE.js} · estilos ${peso.css.toFixed(0)} KB · letras ${peso.letras.toFixed(0)} KB en ${fuentes.length} archivos · página ${peso.html.toFixed(0)} KB`);
}
if (mal) process.exit(1);
