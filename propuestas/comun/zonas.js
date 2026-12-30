// Los tatuajes de ejemplo y el color de pared de cada foto.
// El color sale de la propia foto: la piel dice cuánta luz tiene y el fondo, hacia qué tono va. En la web de verdad se calcularía solo al subirla.
import { tatuajes } from '/comun/muchos.js';
const tonos = 'dca9a0 dba89f cda3b0 dba89f d6ac94 daa79e dfaca3 cba1ae dfaca3 d9ae97 dfaba2 e1ada4 c1a8c2 cbb2cc c69ca9 deb39c d6a39a cbb2cc c299a6 d1a7b4 cfa48d cfa6b3 d4a198 d0a6b3 d5abb8 d9ae9a d4aab7 c99e8a d5aab7 b79fb8 cfa5b2 c89e87 cca2af b79eb8 cea4b1 bc939f cda3b0 c59b84 cba1ae b59db6 caa0ad b68d9a c9a0ad d3a9b6 d6ab94 e5b2a8 c5adc6 cfb6d0'.split(' ');
for (const t of tatuajes) { const h = tonos[parseInt(t.fotos[0]) - 1]; t.tono = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
/** Todas las zonas que se pueden elegir, de la cabeza a los pies. */
export const ZONAS = [
  ['cuello', 'Cuello', 'el cuello'], ['hombro', 'Hombro', 'el hombro'], ['pecho', 'Pecho', 'el pecho'], ['espalda', 'Espalda', 'la espalda'], ['costado', 'Costado', 'el costado'], ['brazo', 'Brazo', 'el brazo'], ['antebrazo', 'Antebrazo', 'el antebrazo'],
  ['mano', 'Mano', 'la mano'], ['cadera', 'Cadera', 'la cadera'], ['muslo', 'Muslo', 'el muslo'], ['gemelo', 'Gemelo', 'el gemelo'], ['tobillo', 'Tobillo', 'el tobillo'], ['pie', 'Pie', 'el pie'],
].map(([id, nombre, en]) => ({ id, nombre, en }));
/** Las zonas que tienen algún tatuaje, con cuántos hay. */
export const cuentaZonas = (T) => ZONAS.map((z) => ({ ...z, n: T.filter((t) => t.zona === z.id).length })).filter((z) => z.n);
export const zonas = cuentaZonas(tatuajes);
export { tatuajes };
