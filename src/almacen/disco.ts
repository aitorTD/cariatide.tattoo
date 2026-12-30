import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Ficha } from '../tatuajes/esquema.ts';
import { COPIAS, type Almacen } from './tipos.ts';

/** Guarda en una carpeta del ordenador, para trabajar y probar sin gastar el cupo de Vercel. */
export function almacenDisco(raiz: string): Almacen {
  const publica = (n: string) => join(raiz, 'publico', 'fotos', n);
  const original = (n: string) => join(raiz, 'privado', 'originales', `${n}.jpg`);
  const fichas = join(raiz, 'privado', 'tatuajes.json');
  const anterior = join(raiz, 'privado', 'tatuajes-anterior.json');
  const siNoEsta = <T>(valor: T) => (e: NodeJS.ErrnoException) => {
    if (e.code === 'ENOENT') return valor;
    throw e;
  };
  const leer = async (): Promise<Ficha[]> => {
    const texto = await readFile(fichas, 'utf8').catch(siNoEsta('[]'));
    return JSON.parse(texto) as Ficha[];
  };
  // Los cambios hacen cola: aquí solo escribe un programa a la vez.
  let cola: Promise<unknown> = Promise.resolve();

  return {
    async guardarFoto(nombre, archivos) {
      await mkdir(publica(nombre), { recursive: true });
      await mkdir(join(raiz, 'privado', 'originales'), { recursive: true });
      await writeFile(original(nombre), archivos.original);
      await Promise.all(COPIAS.map((c) => writeFile(join(publica(nombre), c), archivos[c])));
    },
    existeFoto: (nombre) => stat(original(nombre)).then(() => true, siNoEsta(false)),
    leerOriginal: (nombre) => readFile(original(nombre)).catch(siNoEsta(null)),
    async borrarFoto(nombre) {
      await rm(publica(nombre), { recursive: true, force: true });
      await rm(original(nombre), { force: true });
    },
    async listarFotos() {
      const carpeta = join(raiz, 'privado', 'originales');
      const nombres = await readdir(carpeta).catch(siNoEsta<string[]>([]));
      return Promise.all(nombres.map(async (n) => ({ nombre: n.replace(/\.jpg$/, ''), fecha: (await stat(join(carpeta, n))).mtime })));
    },
    leerFichas: leer,
    cambiarFichas(cambio) {
      const turno = cola.then(async () => {
        const antes = await leer();
        const despues = await cambio(structuredClone(antes));
        await mkdir(join(raiz, 'privado'), { recursive: true });
        await writeFile(anterior, JSON.stringify(antes));
        await writeFile(`${fichas}.nuevo`, JSON.stringify(despues));
        await rename(`${fichas}.nuevo`, fichas);
        return despues;
      });
      cola = turno.catch(() => undefined);
      return turno;
    },
    async espacioUsado() {
      const archivos = await readdir(raiz, { recursive: true, withFileTypes: true }).catch(siNoEsta([]));
      const pesos = await Promise.all(archivos.filter((a) => a.isFile()).map(async (a) => (await stat(join(a.parentPath, a.name))).size));
      return pesos.reduce((a, b) => a + b, 0);
    },
  };
}
