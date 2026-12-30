// Tatuajes de ejemplo. Con ?n=400 al final de la dirección se prueba cómo queda la web con muchos.
export const zonas = [
  // luz: ocho puntos sobre la figura (272 x 857). punto: de dónde sale la línea hacia el nombre.
  { id: 'hombro', nombre: 'Hombro', punto: [222, 262], luz: [[176, 240], [186, 227], [201, 221], [218, 225], [229, 242], [234, 294], [180, 294], [172, 262]] },
  { id: 'espalda', nombre: 'Espalda', punto: [243, 296], luz: [[150, 236], [178, 205], [216, 211], [251, 262], [246, 322], [235, 322], [228, 238], [200, 220]] },
  { id: 'brazo', nombre: 'Brazo', punto: [222, 340], luz: [[180, 294], [234, 294], [235, 326], [225, 346], [217, 372], [190, 374], [179, 360], [179, 326]] },
  { id: 'antebrazo', nombre: 'Antebrazo', punto: [219, 452], luz: [[186, 377], [220, 377], [224, 440], [220, 502], [222, 540], [208, 556], [195, 542], [190, 470]] },
  { id: 'muslo', nombre: 'Muslo', punto: [205, 592], luz: [[50, 424], [96, 412], [124, 452], [146, 500], [182, 546], [224, 552], [226, 622], [50, 622]] },
  { id: 'gemelo', nombre: 'Gemelo', punto: [200, 700], luz: [[50, 622], [100, 622], [150, 622], [226, 622], [226, 772], [150, 772], [100, 772], [50, 772]] },
  { id: 'tobillo', nombre: 'Tobillo', punto: [216, 800], luz: [[50, 772], [100, 772], [150, 772], [230, 772], [230, 827], [150, 827], [100, 827], [50, 827]] },
];

const nombres = ['', 'Rama con hojas', 'Polilla', 'Serpiente', 'Luna con flores', 'Mandala', 'Golondrinas', 'Rosa', 'Ola', 'Sol', 'Espiga', 'Rama de olivo', 'Montañas', 'Libélula', 'Medusa', 'Constelación', 'Planeta con estrellas', 'Girasol', 'Helecho', 'Caracola', 'Pluma', 'Eucalipto', 'Diente de león', 'Brújula', 'Pez'];
// Zona y dibujo de cada foto, de la 01 a la 48.
const fotos = 'ant:1 ant:7 ant:3 ant:11 ant:18 ant:20 ant:10 ant:23 ant:13 ant:15 ant:24 bra:5 bra:12 bra:4 bra:19 bra:16 bra:2 bra:21 hom:14 hom:9 hom:8 hom:17 hom:23 hom:22 esp:6 esp:16 esp:13 esp:15 esp:9 mus:2 mus:4 mus:14 mus:17 mus:5 mus:12 mus:3 mus:7 gem:8 gem:19 gem:22 gem:21 gem:20 gem:1 tob:11 tob:10 tob:6 tob:24 tob:18'.split(' ').map((v) => { const [z, d] = v.split(':'); return { z: zonas.find((x) => x.id.startsWith(z)).id, d: +d }; });
const conDetalle = [1, 3, 8, 12, 14, 19, 25, 31, 34, 39];
const textos = [
  'Texto de ejemplo.',
  'Texto de ejemplo. Así queda una descripción corta.',
  'Texto de ejemplo con dos frases. La segunda cuenta un poco más.',
  'Texto de ejemplo más largo. Aquí se escribe como en un blog: qué es el tatuaje, de dónde salió la idea y lo que haya que contar.\n\nEste es el segundo párrafo, para ver cómo respira el texto cuando hay mucho que decir.',
];

// Las primeras están elegidas; las demás salen en un orden fijo que no repite foto hasta haberlas enseñado todas.
const primeras = [14, 2, 22, 36, 11, 24, 29, 8, 38, 45, 16, 31, 6, 40];
let semilla = 7; const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const cuantos = Math.max(1, Math.min(2000, +new URLSearchParams(location.search).get('n') || 120));
const orden = [...primeras];
{ let faltan = fotos.map((_, i) => i + 1).filter((i) => !primeras.includes(i));
  while (orden.length < cuantos) {
    if (!faltan.length) faltan = fotos.map((_, i) => i + 1).filter((i) => !orden.slice(-20).includes(i));
    const u = orden.slice(-3).map((i) => fotos[i - 1]), vale = faltan.filter((i) => !u.some((x) => x.d === fotos[i - 1].d) && u.at(-1).z !== fotos[i - 1].z), de = vale.length ? vale : faltan;
    const e = de[Math.floor(azar() * de.length)]; orden.push(e); faltan = faltan.filter((i) => i !== e);
  } }
export const tatuajes = orden.slice(0, cuantos).map((n, id) => {
  const { z, d } = fotos[n - 1], f = String(n).padStart(2, '0');
  return { id, zona: z, nombre: nombres[d], fotos: conDetalle.includes(n) ? [f, f + 'd'] : [f], texto: `${nombres[d]}. ${textos[(id * 5 + (id >> 2)) % 4]}` };
});
