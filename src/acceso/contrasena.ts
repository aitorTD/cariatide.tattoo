import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { limpio } from '../tatuajes/textos.ts';

const COSTE = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
/** Da igual que el móvil ponga la primera en mayúscula o que ella no escriba las tildes. */
const iguala = (contrasena: string) => limpio(contrasena).trim().split(/\s+/).join(' ');
const deriva = (contrasena: string, sal: Buffer) =>
  new Promise<Buffer>((ok, mal) => scrypt(iguala(contrasena), sal, 32, COSTE, (e, k) => (e ? mal(e) : ok(k))));

/** Sal y resultado, en hexadecimal y separados por dos puntos. */
export async function hashDe(contrasena: string): Promise<string> {
  const sal = randomBytes(16);
  return `${sal.toString('hex')}:${(await deriva(contrasena, sal)).toString('hex')}`;
}

export async function coincide(contrasena: string, hash: string): Promise<boolean> {
  const [sal, esperado] = hash.split(':').map((x) => Buffer.from(x, 'hex'));
  const clave = await deriva(contrasena, sal?.length ? sal : Buffer.alloc(16));
  return esperado?.length === clave.length && timingSafeEqual(clave, esperado);
}
