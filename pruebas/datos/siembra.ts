import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { almacenDisco } from '../../src/almacen/disco.ts';
import type { Archivos } from '../../src/almacen/tipos.ts';
import { fotoDeNombre, type Ficha, type Foto } from '../../src/tatuajes/esquema.ts';
import { preparaFoto } from '../../src/tatuajes/fotos.ts';
import type { Zona } from '../../src/tatuajes/zonas.ts';

/*
 * Llena un almacén en disco con tatuajes de ejemplo, para ver la web con contenido:
 *   node pruebas/datos/siembra.ts .datos 60
 */

const PIEL = join(import.meta.dirname, '../../propuestas/comun/piel/g');
const NOMBRES = ['', 'Rama con hojas', 'Polilla', 'Serpiente', 'Luna con flores', 'Mandala', 'Golondrinas', 'Rosa', 'Ola', 'Sol', 'Espiga', 'Rama de olivo', 'Montañas', 'Libélula', 'Medusa', 'Constelación', 'Planeta con estrellas', 'Girasol', 'Helecho', 'Caracola', 'Pluma', 'Eucalipto', 'Diente de león', 'Brújula', 'Pez'];
const ZONAS: Record<string, Zona> = { ant: 'antebrazo', bra: 'brazo', hom: 'hombro', esp: 'espalda', mus: 'muslo', gem: 'gemelo', tob: 'tobillo' };
/** Zona y dibujo de cada foto, de la 01 a la 48. */
const FOTOS = 'ant:1 ant:7 ant:3 ant:11 ant:18 ant:20 ant:10 ant:23 ant:13 ant:15 ant:24 bra:5 bra:12 bra:4 bra:19 bra:16 bra:2 bra:21 hom:14 hom:9 hom:8 hom:17 hom:23 hom:22 esp:6 esp:16 esp:13 esp:15 esp:9 mus:2 mus:4 mus:14 mus:17 mus:5 mus:12 mus:3 mus:7 gem:8 gem:19 gem:22 gem:21 gem:20 gem:1 tob:11 tob:10 tob:6 tob:24 tob:18'.split(' ');
const ORDEN = [14, 2, 22, 36, 11, 24, 29, 8, 38, 45, 16, 31, 6, 40];
const TEXTOS = [
  'Texto de ejemplo.',
  'Texto de ejemplo. Así queda una descripción corta.',
  'Texto de ejemplo con dos frases. La segunda cuenta un poco más.',
  'Texto de ejemplo más largo. Aquí se escribe como en un blog: qué es el tatuaje, de dónde salió la idea y lo que haya que contar.\n\nEste es el segundo párrafo, para ver cómo respira el texto cuando hay mucho que decir.',
];
/** Casi todas son 3:4. Las demás comprueban que ninguna se recorta: cuadrada, 4:5, muy alta y apaisada. */
const FORMAS: Record<number, [ancho: number, alto: number]> = { 3: [900, 900], 5: [900, 1125], 7: [675, 1200], 9: [900, 600], 12: [900, 1125] };

async function prepara(n: number, puesto: number) {
  const entrada = await readFile(join(PIEL, `${String(n).padStart(2, '0')}.webp`));
  const forma = FORMAS[puesto];
  return preparaFoto(forma ? await sharp(entrada).resize({ width: forma[0], height: forma[1], fit: 'cover' }).png().toBuffer() : entrada);
}

export async function siembra(carpeta: string, cuantos: number, ahora = new Date('2026-12-01T10:00:00Z')): Promise<Ficha[]> {
  const almacen = almacenDisco(carpeta);
  const orden = [...ORDEN, ...FOTOS.map((_, i) => i + 1).filter((n) => !ORDEN.includes(n))];
  const hechas = new Map<string, Promise<{ foto: Foto; archivos: Archivos }>>();
  const fichas: Ficha[] = [];
  for (let i = 0; i < cuantos; i++) {
    const n = orden[i % orden.length]!, [zona = '', dibujo = ''] = FOTOS[n - 1]!.split(':');
    const suyas = i % 5 === 1 ? [n, orden[(i + 9) % orden.length]!, orden[(i + 17) % orden.length]!] : [n];
    const fotos = await Promise.all(suyas.map(async (m, k) => {
      const puesto = k ? 0 : i, clave = `${m}/${FORMAS[puesto] ? puesto : 0}`;
      if (!hechas.has(clave)) hechas.set(clave, prepara(m, puesto));
      const { foto, archivos } = await hechas.get(clave)!;
      const nombre = `${randomBytes(16).toString('hex')}${foto.nombre.slice(32)}`;
      await almacen.guardarFoto(nombre, archivos);
      return fotoDeNombre(nombre)!;
    }));
    const fecha = new Date(ahora.getTime() - i * 3 * 24 * 3600 * 1000).toISOString();
    fichas.push({
      id: crypto.randomUUID(),
      codigo: `ejemplo${String(i + 1).padStart(3, '0')}`,
      descripcion: `${NOMBRES[Number(dibujo)]}. ${TEXTOS[(i * 5 + (i >> 2)) % 4]}`,
      zona: i % 13 === 12 ? '' : ZONAS[zona]!,
      fotos, origen: 'panel', fecha, subido: fecha, borrando: false,
    });
  }
  await almacen.cambiarFichas(() => fichas);
  return fichas;
}

if (import.meta.main) {
  const [carpeta = '.datos', cuantos = '60'] = process.argv.slice(2);
  const fichas = await siembra(carpeta, Number(cuantos));
  console.log(`${fichas.length} tatuajes de ejemplo en ${carpeta}`);
}
