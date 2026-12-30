// Zonas del cuerpo sobre la figura. Los tatuajes de ejemplo están en /comun/muchos.js
export { tatuajes } from '/comun/muchos.js';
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
