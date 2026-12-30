import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'sesion';
const DIA = 24 * 3600 * 1000;
export const DURA = 180 * DIA;

type Panel = { hash: string; secreto: string };

/** La firma incluye el hash de la contraseña: al cambiarla se cierran todas las sesiones. */
const firma = (emitida: string, p: Panel) => createHmac('sha256', p.secreto).update(`${emitida}.${p.hash}`).digest('base64url');

export function creaSesion(p: Panel, ahora = Date.now()): string {
  if (!p.secreto || !p.hash) throw new Error('Faltan SESION_SECRETO o PANEL_CONTRASENA_HASH.');
  const emitida = ahora.toString(36);
  return `${emitida}.${firma(emitida, p)}`;
}

/** Cuándo se emitió, o null si está caducada, alterada o es de otra contraseña. */
export function leeSesion(valor: string | undefined, p: Panel, ahora = Date.now()): number | null {
  if (!valor || !p.secreto || !p.hash) return null;
  const [emitida = '', dada = ''] = valor.split('.');
  const a = Buffer.from(dada);
  const b = Buffer.from(firma(emitida, p));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const cuando = Number.parseInt(emitida, 36);
  return ahora - cuando < DURA && cuando <= ahora + DIA ? cuando : null;
}

export const tocaRenovar = (emitida: number, ahora = Date.now()) => ahora - emitida > DIA;

export const cabeceraCookie = (valor: string, segura: boolean) =>
  `${COOKIE}=${valor}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${valor ? DURA / 1000 : 0}${segura ? '; Secure' : ''}`;
