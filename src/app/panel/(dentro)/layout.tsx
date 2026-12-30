import { redirect } from 'next/navigation';
import { haEntrado } from '@/acceso/pagina.ts';

/** Todo lo que cuelga de aquí exige haber entrado. */
export default async function Dentro({ children }: { children: React.ReactNode }) {
  if (!(await haEntrado())) redirect('/panel/entrar');
  return children;
}
