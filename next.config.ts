import type { NextConfig } from 'next';
import { configuracion } from './src/configuracion.ts';

const NO_RECOGER = { key: 'X-Robots-Tag', value: 'noindex, nofollow' };
const { abierta } = configuracion();

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Las direcciones con barra final las corrige Next.js; no hace falta nada más.
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          ...(abierta ? [] : [NO_RECOGER]),
        ],
      },
      { source: '/panel/:ruta*', headers: [NO_RECOGER] },
      { source: '/api/:ruta*', headers: [NO_RECOGER] },
    ];
  },
};
export default config;
