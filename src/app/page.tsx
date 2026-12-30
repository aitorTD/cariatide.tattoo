import type { Metadata } from 'next';
import { RESUMEN } from '@/sitio.ts';
import { imagenDe, publicados } from '@/tatuajes/lectura.ts';
import { Cerrada, puedeVer } from '@/web/cerrada.tsx';
import { Mirador } from '@/web/mirador.tsx';

export async function generateMetadata(): Promise<Metadata> {
  if (!(await puedeVer())) return {};
  const primera = (await publicados())[0];
  return { alternates: { canonical: '/' }, openGraph: { description: RESUMEN, url: '/', images: primera ? [imagenDe(primera)] : undefined } };
}

export default async function Inicio() {
  if (!(await puedeVer())) return <Cerrada />;
  return <Mirador fichas={await publicados()} vista={{ v: 'inicio' }} />;
}
