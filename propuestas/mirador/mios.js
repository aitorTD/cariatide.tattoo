// Los tatuajes que se publican en la prueba del panel. Se guardan en este navegador (IndexedDB) y no salen de él.
import { ZONAS, cuentaZonas } from '/comun/zonas.js';
const memoria = new Map(); let sinDisco = false;
const abre = () => new Promise((ok, mal) => {
  const r = indexedDB.open('mirador-prueba', 1); r.onupgradeneeded = () => r.result.createObjectStore('tatuajes', { keyPath: 'clave' }); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
});
const pide = async (modo, f) => {
  const b = await abre();
  try { return await new Promise((ok, mal) => { const t = b.transaction('tatuajes', modo), r = f(t.objectStore('tatuajes')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => mal(t.error); }); } finally { b.close(); }
};
const senal = (hay) => { try { if (hay) localStorage.setItem('mirador-prueba', '1'); else localStorage.removeItem('mirador-prueba'); } catch { /* navegación privada */ } };
/** Los registros, del más nuevo al más antiguo. */
export async function lista() {
  let l = []; if (!sinDisco) try { l = await pide('readonly', (a) => a.getAll()); } catch { sinDisco = true; }
  return [...l, ...memoria.values()].sort((a, b) => b.clave - a.clave);
}
export async function guarda(r) { if (!sinDisco) try { await pide('readwrite', (a) => a.put(r)); senal(true); return; } catch { sinDisco = true; } memoria.set(r.clave, r); }
export async function borra(clave) { memoria.delete(clave); if (!sinDisco) try { await pide('readwrite', (a) => a.delete(clave)); } catch { sinDisco = true; } senal((await lista()).length); }

const seguro = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** Un nombre corto a partir del texto: la primera frase o las primeras palabras. */
export const nombra = (texto) => {
  const uno = texto.trim().match(/^[^\n]{1,60}?(?=[.!?](\s|$)|\n|$)/)?.[0]; if (uno) return uno;
  const t = texto.trim().split('\n')[0]; return `${t.slice(0, 56).replace(/\s\S*$/, '')}...`;
};
export const ficha = (r) => ({ clave: r.clave, mio: true, zona: r.zona, dibujo: `mio-${r.clave}`, nombre: seguro(nombra(r.texto)), fotos: r.fotos.map((b) => URL.createObjectURL(b)), texto: seguro(r.texto), crudo: r.texto, tono: r.tono });
/** Pone los de la prueba delante de los de ejemplo y vuelve a contar las zonas. */
export async function suma(tatuajes, zonas) {
  tatuajes.unshift(...(await lista()).map(ficha)); tatuajes.forEach((t, i) => { t.id = i; }); zonas.splice(0, zonas.length, ...cuentaZonas(tatuajes));
}
export { ZONAS };
