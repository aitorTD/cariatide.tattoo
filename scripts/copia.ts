import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Almacen } from '../src/almacen/tipos.ts';
import type { Ficha } from '../src/tatuajes/esquema.ts';
import { preparaFoto } from '../src/tatuajes/fotos.ts';

/** La copia de seguridad en el ordenador: las fichas y los originales. Con eso se vuelve a hacer todo lo demás. */
const rutas = (carpeta: string) => ({ fichas: join(carpeta, 'tatuajes.json'), originales: join(carpeta, 'originales') });

/** Descarga lo que falta y quita lo que ya se ha borrado de la web. */
export async function copiar(almacen: Almacen, carpeta: string) {
  const r = rutas(carpeta), fichas = (await almacen.leerFichas()).filter((f) => !f.borrando);
  await mkdir(r.originales, { recursive: true });
  const hay = new Set((await readdir(r.originales)).map((n) => n.replace(/\.jpg$/, ''))), hacen = new Set(fichas.flatMap((f) => f.fotos.map((x) => x.nombre)));
  const perdidas: string[] = [];
  let nuevas = 0, quitadas = 0;
  for (const nombre of hacen) {
    if (hay.has(nombre)) continue;
    const datos = await almacen.leerOriginal(nombre);
    if (!datos) { perdidas.push(nombre); continue; }
    // Con otro nombre hasta que termina: un corte no deja una copia a medias.
    await writeFile(join(r.originales, `${nombre}.parte`), datos);
    await rename(join(r.originales, `${nombre}.parte`), join(r.originales, `${nombre}.jpg`));
    nuevas++;
  }
  for (const nombre of hay) if (!hacen.has(nombre)) { await rm(join(r.originales, nombre.endsWith('.parte') ? nombre : `${nombre}.jpg`), { force: true }); quitadas++; }
  await writeFile(`${r.fichas}.nuevo`, JSON.stringify(fichas, null, 1));
  await rename(`${r.fichas}.nuevo`, r.fichas);
  return { tatuajes: fichas.length, nuevas, quitadas, perdidas };
}

/** Vuelve a montar un almacén vacío con los mismos nombres, para que las direcciones no cambien. */
export async function restaurar(almacen: Almacen, carpeta: string, avisa: (hechas: number, todas: number) => void = () => {}) {
  const r = rutas(carpeta), fichas = JSON.parse(await readFile(r.fichas, 'utf8')) as Ficha[];
  const ya = await almacen.leerFichas();
  if (ya.some((f) => !fichas.some((g) => g.id === f.id))) throw new Error('Este almacén tiene tatuajes que no están en la copia. No se toca nada.');
  const nombres = fichas.flatMap((f) => f.fotos.map((x) => x.nombre));
  let hechas = 0;
  for (const nombre of nombres) {
    if (!(await almacen.existeFoto(nombre))) {
      const original = await readFile(join(r.originales, `${nombre}.jpg`)), { archivos } = await preparaFoto(original);
      await almacen.guardarFoto(nombre, { ...archivos, original });
    }
    avisa(++hechas, nombres.length);
  }
  await almacen.cambiarFichas(() => fichas);
  return { tatuajes: fichas.length, fotos: nombres.length };
}

/** Fotos subidas hace más de un día que no usa ningún tatuaje: envíos que no llegaron a terminar. */
export async function sueltas(almacen: Almacen, ahora = Date.now()) {
  const [fotos, fichas] = [await almacen.listarFotos(), await almacen.leerFichas()];
  const usadas = new Set(fichas.flatMap((f) => f.fotos.map((x) => x.nombre)));
  return fotos.filter((f) => !usadas.has(f.nombre) && ahora - f.fecha.getTime() > 24 * 3600 * 1000).map((f) => f.nombre);
}
