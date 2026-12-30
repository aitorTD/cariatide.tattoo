import { LIMITES } from '../tatuajes/limites.ts';

const INTENTOS = [[LIMITES.lado, 0.85], [LIMITES.lado, 0.75], [2400, 0.75]] as const;

/**
 * Prepara la foto en el móvil: la gira, la reduce y le quita los datos que guarda la cámara, entre ellos la
 * ubicación. Falla si el móvil no sabe abrirla.
 */
export async function reducirFoto(archivo: Blob): Promise<{ archivo: Blob; tono: string }> {
  const url = URL.createObjectURL(archivo);
  try {
    const foto = new Image();
    foto.src = url;
    await foto.decode();
    const { naturalWidth: w, naturalHeight: h } = foto;
    for (const [lado, calidad] of INTENTOS) {
      const k = Math.min(1, lado / Math.max(w, h));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(w * k);
      lienzo.height = Math.round(h * k);
      const c = lienzo.getContext('2d')!;
      // El JPEG no tiene transparencia: sin esto, el fondo saldría negro.
      c.fillStyle = '#fff';
      c.fillRect(0, 0, lienzo.width, lienzo.height);
      c.drawImage(foto, 0, 0, lienzo.width, lienzo.height);
      const jpeg = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', calidad));
      if (!jpeg) throw new Error('El móvil no puede preparar la foto');
      if (jpeg.size > LIMITES.bytes) continue;
      const punto = document.createElement('canvas');
      punto.width = punto.height = 1;
      const p = punto.getContext('2d')!;
      p.drawImage(lienzo, 0, 0, 1, 1);
      return { archivo: jpeg, tono: `rgb(${[...p.getImageData(0, 0, 1, 1).data].slice(0, 3)})` };
    }
    throw new Error('La foto pesa demasiado');
  } finally {
    URL.revokeObjectURL(url);
  }
}
