'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { calma, suave } from '@/motor/util.ts';
import { FormularioEntrar } from './entrar.tsx';

const abre = (d: HTMLDialogElement) => {
  d.showModal();
  if (!calma()) d.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: suave });
};

type Duda = { titulo: string; texto: string; si: string; no: string };

/** Una pregunta con dos respuestas. Devuelve null si se cierra sin elegir. */
export function usePregunta() {
  const [duda, setDuda] = useState<Duda | null>(null);
  const caja = useRef<HTMLDialogElement>(null), responde = useRef<(r: boolean | null) => void>(() => {}), respuesta = useRef<boolean | null>(null);
  const pregunta = useCallback((titulo: string, texto: string, si: string, no: string) => new Promise<boolean | null>((ok) => {
    responde.current = ok; respuesta.current = null;
    setDuda({ titulo, texto, si, no });
  }), []);
  useEffect(() => { if (duda && !caja.current!.open) abre(caja.current!); }, [duda]);
  const elige = (r: boolean) => { respuesta.current = r; caja.current!.close(); };
  const ventana = (
    <dialog id="pregunta" ref={caja} aria-labelledby="duda" onClick={(e) => { if (e.target === caja.current) caja.current.close(); }} onClose={() => { setDuda(null); responde.current(respuesta.current); }}>
      <h2 id="duda">{duda?.titulo}</h2>
      <p>{duda?.texto}</p>
      <div><button type="button" className="papel vino" onClick={() => elige(true)}>{duda?.si}</button><button type="button" className="papel" autoFocus onClick={() => elige(false)}>{duda?.no}</button></div>
    </dialog>
  );
  return { pregunta, ventana };
}

/** Si caduca la sesión, pide la contraseña encima de la pantalla. Las fotos y el texto siguen debajo. */
export function useVolverAEntrar() {
  const [pide, setPide] = useState(false);
  const caja = useRef<HTMLDialogElement>(null), responde = useRef<(r: boolean) => void>(() => {}), hecho = useRef(false), espera = useRef<Promise<boolean>>(null);
  const entra = useCallback(() => (espera.current ??= new Promise<boolean>((ok) => { responde.current = ok; hecho.current = false; setPide(true); })), []);
  useEffect(() => { if (pide && !caja.current!.open) abre(caja.current!); }, [pide]);
  const ventana = (
    <dialog id="vuelve" ref={caja} aria-labelledby="otra-vez" onClose={() => { setPide(false); espera.current = null; responde.current(hecho.current); }}>
      <h2 id="otra-vez">Entra otra vez</h2>
      <p>Ha pasado mucho tiempo. Lo que tenías sigue aquí.</p>
      {pide && <FormularioEntrar alEntrar={() => { hecho.current = true; caja.current!.close(); }} />}
    </dialog>
  );
  return { entra, ventana };
}

/** Un aviso corto. Se quita solo o al tocar cualquier sitio. */
export function useAviso() {
  const [texto, setTexto] = useState('');
  const caja = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!texto) return;
    if (!calma()) caja.current!.animate([{ transform: 'translateY(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: suave });
    const quita = () => setTexto(''), t = setTimeout(quita, 4200);
    addEventListener('pointerdown', quita);
    return () => { clearTimeout(t); removeEventListener('pointerdown', quita); };
  }, [texto]);
  return { avisa: setTexto, ventana: <p id="aviso" role="status" ref={caja}>{texto}</p> };
}
