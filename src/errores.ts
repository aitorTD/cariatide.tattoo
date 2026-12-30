/** Los errores de la API: código fijo, número HTTP y la frase que ve ella. */
export const ERRORES = {
  no_autorizado: [401, 'Tienes que volver a entrar.'],
  credenciales_incorrectas: [401, 'El usuario o la contraseña no son correctos.'],
  no_permitido: [403, 'No puedes hacer esto.'],
  no_encontrado: [404, 'Este tatuaje ya no existe.'],
  foto_perdida: [409, 'Hay que volver a subir las fotos. Toca "Reintentar".'],
  foto_demasiado_grande: [413, 'La foto pesa demasiado. Prueba con otra.'],
  formato_no_admitido: [415, 'Esta foto no se puede usar. Prueba con otra.'],
  falta_descripcion: [422, 'Escribe algo sobre el tatuaje.'],
  descripcion_larga: [422, 'El texto es demasiado largo. Acórtalo un poco.'],
  numero_de_fotos: [422, 'Elige entre 1 y 10 fotos.'],
  datos_no_validos: [422, 'Algo no está bien. Prueba otra vez.'],
  limite_diario: [429, 'Hoy no se pueden subir más tatuajes.'],
  limite_mensual: [429, 'Este mes no caben más fotos. El día 1 podrás seguir.'],
  borrado_incompleto: [500, 'No se ha terminado de borrar. Toca "Reintentar".'],
  error_interno: [500, 'Algo ha fallado. Prueba otra vez en un momento.'],
} as const satisfies Record<string, readonly [number, string]>;

export type CodigoError = keyof typeof ERRORES;

export class ErrorApi extends Error {
  readonly codigo: CodigoError;
  constructor(codigo: CodigoError) {
    super(ERRORES[codigo][1]);
    this.name = 'ErrorApi';
    this.codigo = codigo;
  }
}

/** Convierte cualquier fallo en una respuesta. Los que no se esperan quedan en el registro de Vercel. */
export function respuestaDeError(error: unknown): Response {
  if (!(error instanceof ErrorApi)) console.error(error);
  const codigo: CodigoError = error instanceof ErrorApi ? error.codigo : 'error_interno';
  const [estado, mensaje] = ERRORES[codigo];
  return Response.json({ error: { codigo, mensaje } }, { status: estado, headers: { 'Cache-Control': 'no-store' } });
}
