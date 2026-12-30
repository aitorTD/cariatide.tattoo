/*
 * Sube los tatuajes antiguos a partir de la copia de datos de Instagram. Abre una página en este ordenador para
 * revisar cada publicación: quitar las que no son tatuajes, arreglar el texto y elegir la zona.
 *   node --env-file=.env.vercel scripts/cargar-antiguos.ts ruta/a/la/copia
 * Se puede cerrar y seguir otro día: lo revisado queda en copias/antiguos.json y lo subido no se repite.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer, type IncomingMessage } from 'node:http';
import { almacen } from '../src/almacen/index.ts';
import { ErrorApi } from '../src/errores.ts';
import { LIMITES } from '../src/tatuajes/limites.ts';
import { crear, fotosDelMes, subirFoto } from '../src/tatuajes/servicio.ts';
import { ZONAS } from '../src/tatuajes/zonas.ts';
import { leePublicaciones, type Publicacion } from './instagram.ts';

/** Fotos que se dejan libres cada mes para que ella pueda seguir publicando. */
const RESERVA = 50;
const PUERTO = 4321, ESTADO = 'copias/antiguos.json', AQUI = `http://localhost:${PUERTO}`;

type Revision = { sube: boolean; texto: string; zona: string };
const carpeta = process.argv[2];
if (!carpeta) throw new Error('Falta la carpeta: node --env-file=.env.vercel scripts/cargar-antiguos.ts ruta/a/la/copia');

const publicaciones = await leePublicaciones(carpeta), a = almacen();
const revisado: Record<string, Revision> = JSON.parse(await readFile(ESTADO, 'utf8').catch(() => '{}'));
const ver = (p: Publicacion): Revision => revisado[p.id] ?? { sube: true, texto: p.texto, zona: '' };
const subidos = new Set((await a.leerFichas()).map((f) => f.id));
await mkdir('copias', { recursive: true });

async function* sube() {
  const faltan = publicaciones.filter((p) => ver(p).sube && ver(p).texto.trim() && !subidos.has(p.id));
  let hechos = 0;
  for (const p of faltan) {
    const fotos = p.fotos.slice(0, LIMITES.fotos), r = ver(p);
    if (fotosDelMes(await a.leerFichas()) + fotos.length > LIMITES.fotosAlMes - RESERVA) {
      yield `Este mes no se suben más: quedan ${RESERVA} fotos libres para ella. Vuelve a abrir este programa el mes que viene.`;
      break;
    }
    try {
      const nombres: string[] = [];
      for (const f of fotos) nombres.push((await subirFoto(a, await readFile(f), 'carga')).nombre);
      await crear(a, { id: p.id, descripcion: r.texto, zona: r.zona, fotos: nombres }, 'carga', { fecha: p.fecha });
      subidos.add(p.id);
      yield `${++hechos} de ${faltan.length}: ${r.texto.split('\n')[0]!.slice(0, 60)}`;
    } catch (e) {
      yield `No se ha podido subir la del ${p.fecha.slice(0, 10)}: ${(e as Error).message}`;
      if (!(e instanceof ErrorApi)) break;
    }
  }
  yield `Subidos ${hechos}. Para que la web los enseñe, vuelve a desplegar en Vercel: Deployments > Redeploy.`;
}

