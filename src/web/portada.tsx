import type { CSSProperties } from 'react';
import { CUENTA, INSTAGRAM, NOMBRE } from '@/sitio.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { nombreDe, partes } from '@/tatuajes/textos.ts';
import { cuentaZonas } from '@/tatuajes/zonas.ts';
import { Brotes, Corona, Rotulo } from './cielo.tsx';
import { Foto } from './foto.tsx';

/** Sitio de cada foto en «Lo último»: ancho, margen y salto, en vertical y en apaisado (mayúsculas). */
const SITIOS: CSSProperties[] = [
  { '--a': '70vw', '--x': 'var(--mx)', '--y': '26px', '--p': '34vw', '--A': '32vw', '--X': 'var(--mx)', '--Y': '3vw', '--P': '19vw' },
  { '--a': '56vw', '--x': '44vw', '--y': '13vw', '--p': '-26vw', '--A': '24vw', '--X': '52vw', '--Y': '-27vw' },
  { '--a': '82vw', '--x': '0vw', '--y': '12vw', '--p': '8vw', '--A': '37vw', '--X': '63vw', '--Y': '2vw', '--P': '-6vw' },
  { '--a': '58vw', '--x': '38vw', '--y': '12vw', '--p': '-24vw', '--A': '25vw', '--X': '9vw', '--Y': '-50vw', '--P': '12vw' },
  { '--a': '72vw', '--x': '0vw', '--y': '12vw', '--p': '32vw', '--A': '26vw', '--X': '35.5vw', '--Y': '-11vw', '--P': '15vw' },
];

const verDe = (f: Ficha, z = '') => `/tatuajes/${f.codigo}${z ? `?z=${z}` : ''}`;

