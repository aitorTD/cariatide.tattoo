import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { configuracion } from '@/configuracion.ts';
import { NOMBRE, RESUMEN } from '@/sitio.ts';
import '@/estilos/base.css';
import '@/estilos/mirador.css';

const titulo = localFont({ src: '../estilos/fuentes/viaoda-libre.woff2', variable: '--titulo', display: 'swap', weight: '400', adjustFontFallback: 'Times New Roman' });
const texto = localFont({ src: '../estilos/fuentes/ysabeau-office.woff2', variable: '--texto', display: 'swap', weight: '400 700', adjustFontFallback: 'Arial' });

export const metadata: Metadata = {
  metadataBase: new URL(configuracion().sitio),
  title: { default: NOMBRE, template: `%s · ${NOMBRE}` },
  description: RESUMEN,
  robots: configuracion().abierta ? undefined : { index: false, follow: false },
  openGraph: { siteName: NOMBRE, locale: 'es_ES', type: 'website' },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#F1EBDD' };

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${titulo.variable} ${texto.variable}`}>
      <body>{children}</body>
    </html>
  );
}
