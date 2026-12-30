import type { Metadata } from 'next';
import { configuracion } from '@/configuracion.ts';
import { Panel } from '@/panel/panel.tsx';

export const metadata: Metadata = { title: 'Mis tatuajes' };

export default async function PaginaMisTatuajes({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const { t } = await searchParams;
  return <Panel inicio="mis" abierto={typeof t === 'string' ? t : undefined} fotos={configuracion().fotos} />;
}
