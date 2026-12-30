import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { configuracion } from '@/configuracion.ts';
import { imagenDe, publicados } from '@/tatuajes/lectura.ts';
import { nombreDe, resumenDe } from '@/tatuajes/textos.ts';
import { Cerrada, puedeVer } from '@/web/cerrada.tsx';
import { Mirador } from '@/web/mirador.tsx';

type Contexto = { params: Promise<{ codigo: string }> };

// Abierta, cada página se genera en su primera visita y se guarda. Cerrada, depende de quién la pida.
export const generateStaticParams = configuracion().abierta ? async () => [] : undefined;

export async function generateMetadata({ params }: Contexto): Promise<Metadata> {
  const { codigo } = await params;
  if (!(await puedeVer())) return {};
  const ficha = (await publicados()).find((f) => f.codigo === codigo);
  if (!ficha) return {};
  const [title, description] = [nombreDe(ficha.descripcion), resumenDe(ficha.descripcion)];
  return { title, description, alternates: { canonical: `/tatuajes/${codigo}` }, openGraph: { title, description, url: `/tatuajes/${codigo}`, images: [imagenDe(ficha)] } };
}

export default async function Tatuaje({ params }: Contexto) {
  const { codigo } = await params;
  if (!(await puedeVer())) return <Cerrada />;
  const fichas = await publicados();
  const ficha = fichas.find((f) => f.codigo === codigo);
  if (!ficha) notFound();
  return <Mirador fichas={fichas} vista={{ v: 'cerca', ficha }} />;
}
