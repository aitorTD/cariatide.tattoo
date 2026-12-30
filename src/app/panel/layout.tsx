import type { Metadata, Viewport } from 'next';
import { NOMBRE } from '@/sitio.ts';
import '@/estilos/panel.css';

export const metadata: Metadata = {
  title: { default: 'Panel', template: `%s · ${NOMBRE}` },
  description: null,
  robots: { index: false, follow: false },
  // El panel se instala en el móvil. La web pública no lleva manifiesto, para que no se instale por error.
  manifest: '/panel/manifest.webmanifest',
  icons: { apple: '/panel/180.png' },
  appleWebApp: { capable: true, title: 'Cariatide', statusBarStyle: 'default' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#D9BDC2' };

export default function Panel({ children }: { children: React.ReactNode }) {
  return children;
}
