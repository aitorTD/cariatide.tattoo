import { randomInt } from 'node:crypto';
import type { Almacen } from '../almacen/tipos.ts';
import { ErrorApi } from '../errores.ts';
import { esquemaCorreccion, esquemaId, esquemaNuevo, fotoDeNombre, type Ficha, type Foto, type Origen } from './esquema.ts';
import { LIMITES } from './limites.ts';
import { preparaFoto } from './fotos.ts';

/*
 * Todo lo que se puede hacer con los tatuajes. Lo usan la API y los programas de scripts/, así que no
 * conoce Next.js: quien lo llama desde una página tiene que avisar a la caché después de cada cambio.
 */

const DIA = 24 * 3600 * 1000;
const LETRAS = 'abcdefghijkmnpqrstuvwxyz23456789';
const codigoNuevo = (fichas: readonly Ficha[]) => {
  for (;;) {
    const codigo = Array.from({ length: 10 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (!fichas.some((f) => f.codigo === codigo)) return codigo;
  }
};

/** Fotos de los tatuajes subidos este mes, contado en UTC como hace Vercel. */
export const fotosDelMes = (fichas: readonly Ficha[], ahora = new Date()) =>
  fichas.filter((f) => f.subido.slice(0, 7) === ahora.toISOString().slice(0, 7)).reduce((n, f) => n + f.fotos.length, 0);

function compruebaCupo(fichas: readonly Ficha[], origen: Origen, nuevas: number, ahora: Date) {
  if (fotosDelMes(fichas, ahora) + nuevas > LIMITES.fotosAlMes) throw new ErrorApi('limite_mensual');
  if (origen === 'agente') {
    const hoy = fichas.filter((f) => f.origen === 'agente' && ahora.getTime() - Date.parse(f.subido) < DIA);
    if (hoy.length >= LIMITES.agenteAlDia) throw new ErrorApi('limite_diario');
  }
}

export async function subirFoto(almacen: Almacen, entrada: Buffer, origen: Origen, ahora = new Date()): Promise<Foto> {
  if (entrada.length > LIMITES.bytes) throw new ErrorApi('foto_demasiado_grande');
  compruebaCupo(await almacen.leerFichas(), origen, 1, ahora);
  const { foto, archivos } = await preparaFoto(entrada);
  await almacen.guardarFoto(foto.nombre, archivos);
  return foto;
}

function valida(datos: unknown) {
  const r = esquemaNuevo.safeParse(datos);
  if (!r.success) throw new ErrorApi('datos_no_validos');
  compruebaTexto(r.data.descripcion);
  if (!r.data.fotos.length || r.data.fotos.length > LIMITES.fotos) throw new ErrorApi('numero_de_fotos');
  return r.data;
}
function compruebaTexto(descripcion: string) {
  if (!descripcion) throw new ErrorApi('falta_descripcion');
  if (descripcion.length > LIMITES.descripcion) throw new ErrorApi('descripcion_larga');
}

/** Crea un tatuaje. Repetir el envío con el mismo `id` nunca crea dos. */
export async function crear(almacen: Almacen, datos: unknown, origen: Origen, opciones: { fecha?: string; ahora?: Date } = {}): Promise<{ ficha: Ficha; nuevo: boolean }> {
  const nuevo = valida(datos);
  const ahora = opciones.ahora ?? new Date();
  const fotos = nuevo.fotos.map((n) => fotoDeNombre(n));
  if (fotos.some((f) => !f)) throw new ErrorApi('foto_perdida');

  const yaEsta = (await almacen.leerFichas()).find((f) => f.id === nuevo.id && !f.borrando);
  if (yaEsta && origen !== 'panel') return { ficha: yaEsta, nuevo: false };
  const conocidas = new Set(yaEsta?.fotos.map((f) => f.nombre));
  const existen = await Promise.all(nuevo.fotos.map((n) => conocidas.has(n) || almacen.existeFoto(n)));
  if (existen.includes(false)) throw new ErrorApi('foto_perdida');

  let sobran: string[] = [];
  let ficha!: Ficha;
  let esNuevo = false;
  await almacen.cambiarFichas((fichas) => {
    const usadas = new Set(fichas.filter((f) => f.id !== nuevo.id).flatMap((f) => f.fotos.map((x) => x.nombre)));
    if (nuevo.fotos.some((n) => usadas.has(n))) throw new ErrorApi('foto_perdida');
    const antes = fichas.find((f) => f.id === nuevo.id);
    if (antes?.borrando) throw new ErrorApi('no_encontrado');
    esNuevo = !antes;
    if (antes && origen !== 'panel') {
      ficha = antes;
      return fichas;
    }
    if (antes) {
      sobran = antes.fotos.map((f) => f.nombre).filter((n) => !nuevo.fotos.includes(n));
      ficha = { ...antes, descripcion: nuevo.descripcion, zona: nuevo.zona, fotos: fotos as Foto[] };
      return fichas.map((f) => (f.id === nuevo.id ? ficha : f));
    }
    compruebaCupo(fichas, origen, nuevo.fotos.length, ahora);
    const subido = ahora.toISOString();
    ficha = { id: nuevo.id, codigo: codigoNuevo(fichas), descripcion: nuevo.descripcion, zona: nuevo.zona, fotos: fotos as Foto[], origen, fecha: opciones.fecha ?? subido, subido, borrando: false };
    return [...fichas, ficha];
  });
  // Si falla, quedan como fotos sueltas y las recoge la revisión mensual.
  await Promise.allSettled(sobran.map((n) => almacen.borrarFoto(n)));
  return { ficha, nuevo: esNuevo };
}

export async function corregir(almacen: Almacen, id: string, datos: unknown): Promise<Ficha> {
  const r = esquemaCorreccion.safeParse(datos);
  if (!r.success) throw new ErrorApi('datos_no_validos');
  const { descripcion, zona } = r.data;
  if (descripcion !== undefined) compruebaTexto(descripcion);
  let ficha: Ficha | undefined;
  await almacen.cambiarFichas((fichas) => {
    const antes = fichas.find((f) => f.id === id && !f.borrando);
    if (!antes) throw new ErrorApi('no_encontrado');
    const corregida = (ficha = { ...antes, descripcion: descripcion ?? antes.descripcion, zona: zona ?? antes.zona });
    return fichas.map((f) => (f.id === id ? corregida : f));
  });
  return ficha!;
}

/** Lo quita de la web, borra sus fotos y al final la ficha. Si algo falla, se puede repetir. */
export async function borrar(almacen: Almacen, id: string, alQuitar: () => void = () => {}): Promise<void> {
  if (!esquemaId.safeParse(id).success) throw new ErrorApi('no_encontrado');
  let ficha: Ficha | undefined;
  await almacen.cambiarFichas((fichas) => {
    ficha = fichas.find((f) => f.id === id);
    if (!ficha) throw new ErrorApi('no_encontrado');
    return fichas.map((f) => (f.id === id ? { ...f, borrando: true } : f));
  });
  alQuitar();
  const borradas = await Promise.allSettled(ficha!.fotos.map((f) => almacen.borrarFoto(f.nombre)));
  const fallo = borradas.find((b) => b.status === 'rejected');
  if (fallo) {
    console.error(fallo.reason);
    throw new ErrorApi('borrado_incompleto');
  }
  try {
    await almacen.cambiarFichas((fichas) => fichas.filter((f) => f.id !== id));
  } catch (e) {
    console.error(e);
    throw new ErrorApi('borrado_incompleto');
  }
}
