import { NOMBRE } from '@/sitio.ts';

export const dynamic = 'force-static';

/** `scope` es toda la web para que «Ver en la web» se abra dentro del panel instalado, con su sesión. */
export const GET = () =>
  Response.json(
    {
      id: '/panel', name: NOMBRE, short_name: 'Cariatide', lang: 'es', start_url: '/panel', scope: '/', display: 'standalone',
      background_color: '#D9BDC2', theme_color: '#D9BDC2',
      icons: [
        { src: '/panel/192.png', sizes: '192x192', type: 'image/png' },
        { src: '/panel/512.png', sizes: '512x512', type: 'image/png' },
        { src: '/panel/512-recorte.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
