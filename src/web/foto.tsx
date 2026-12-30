import { urlFoto } from '@/almacen/direccion.ts';
import { configuracion } from '@/configuracion.ts';
import type { Ficha } from '@/tatuajes/esquema.ts';
import { alternativo } from '@/tatuajes/textos.ts';

const ANCHOS = [480, 960, 1600] as const;

/** Una foto con su borde de papel. El navegador elige la copia; el hueco tiene ya su color. */
export function Foto({ ficha, n = 0, sizes, pronto = false, recorte = true }: { ficha: Ficha; n?: number; sizes: string; pronto?: boolean; recorte?: boolean }) {
  const f = ficha.fotos[n]!;
  const { fotos } = configuracion();
  return (
    <span className="marco" style={{ '--tono': `#${f.tono}` }}>
      <img
        src={urlFoto(fotos, f.nombre, '960.webp')}
        srcSet={ANCHOS.map((a) => `${urlFoto(fotos, f.nombre, `${a}.webp`)} ${a}w`).join(', ')}
        sizes={sizes}
        width={recorte ? 960 : f.ancho}
        height={recorte ? 1280 : f.alto}
        alt={alternativo(ficha.descripcion, n, ficha.fotos.length)}
        draggable={false}
        decoding={pronto ? undefined : 'async'}
        fetchPriority={pronto ? 'high' : undefined}
        loading={pronto ? undefined : 'lazy'}
      />
    </span>
  );
}
