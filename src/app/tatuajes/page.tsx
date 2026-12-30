import type { Metadata } from 'next';
import { publicados } from '@/tatuajes/lectura.ts';
import { Cerrada, puedeVer } from '@/web/cerrada.tsx';
import { Mirador } from '@/web/mirador.tsx';

export const metadata: Metadata = { title: 'Todos los tatuajes', description: 'Todos los tatuajes de Cariatide Tattoo, por zonas del cuerpo.', alternates: { canonical: '/tatuajes' } };

export default async function Galeria() {
  if (!(await puedeVer())) return <Cerrada />;
  return <Mirador fichas={await publicados()} vista={{ v: 'lejos' }} />;
}
