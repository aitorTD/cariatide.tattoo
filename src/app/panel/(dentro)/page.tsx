import type { Metadata } from 'next';
import { configuracion } from '@/configuracion.ts';
import { Panel } from '@/panel/panel.tsx';

export const metadata: Metadata = { title: 'Publicar' };

export default function PaginaPublicar() {
  return <Panel inicio="publicar" fotos={configuracion().fotos} />;
}