const seguro = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const pagina = () => `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Tatuajes antiguos</title>
<style>body{font:17px/1.4 system-ui;margin:0 auto;padding:20px;max-width:1100px;background:#F1EBDD;color:#35162A}ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}li{background:#FAF7F5;padding:14px;display:grid;gap:10px;align-content:start}li.no{opacity:.45}img{height:200px;max-width:100%;object-fit:cover}.f{display:flex;gap:6px;overflow:auto}textarea{font:inherit;width:100%;box-sizing:border-box}label{display:flex;gap:8px;align-items:center;min-height:32px}header{position:sticky;top:0;background:#F1EBDD;padding:10px 0;z-index:1}button,select{font:inherit;padding:8px 14px}pre{white-space:pre-wrap;background:#fff;padding:12px;max-height:240px;overflow:auto}pre:empty{display:none}</style>
<h1>Tatuajes antiguos</h1><p>Quita la marca a lo que no sea un tatuaje, repasa el texto y elige la zona. Se guarda solo. Revisa que ningún texto lleve nombres de clientes.</p>
<header><button id="sube">Subir los marcados</button> <span id="n"></span><pre id="dice"></pre></header><ul>${publicaciones.map((p, i) => {
  const r = ver(p), hecho = subidos.has(p.id);
  return `<li data-id="${p.id}"${r.sube ? '' : ' class="no"'}>${hecho ? '<b>Ya está subido</b>' : `<label><input type="checkbox"${r.sube ? ' checked' : ''}> Es un tatuaje</label>`}<div class="f">${p.fotos.map((_, k) => `<img loading="lazy" src="/foto/${i}/${k}" alt="">`).join('')}</div>${p.fotos.length > LIMITES.fotos ? `<small>Se suben las ${LIMITES.fotos} primeras.</small>` : ''}<small>${p.fecha.slice(0, 10)}</small>${hecho ? `<p>${seguro(r.texto)}</p>` : `<textarea rows="4" maxlength="${LIMITES.descripcion}" aria-label="Texto">${seguro(r.texto)}</textarea><select aria-label="Zona"><option value="">Zona sin elegir</option>${ZONAS.map((z) => `<option value="${z.id}"${z.id === r.zona ? ' selected' : ''}>${z.nombre}</option>`).join('')}</select>`}</li>`;
}).join('')}</ul>
<script type="module">
const cuenta=()=>{const l=[...document.querySelectorAll('li')].filter(e=>e.querySelector('input')?.checked),m=l.filter(e=>!e.querySelector('textarea').value.trim()).length;document.querySelector('#n').textContent=l.length+' para subir'+(m?'. A '+m+' les falta el texto y no se subirán.':'')};cuenta();
addEventListener('input',async e=>{const l=e.target.closest('li'),d={id:l.dataset.id,sube:l.querySelector('input').checked,texto:l.querySelector('textarea').value,zona:l.querySelector('select').value};l.classList.toggle('no',!d.sube);cuenta();await fetch('/estado',{method:'POST',body:JSON.stringify(d)})});
document.querySelector('#sube').onclick=async e=>{e.target.disabled=true;const p=document.querySelector('#dice'),r=(await fetch('/sube',{method:'POST'})).body.pipeThrough(new TextDecoderStream()).getReader();for(;;){const{done,value}=await r.read();if(done)break;p.textContent+=value;p.scrollTop=1e9}e.target.disabled=false};
</script></html>`;

const cuerpo = async (p: IncomingMessage) => { let s = ''; for await (const x of p) s += x; return s; };
let subiendo = false, guardando = Promise.resolve();
createServer(async (p, r) => {
  try {
    // Solo responde a la página que abre este programa.
    if (p.headers.host !== `localhost:${PUERTO}` || (p.method === 'POST' && p.headers.origin !== AQUI)) return void r.writeHead(403).end();
    if (p.method === 'GET' && p.url === '/') return void r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(pagina());
    const foto = /^\/foto\/(\d+)\/(\d+)$/.exec(p.url ?? ''), ruta = foto && publicaciones[Number(foto[1])]?.fotos[Number(foto[2])];
    if (ruta) return void r.writeHead(200, { 'Cache-Control': 'max-age=3600' }).end(await readFile(ruta));
    if (p.method === 'POST' && p.url === '/estado') {
      const { id, sube: s, texto, zona } = JSON.parse(await cuerpo(p)) as Revision & { id: string };
      revisado[id] = { sube: s, texto, zona };
      guardando = guardando.then(() => writeFile(ESTADO, JSON.stringify(revisado, null, 1)));
      await guardando;
      return void r.writeHead(204).end();
    }
    if (p.method === 'POST' && p.url === '/sube' && !subiendo) {
      subiendo = true;
      r.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      try { for await (const linea of sube()) { console.log(linea); r.write(`${linea}\n`); } } finally { subiendo = false; r.end(); }
      return;
    }
    r.writeHead(404).end();
  } catch (e) {
    console.error(e);
    if (!r.writableEnded) r.end();
  }
}).listen(PUERTO, 'localhost', () => console.log(`${publicaciones.length} publicaciones con fotos. Ábrelas en ${AQUI}\nPara terminar, Ctrl + C.`));
