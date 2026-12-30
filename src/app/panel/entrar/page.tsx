import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { haEntrado } from '@/acceso/pagina.ts';
import { EntrarEnElPanel } from '@/panel/entrar.tsx';
import { Escena } from '@/panel/escena.tsx';
import { Rotulo } from '@/web/cielo.tsx';

export const metadata: Metadata = { title: 'Entrar' };

export default async function Entrar() {
  if (await haEntrado()) redirect('/panel');
  return (
    <Escena v="entrar">
      <main>
        <section id="entrar">
          <div className="nombre"><Rotulo /></div>
          <h1 className="oculto">Entrar en el panel</h1>
          <EntrarEnElPanel />
        </section>
      </main>
    </Escena>
  );
}
