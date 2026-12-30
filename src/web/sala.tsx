import { NOMBRE } from '@/sitio.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { nombreDe, partes } from '@/tatuajes/textos.ts';
import { cuentaZonas, zonaDe } from '@/tatuajes/zonas.ts';
import { urlFoto } from '@/almacen/direccion.ts';
import { configuracion } from '@/configuracion.ts';
import { Foto } from './foto.tsx';
import { Atras, Baja, Cerrar, Lupa, Pared, Sigue } from './iconos.tsx';
import { HUECO } from './medidas.ts';

/**
 * Los tatuajes, de uno en uno (cerca) o todos juntos (lejos). El servidor escribe el que se pide, con enlaces
 * que funcionan solos; cuando llega la lista, src/motor/visor.ts pone los demás alrededor.
 */
export function Sala({ fichas, modo, ficha }: { fichas: readonly Ficha[]; modo: 'inicio' | 'cerca' | 'lejos'; ficha?: Ficha }) {
  const zonas = cuentaZonas(fichas);
  const i = ficha ? fichas.indexOf(ficha) : -1;
  const [antes, despues] = [fichas[i - 1], fichas[i + 1]];
  const { titulo, parrafos } = partes(ficha?.descripcion ?? '');
  const zona = zonaDe(ficha?.zona ?? '');
  const cuenta = `${i + 1} de ${fichas.length}`;
  const enZona = (z: string) => (ficha ? `/tatuajes/${(z ? fichas.find((f) => f.zona === z) : fichas[0])!.codigo}` : '/tatuajes') + (z ? `?z=${z}` : '');
  return (
    <div id="sala" data-modo={modo === 'lejos' ? 'lejos' : 'cerca'} hidden={modo === 'inicio'}>
      <h1 className="oculto" id="rotulo" hidden={modo !== 'lejos'}>Todos los tatuajes</h1>
      <div className="alto">
        <a id="volver" href="/" aria-label="Volver"><Atras /></a>
        <a className="marca" href="/" aria-label={`${NOMBRE}, inicio`}><i className="mascara m-cariatide" /></a>
        <span className="elige" hidden={!zonas.length}><label className="oculto" htmlFor="zona">Zona del cuerpo</label><select id="zona" defaultValue=""><option value="">Todas las zonas</option>{zonas.map((z) => <option key={z.id} value={z.id}>{z.nombre} ({z.n})</option>)}</select><Baja /></span>
        <a className="cambia" id="cambia" href="/tatuajes" aria-label="Ver todos juntos"><Pared /><span>Ver todos</span></a>
      </div>
      <nav id="zonas" aria-label="Zonas del cuerpo">
        {modo !== 'inicio' && zonas.length > 0 && [{ id: '', nombre: 'Todos', n: fichas.length }, ...zonas].map((z) => (
          <a key={z.id} href={enZona(z.id)} aria-current={z.id ? undefined : 'true'}>{z.nombre}<span>{z.n}</span></a>
        ))}
      </nav>
      <form id="busca" role="search" action="/tatuajes"><label className="oculto" htmlFor="q">Buscar por palabra</label><Lupa /><input id="q" name="q" type="search" placeholder="Luna, rosa, pez..." autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search" /></form>
      <div id="cerca">
        <div id="escena" tabIndex={-1} aria-label="Tatuajes">
          {ficha && (
            <section>
              <button type="button" className="pieza" data-id={ficha.codigo} aria-label="Ver la foto a pantalla completa" style={{ '--r': ficha.fotos[0]!.ancho / ficha.fotos[0]!.alto }}>
                <Foto ficha={ficha} sizes={HUECO} recorte={false} pronto />
              </button>
            </section>
          )}
        </div>
        <div id="dice">
          <div className="hoja" id="hoja">
            {ficha && (
              <>
                <div className="titulo"><h1 className={titulo ? 'rotulo' : 'oculto'}>{titulo || nombreDe(ficha.descripcion)}</h1><span className="cuenta" aria-hidden="true">{cuenta}</span></div>
                {parrafos.length > 0 && <div className="texto">{parrafos.map((p, k) => <p key={k}>{p}</p>)}</div>}
                {zona && zonas.find((z) => z.id === zona.id)!.n > 1 && <a className="enlace" href={`/tatuajes/${ficha.codigo}?z=${zona.id}`}>Ver más en {zona.en}</a>}
                <div className="pasa" role="group" aria-label="Pasar">
                  {antes ? <a href={`/tatuajes/${antes.codigo}`} aria-label="Tatuaje anterior"><Atras /></a> : <button type="button" disabled aria-label="Tatuaje anterior"><Atras /></button>}
                  <output>{cuenta}</output>
                  {despues ? <a href={`/tatuajes/${despues.codigo}`} aria-label="Tatuaje siguiente"><Sigue /></a> : <button type="button" disabled aria-label="Tatuaje siguiente"><Sigue /></button>}
                </div>
              </>
            )}
          </div>
          <div className="otras" id="otras">
            {ficha && ficha.fotos.length > 1 && ficha.fotos.map((f, k) => (
              <button key={f.nombre} type="button" data-f={k} aria-label={`Foto ${k + 1} de ${ficha.fotos.length}`} aria-current={k ? undefined : 'true'}><img src={urlFoto(configuracion().fotos, f.nombre, '200.webp')} alt="" width={200} height={267} /></button>
            ))}
          </div>
        </div>
      </div>
      <p id="nada" role="status" />
      <div id="cinta" className="cinta" />
      <noscript>
        <ul>{modo === 'lejos' && fichas.map((f) => <li key={f.codigo}><a href={`/tatuajes/${f.codigo}`}>{nombreDe(f.descripcion)}</a></li>)}</ul>
      </noscript>
      <dialog id="lupa" aria-label="Foto a pantalla completa"><div className="mesa" /><button type="button" aria-label="Cerrar la foto"><Cerrar /></button></dialog>
    </div>
  );
}
