import { INSTAGRAM, NOMBRE } from '@/sitio.ts';
import { Cielo, Corona, Rotulo, Suelo } from './cielo.tsx';

const Pagina = ({ noche = false, children }: { noche?: boolean; children: React.ReactNode }) => (
  <div id="web" className={noche ? 'entra oscura noche' : 'entra'} data-v="inicio">
    <Cielo />
    <main className="suelta">{children}</main>
    <Suelo />
  </div>
);
const Instagram = ({ clase = 'papel vino' }) => <a className={clase} href={INSTAGRAM} target="_blank" rel="noopener">Ver en Instagram</a>;

/** Todavía no hay ningún tatuaje. */
export const Vacia = () => (
  <Pagina>
    <h1 aria-label={NOMBRE}><Rotulo /></h1>
    <div className="dicho"><h2>Aquí irán los tatuajes.</h2><Instagram /></div>
  </Pagina>
);

/** Lo que ve un visitante mientras la web está cerrada. */
export const Cerrada = () => (
  <Pagina>
    <h1 aria-label={NOMBRE}><Rotulo /></h1>
    <div className="dicho"><Instagram /></div>
  </Pagina>
);

export const NoExiste = () => (
  <Pagina noche>
    <Corona />
    <div className="dicho"><h1>Esta página no existe.</h1><p>Puede que el tatuaje ya no esté.</p><a className="papel vino" href="/tatuajes">Ver los tatuajes</a></div>
  </Pagina>
);
