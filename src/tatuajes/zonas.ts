/** Zonas del cuerpo que se pueden elegir, de la cabeza a los pies. */
export const ZONAS = [
  { id: 'cuello', nombre: 'Cuello', en: 'el cuello' },
  { id: 'hombro', nombre: 'Hombro', en: 'el hombro' },
  { id: 'pecho', nombre: 'Pecho', en: 'el pecho' },
  { id: 'espalda', nombre: 'Espalda', en: 'la espalda' },
  { id: 'costado', nombre: 'Costado', en: 'el costado' },
  { id: 'brazo', nombre: 'Brazo', en: 'el brazo' },
  { id: 'antebrazo', nombre: 'Antebrazo', en: 'el antebrazo' },
  { id: 'mano', nombre: 'Mano', en: 'la mano' },
  { id: 'cadera', nombre: 'Cadera', en: 'la cadera' },
  { id: 'muslo', nombre: 'Muslo', en: 'el muslo' },
  { id: 'gemelo', nombre: 'Gemelo', en: 'el gemelo' },
  { id: 'tobillo', nombre: 'Tobillo', en: 'el tobillo' },
  { id: 'pie', nombre: 'Pie', en: 'el pie' },
] as const;

export type IdZona = (typeof ZONAS)[number]['id'];
export type Zona = '' | IdZona;
export const zonaDe = (id: string) => ZONAS.find((z) => z.id === id);

/** Las zonas que tienen algún tatuaje, con cuántos hay en cada una. */
export const cuentaZonas = (tatuajes: readonly { zona: string }[]) =>
  ZONAS.map((z) => ({ ...z, n: tatuajes.filter((t) => t.zona === z.id).length })).filter((z) => z.n > 0);
