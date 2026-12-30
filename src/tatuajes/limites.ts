/** Aparte de esquema.ts para que el panel los use sin descargar zod. */
export const LIMITES = {
  descripcion: 2000,
  fotos: 10,
  /** 4 MB por foto. Vercel rechaza los envíos de más de 4,5. */
  bytes: 4 * 1024 * 1024,
  /** Cada foto gasta 6 escrituras y su tatuaje 2; el plan gratuito da 2.000 al mes. */
  fotosAlMes: 220,
  agenteAlDia: 10,
  /** Lado mayor del original que se guarda. */
  lado: 3000,
} as const;