/** Mide lo mismo con 14 tatuajes que con 2.000. Cada parte desaparece si no hay con qué llenarla. */
export function Portada({ fichas, oculta }: { fichas: readonly Ficha[]; oculta: boolean }) {
  const [primera, ...resto] = fichas;
  if (!primera) return null;
  const ultimos = resto.slice(0, SITIOS.length);
  const zonas = cuentaZonas(fichas);
  const vistas = new Set([primera, ...ultimos]);
  // La historia: un texto largo, mejor con varias fotos y mejor si no ha salido ya.
  const conTexto = fichas.filter((f) => partes(f.descripcion).parrafos.join('').length > 40);
  const historia = conTexto.find((f) => f.fotos.length > 1 && !vistas.has(f)) ?? conTexto.find((f) => !vistas.has(f)) ?? conTexto.find((f) => f !== primera) ?? conTexto[0];
  if (historia) vistas.add(historia);
  // Las siete con más tatuajes, y cada una con una foto que no haya salido ya.
  const columnas = zonas.length < 3 ? [] : [...zonas].sort((a, b) => b.n - a.n).slice(0, 7).map((z) => {
    const suyos = fichas.filter((f) => f.zona === z.id);
    return { ...z, ficha: suyos.find((f) => !vistas.has(f)) ?? suyos[0]! };
  }).sort((a, b) => zonas.findIndex((z) => z.id === a.id) - zonas.findIndex((z) => z.id === b.id));
  const nombres = new Map<string, Ficha>();
  for (const f of fichas) {
    const n = nombreDe(f.descripcion);
    if (n.length <= 32 && !nombres.has(n) && nombres.size < 24) nombres.set(n, f);
  }

  return (
    <div id="inicio" hidden={oculta}>
      <section className="portada">
        <h1 aria-label={NOMBRE}><Rotulo /></h1>
        <div className="primera">
          <a id="primera" href={verDe(primera)} data-id={primera.codigo}><Foto ficha={primera} sizes="(min-aspect-ratio:5/4) 58vh, 64vw" pronto={!oculta} /></a>
          <a className="papel vino" href={verDe(primera)} data-de="primera">Ver los tatuajes</a>
        </div>
      </section>

      {ultimos.length > 0 && (
        <section className="ultimo">
          <h2>Lo último</h2>
          <ol className="camino">
            {ultimos.map((f, i) => (
              <li key={f.codigo} style={SITIOS[i]}>
                <a href={verDe(f)} data-id={f.codigo}><Foto ficha={f} sizes="(min-aspect-ratio:5/4) 34vw, 78vw" /><span className="papel">{nombreDe(f.descripcion)}</span></a>
              </li>
            ))}
            {fichas.length > 3 && <li className="fin-c"><a className="papel vino" href="/tatuajes">Ver los {fichas.length}</a></li>}
          </ol>
        </section>
      )}

      {columnas.length > 0 && (
        <section className="zonas">
          <h2>{zonas[0]!.id === 'hombro' && zonas.at(-1)!.id === 'tobillo' ? 'Del hombro al tobillo' : 'Por zonas del cuerpo'}</h2>
          <div className="porche" tabIndex={-1}><div>
            <svg className="techo" viewBox="0 0 1000 148" aria-hidden="true"><path d="M20 84L468 6L486 20L512 17L530 38L522 50L556 66L640 62L700 78L742 74L760 92L812 90L830 100H980V138H20Z" /><g className="hueco"><path d="M96 82L452 21L468 36L480 58L510 71L532 82Z" /></g></svg>
            <i className="greca" aria-hidden="true" />
            <ul id="columnas">
              {columnas.map(({ id, nombre, n, ficha }) => (
                <li key={id}><a href={verDe(ficha, id)} data-id={ficha.codigo}><Foto ficha={ficha} sizes="(min-aspect-ratio:5/4) 38vh, 240px" /><b>{nombre}</b><small>{n}</small></a></li>
              ))}
            </ul>
          </div></div>
        </section>
      )}

      {historia && (
        <section className="historia">
          <div className="fotos">
            {historia.fotos.slice(0, 2).map((f, i) => (
              <a key={f.nombre} href={verDe(historia)} {...(i ? { tabIndex: -1, 'aria-hidden': true } : { 'data-id': historia.codigo })}><Foto ficha={historia} n={i} sizes={i ? '30vw' : '(min-aspect-ratio:5/4) 36vw, 62vw'} /></a>
            ))}
          </div>
          <div className="hoja">
            <i className="greca" aria-hidden="true" />
            <h2>{partes(historia.descripcion).titulo || nombreDe(historia.descripcion)}</h2>
            {partes(historia.descripcion).parrafos.slice(0, 3).map((p, i) => <p key={i}>{p}</p>)}
            <p><a className="enlace" href={verDe(historia)} data-de="historia">Ver este tatuaje</a></p>
          </div>
        </section>
      )}

      {fichas.length >= 8 && (
        <section className="indice">
          <Corona />
          <h2>Busca un dibujo</h2>
          <form role="search" action="/tatuajes">
            <label className="oculto" htmlFor="q0">Buscar por palabra</label>
            <input id="q0" name="q" type="search" placeholder="Luna, rosa, pez..." autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="search" />
            <button type="submit">Buscar</button>
          </form>
          <p id="nombres">{[...nombres].map(([n, f], i) => <span key={f.codigo}>{i ? ', ' : ''}<a href={verDe(f)}>{n}</a></span>)}{nombres.size ? '.' : ''}</p>
        </section>
      )}

      <section className="ella">
        <i className="mascara m-figura" aria-hidden="true" />
        <div>
          <h2>Una cariátide es una columna con forma de mujer.</h2>
          <p>Las originales de la Acrópolis se guardan hoy en museos: cinco en Atenas y una en Londres.</p>
          <p className="accion"><a className="papel" href="/tatuajes">Verlos todos juntos</a></p>
        </div>
      </section>

      <footer className="fin">
        <Brotes />
        <h2><a href={INSTAGRAM} target="_blank" rel="noopener">{CUENTA}</a></h2>
        <p className="accion"><a className="papel" href={INSTAGRAM} target="_blank" rel="noopener">Abrir Instagram</a></p>
      </footer>
    </div>
  );
}
