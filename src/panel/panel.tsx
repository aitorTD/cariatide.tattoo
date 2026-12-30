'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { NOMBRE } from '@/sitio.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { Ojo, Pared, Publicar } from '@/web/iconos.tsx';
import { frase, pide as pideApi } from './api.ts';
import { Escena, HORAS, transita } from './escena.tsx';
import { FichaEditar } from './ficha-editar.tsx';
import { borradorVacio, FormularioPublicar, type Borrador } from './formulario-publicar.tsx';
import { MisTatuajes } from './mis-tatuajes.tsx';
import { Publicado } from './publicado.tsx';
import { useAviso, usePregunta, useVolverAEntrar } from './ventanas.tsx';

/** Dónde está ella: publicando, en su lista o corrigiendo uno. */
type Sitio = { v: 'publicar' | 'mis' } | { v: 'corregir'; id: string };
const RUTAS = { publicar: '/panel', mis: '/panel/tatuajes' };
const TITULOS = { publicar: 'Publicar', listo: 'Publicado', mis: 'Mis tatuajes', corregir: 'Corregir' };
const enTatuajes = (id?: string | null): Sitio => (id ? { v: 'corregir', id } : { v: 'mis' });
const lee = (): Sitio => (location.pathname.startsWith(RUTAS.mis) ? enTatuajes(new URLSearchParams(location.search).get('t')) : { v: 'publicar' });

