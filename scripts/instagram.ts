import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export type Publicacion = { id: string; texto: string; fecha: string; fotos: string[] };
type Medio = { uri: string; creation_timestamp?: number; title?: string };
type Entrada = { media?: Medio[]; title?: string; creation_timestamp?: number };

/** Instagram escribe las tildes y los emojis mal codificados: cada byte como una letra. */
const arregla = (s: string) => (/[\u0080-\u00ff]/.test(s) && !/[^\u0000-\u00ff]/.test(s) ? Buffer.from(s, 'latin1').toString('utf8') : s);

/** Fuera etiquetas y menciones: las menciones pueden ser de clientes. */
const sinEtiquetas = (s: string) => s.replace(/(^|\s)[#@][\p{L}\p{N}_.]+/gu, '$1').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/** Siempre el mismo para la misma publicación, así que cargarla dos veces no la repite. */
function idDe(uri: string) {
  const h = createHash('sha256').update(uri).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/** Lee la copia de datos de Instagram, descargada en formato JSON. De la más antigua a la más reciente, sin vídeos. */
export async function leePublicaciones(carpeta: string): Promise<Publicacion[]> {
  const listas = (await readdir(carpeta, { recursive: true })).filter((a) => /(^|[\\/])posts_\d+\.json$/.test(a));
  if (!listas.length) throw new Error(`No hay ningún posts_1.json en ${carpeta}. La copia de Instagram se tiene que pedir en formato JSON, no HTML.`);
  const salida: Publicacion[] = [];
  for (const lista of listas) {
    for (const p of JSON.parse(await readFile(join(carpeta, lista), 'utf8')) as Entrada[]) {
      const medios = p.media ?? [], fotos = medios.filter((m) => /\.(jpe?g|png|webp)$/i.test(m.uri));
      if (!fotos.length) continue;
      const cuando = p.creation_timestamp ?? fotos[0]!.creation_timestamp ?? 0;
      salida.push({ id: idDe(fotos[0]!.uri), texto: sinEtiquetas(arregla(p.title || medios[0]?.title || '')), fecha: new Date(cuando * 1000).toISOString(), fotos: fotos.map((m) => join(carpeta, m.uri)) });
    }
  }
  return salida.sort((a, b) => a.fecha.localeCompare(b.fecha));
}
