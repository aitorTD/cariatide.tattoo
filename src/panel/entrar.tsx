'use client';
import { useRef, useState, type FormEvent } from 'react';
import { frase, pide } from './api.ts';

/** Usuario y contraseña. Lo usan la pantalla de entrar y la ventana que sale si caduca la sesión. */
export function FormularioEntrar({ alEntrar }: { alEntrar: () => void }) {
  const usuario = useRef<HTMLInputElement>(null), clave = useRef<HTMLInputElement>(null);
  const [falta, setFalta] = useState(''), [ve, setVe] = useState(false), [ocupado, setOcupado] = useState(false);

  async function entra(e: FormEvent) {
    e.preventDefault();
    if (ocupado) return;
    const u = usuario.current!, c = clave.current!;
    if (!u.value.trim() || !c.value) {
      setFalta('Escribe tu usuario y tu contraseña.');
      return (u.value.trim() ? c : u).focus();
    }
    setFalta(''); setOcupado(true);
    try {
      await pide('POST', '/api/sesion', { usuario: u.value, contrasena: c.value });
      alEntrar();
    } catch (error) {
      setFalta(frase(error)); setOcupado(false);
    }
  }
  return (
    <form className="hoja campos" noValidate onSubmit={entra} method="post">
      <label htmlFor="usuario">Usuario</label>
      <input id="usuario" name="username" ref={usuario} autoComplete="username" autoCapitalize="none" spellCheck={false} />
      <label htmlFor="clave">Contraseña</label>
      <span className="clave">
        <input id="clave" name="password" ref={clave} type={ve ? 'text' : 'password'} autoComplete="current-password" autoCapitalize="none" spellCheck={false} />
        <button type="button" aria-pressed={ve} onClick={() => setVe(!ve)}>{ve ? 'Ocultar' : 'Mostrar'}</button>
      </span>
      <p className="falta" role="alert">{falta}</p>
      <button type="submit" className="papel vino grande" aria-disabled={ocupado ? true : undefined}><span>{ocupado ? 'Entrando...' : 'Entrar'}</span></button>
    </form>
  );
}

/** La pantalla completa. Al entrar se carga otra página, para que el móvil ofrezca guardar la contraseña. */
export const EntrarEnElPanel = () => <FormularioEntrar alEntrar={() => location.replace('/panel')} />;
