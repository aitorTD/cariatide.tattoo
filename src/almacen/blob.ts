import { BlobNotFoundError, BlobPreconditionFailedError, del, get, head, list, put } from '@vercel/blob';
import type { Ficha } from '../tatuajes/esquema.ts';
import { COPIAS, INTENTOS, type Almacen } from './tipos.ts';

const FICHAS = 'tatuajes.json';
const ANTERIOR = 'tatuajes-anterior.json';
const UN_ANO = 365 * 24 * 3600;

/** El único archivo que conoce Vercel Blob. Dos espacios: las copias en el público; el resto, en el privado. */
export function almacenBlob(claves: { publico: string; privado: string }): Almacen {
  const original = (n: string) => `originales/${n}.jpg`;
  const enPrivado = { access: 'private', token: claves.privado, addRandomSuffix: false } as const;

  /** Las fichas y la marca de su versión. Sin marca, el archivo todavía no existe. */
  const leer = async (): Promise<{ fichas: Ficha[]; version?: string }> => {
    const r = await get(FICHAS, { access: 'private', token: claves.privado, useCache: false });
    if (!r || r.statusCode !== 200) return { fichas: [] };
    return { fichas: (await new Response(r.stream).json()) as Ficha[], version: r.blob.etag };
  };
  const todo = async (token: string, prefix?: string) => {
    const blobs = [];
    let cursor: string | undefined;
    do {
      const r = await list({ token, prefix, cursor, limit: 1000 });
      blobs.push(...r.blobs);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    return blobs;
  };

  return {
    async guardarFoto(nombre, archivos) {
      await put(original(nombre), archivos.original, { ...enPrivado, contentType: 'image/jpeg' });
      await Promise.all(COPIAS.map((c) => put(`fotos/${nombre}/${c}`, archivos[c], {
        access: 'public', token: claves.publico, addRandomSuffix: false, cacheControlMaxAge: UN_ANO, contentType: c.endsWith('.jpg') ? 'image/jpeg' : 'image/webp',
      })));
    },
    async existeFoto(nombre) {
      try {
        await head(original(nombre), { token: claves.privado });
        return true;
      } catch (e) {
        if (e instanceof BlobNotFoundError) return false;
        throw e;
      }
    },
    async leerOriginal(nombre) {
      const r = await get(original(nombre), { access: 'private', token: claves.privado });
      return r?.statusCode === 200 ? Buffer.from(await new Response(r.stream).arrayBuffer()) : null;
    },
    async borrarFoto(nombre) {
      // Primero lo que se ve. El original va al final: mientras exista, se sabe que falta algo por borrar.
      await del(COPIAS.map((c) => `fotos/${nombre}/${c}`), { token: claves.publico });
      await del(original(nombre), { token: claves.privado });
    },
    async listarFotos() {
      const blobs = await todo(claves.privado, 'originales/');
      return blobs.map((b) => ({ nombre: b.pathname.replace(/^originales\/|\.jpg$/g, ''), fecha: b.uploadedAt }));
    },
    leerFichas: async () => (await leer()).fichas,
    async cambiarFichas(cambio) {
      for (let intento = 1; ; intento++) {
        const { fichas, version } = await leer();
        const despues = await cambio(structuredClone(fichas));
        if (version) await put(ANTERIOR, JSON.stringify(fichas), { ...enPrivado, allowOverwrite: true, contentType: 'application/json' });
        try {
          await put(FICHAS, JSON.stringify(despues), { ...enPrivado, contentType: 'application/json', ...(version ? { ifMatch: version } : { allowOverwrite: false }) });
          return despues;
        } catch (e) {
          // Otro cambio se ha adelantado, o ha creado el archivo: se vuelve a leer y se aplica encima.
          const choque = e instanceof BlobPreconditionFailedError || !version;
          if (!choque || intento === INTENTOS) throw e;
        }
      }
    },
    async espacioUsado() {
      const blobs = [...(await todo(claves.publico)), ...(await todo(claves.privado))];
      return blobs.reduce((a, b) => a + b.size, 0);
    },
  };
}