/** Todo el panel. Cambiar de pantalla no pide otra página, así que lo que haya a medias no se pierde. */
export function Panel({ inicio, abierto, fotos: base }: { inicio: 'publicar' | 'mis'; abierto?: string; fotos: string }) {
  const [sitio, setSitio] = useState<Sitio>(inicio === 'mis' ? enTatuajes(abierto) : { v: inicio });
  const [borrador, setBorrador] = useState(borradorVacio);
  // El envío lee lo último aunque no se haya pintado: puede empezar mientras se prepara una foto.
  const ultimo = useRef(borrador);
  const cambia = useCallback((f: (b: Borrador) => Borrador) => { ultimo.current = f(ultimo.current); setBorrador(ultimo.current); }, []);
  const [publicado, setPublicado] = useState<{ ficha: Ficha; borrador: Borrador } | null>(null);
  const [avance, setAvance] = useState<number | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [fichas, setFichas] = useState<Ficha[] | null>(null), [fallo, setFallo] = useState('');
  const { avisa, ventana: aviso } = useAviso(), { pregunta, ventana: duda } = usePregunta(), { entra, ventana: vuelve } = useVolverAEntrar();
  const pide = useCallback(<T,>(metodo: string, ruta: string, cuerpo?: Blob | object) => pideApi<T>(metodo, ruta, cuerpo, entra), [entra]);

  const pantalla = sitio.v === 'publicar' && publicado ? 'listo' : sitio.v;
  const abierta = sitio.v === 'corregir' ? fichas?.find((f) => f.id === sitio.id) : undefined;

  const carga = useCallback(() => pide<{ tatuajes: Ficha[] }>('GET', '/api/tatuajes').then(
    ({ tatuajes }) => { setFichas(tatuajes); setFallo(''); },
    (e: unknown) => setFallo(frase(e)),
  ), [pide]);

  /* ---------- Cambiar de pantalla ---------- */
  const primera = useRef(true);
  useEffect(() => {
    document.title = `${TITULOS[pantalla]} · ${NOMBRE}`;
    if (primera.current) { primera.current = false; return; }
    scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector<HTMLElement>('main > section:not([hidden]) h1')?.focus({ preventScroll: true });
  }, [pantalla]);
  const enLista = sitio.v !== 'publicar';
  useEffect(() => { if (enLista) void carga(); }, [enLista, carga]);
  useEffect(() => {
    const vuelve = () => {
      // Con una pregunta abierta, «atrás» solo la cierra.
      for (const d of document.querySelectorAll<HTMLDialogElement>('dialog[open]')) d.close();
      transita(() => { setSitio(lee()); setPublicado(null); });
    };
    history.scrollRestoration = 'manual';
    addEventListener('popstate', vuelve);
    return () => removeEventListener('popstate', vuelve);
  }, []);
  /** Se conserva el estado que pone Next.js: así no pide otra página al cambiar la dirección. */
  const ve = useCallback((n: Sitio, desde?: HTMLElement | null) => {
    history.pushState({ ...history.state, dentro: true }, '', n.v === 'corregir' ? `${RUTAS.mis}?t=${n.id}` : RUTAS[n.v]);
    transita(() => { setSitio(n); setPublicado(null); }, desde);
  }, []);
  const abre = useCallback((id: string, mini: HTMLElement) => ve({ v: 'corregir', id }, mini), [ve]);
  const alaLista = (texto = '') => {
    avisa(texto);
    if (history.state?.dentro) return history.back();
    history.replaceState(history.state, '', RUTAS.mis);
    transita(() => setSitio({ v: 'mis' }));
  };

  /* ---------- Publicar y deshacer ---------- */
  function alPublicar(ficha: Ficha) {
    transita(() => { setPublicado({ ficha, borrador: ultimo.current }); cambia(borradorVacio); setAvance(null); });
  }
  async function deshacer() {
    if (!publicado) return;
    setOcupado(true);
    try {
      await pide('DELETE', `/api/tatuajes/${publicado.ficha.id}`);
      // El formulario vuelve como estaba. Las fotos se han borrado del almacén: hay que subirlas otra vez.
      const { borrador: b } = publicado;
      transita(() => { setPublicado(null); cambia(() => ({ ...b, id: crypto.randomUUID(), fotos: b.fotos.map((f) => ({ ...f, nombre: undefined })) })); });
      avisa('Deshecho. Ya no está en la web.');
    } catch (e) { avisa(frase(e)); } finally { setOcupado(false); }
  }

  async function sal() {
    try { await pide('DELETE', '/api/sesion'); location.replace('/panel/entrar'); } catch (e) { avisa(frase(e)); }
  }

  const enlace = (v: 'publicar' | 'mis') => ({
    href: RUTAS[v],
    'aria-current': (v === 'mis' ? enLista : pantalla === 'publicar') ? ('page' as const) : undefined,
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (avance === null && pantalla !== v) ve({ v });
    },
  });

  return (
    <Escena v={pantalla} hora={avance === null ? HORAS[pantalla] : HORAS.publicar + avance} sube={avance !== null}>
      <main>
        <FormularioPublicar oculto={pantalla !== 'publicar'} borrador={borrador} actual={() => ultimo.current} cambia={cambia} pide={pide} alAvanzar={setAvance} alPublicar={alPublicar} />
        {pantalla === 'listo' && publicado && (
          <Publicado ficha={publicado.ficha} foto={publicado.borrador.fotos[0]!.url!} ocupado={ocupado} alDeshacer={deshacer} alSeguir={() => transita(() => setPublicado(null))} />
        )}
        <MisTatuajes oculto={sitio.v !== 'mis'} fichas={fichas} fallo={fallo} base={base} alAbrir={abre} alSalir={sal} alReintentar={carga} />
        {sitio.v === 'corregir' && (abierta ? (
          <FichaEditar
            key={abierta.id} ficha={abierta} base={base} pregunta={pregunta} alVolver={alaLista}
            guarda={async (descripcion, zona) => {
              const { tatuaje } = await pide<{ tatuaje: Ficha }>('PATCH', `/api/tatuajes/${abierta.id}`, { descripcion, zona });
              setFichas((l) => l!.map((f) => (f.id === tatuaje.id ? tatuaje : f)));
            }}
            borra={async () => {
              try { await pide('DELETE', `/api/tatuajes/${abierta.id}`); } catch (e) { void carga(); throw e; }
              setFichas((l) => l!.filter((f) => f.id !== abierta.id));
            }}
          />
        ) : (
          <section id="ficha"><h1 tabIndex={-1}>{fichas ? 'Este tatuaje ya no existe.' : 'Cargando...'}</h1>{(fichas || fallo) && <p><button type="button" className="papel" onClick={() => alaLista()}>Mis tatuajes</button></p>}</section>
        ))}
      </main>
      <nav id="barra" aria-label="Panel">
        <a {...enlace('publicar')}><Publicar /><span>Publicar</span></a>
        <a {...enlace('mis')}><Pared /><span>Mis tatuajes</span></a>
        <a href="/"><Ojo /><span>Ver la web</span></a>
      </nav>
      {aviso}{duda}{vuelve}
      <noscript><p className="sin">El panel necesita JavaScript para funcionar.</p></noscript>
    </Escena>
  );
}
