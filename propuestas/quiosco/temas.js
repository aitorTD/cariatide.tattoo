// Cada tatuaje va en un tema. En la web de verdad, los temas los decide ella al publicar.
import { tatuajes } from '/comun/muchos.js';
export const temas = [
  { id: 'flores', nombre: 'Flores', griego: 'λουλούδια', dibujos: [7, 17, 22] },
  { id: 'animales', nombre: 'Animales', griego: 'ζώα', dibujos: [2, 3, 6, 13] },
  { id: 'cielo', nombre: 'Cielo', griego: 'ουρανός', dibujos: [4, 9, 12, 15, 16] },
  { id: 'hojas', nombre: 'Hojas', griego: 'φύλλα', dibujos: [1, 10, 11, 18, 21] },
  { id: 'mar', nombre: 'Mar', griego: 'θάλασσα', dibujos: [8, 14, 19, 24] },
  { id: 'simbolos', nombre: 'Símbolos', griego: 'σύμβολα', dibujos: [5, 20, 23] },
];
for (const t of tatuajes) t.tema = temas.find((x) => x.dibujos.includes(t.dibujo)).id;
export { tatuajes };
