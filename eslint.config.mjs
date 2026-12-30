import siguiente from 'eslint-config-next/core-web-vitals';
import tipos from 'eslint-config-next/typescript';

const config = [
  { ignores: ['.next/', 'propuestas/', 'node_modules/', 'next-env.d.ts', '.lighthouseci/', 'playwright-report/', 'test-results/'] },
  ...siguiente,
  ...tipos,
  {
    rules: {
      // Las copias de cada foto ya están hechas al subirla: el servicio de imágenes de Next.js no se usa.
      '@next/next/no-img-element': 'off',
      // La web pública cambia de pantalla con src/motor, no con el enlace de Next.js.
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
];
export default config;
