/** Nombre, título y texto alternativo de cada tatuaje. Salen de la descripción, así que cambian al corregirla. */

const corta = (texto: string, max: number) => {
  const t = texto.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const c = t.slice(0, max - 3);
  return `${(c.lastIndexOf(' ') > max / 2 ? c.slice(0, c.lastIndexOf(' ')) : c).replace(/[,.;:]$/, '')}...`;
};

/** La primera frase, si no pasa de 90 letras, se lee en grande. El resto, como texto. */
export function partes(descripcion: string): { titulo: string; parrafos: string[] } {
  const t = descripcion.trim();
  const salto = t.indexOf('\n');
  const linea = salto < 0 ? t : t.slice(0, salto);
  const frase = /^.*?[.!?…]+(?=\s|$)/.exec(linea)?.[0] ?? linea;
  const hay = frase.length <= 90;
  const resto = hay ? t.slice(frase.length) : t;
  return {
    titulo: hay ? frase.replace(/\.$/, '') : '',
    parrafos: resto.split(/\n+/).map((p) => p.trim()).filter(Boolean),
  };
}

export const nombreDe = (descripcion: string) => corta(partes(descripcion).titulo || descripcion, 60);
export const resumenDe = (descripcion: string) => corta(descripcion, 160);
export const alternativo = (descripcion: string, foto = 0, total = 1) =>
  corta(descripcion, 120) + (total > 1 ? ` Foto ${foto + 1} de ${total}.` : '');

/** Sin tildes ni mayúsculas, para comparar palabras. */
export const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca por el principio de cada palabra: «sol» no encuentra «girasol». */
export function buscador(palabras: string): (texto: string) => boolean {
  const claves = limpio(palabras).split(/[^a-z0-9]+/).filter(Boolean);
  return (texto) => {
    const t = ` ${limpio(texto).replace(/[^a-z0-9]+/g, ' ')}`;
    return claves.every((c) => t.includes(` ${c}`));
  };
}
