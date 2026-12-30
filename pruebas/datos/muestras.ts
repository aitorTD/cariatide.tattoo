import sharp from 'sharp';

/** Fotos hechas al vuelo, para no guardar en el repositorio ninguna con ubicación. */
const lienzo = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: '#d4a198' } });

/** Mitad izquierda oscura y mitad derecha clara: así se nota si se gira. */
const dosMitades = async (w: number, h: number) =>
  lienzo(w, h).composite([{ input: await sharp({ create: { width: w / 2, height: h, channels: 3, background: '#101010' } }).png().toBuffer(), left: 0, top: 0 }]);

export const conUbicacion = async () =>
  lienzo(3200, 2400).withExif({ IFD0: { Make: 'CamaraDePrueba' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '37/1 58/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '23/1 43/1 0/1' } }).jpeg().toBuffer();
/** Como las guarda un móvil en vertical: los puntos tumbados y una nota que dice cómo girarlos. */
export const girada = async () => (await dosMitades(800, 600)).withMetadata({ orientation: 6 }).jpeg().toBuffer();
export const pequena = () => lienzo(300, 400).png().toBuffer();
export const transparente = () => sharp({ create: { width: 600, height: 800, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
/** Principio de un archivo HEIC. El resto no hace falta: no se admite. */
export const heic = () => Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic\0\0\0\0mif1heic'), Buffer.alloc(512)]);

/** Usuario y clave de las pruebas. No valen en ningún otro sitio. */
export const PRUEBA = { usuario: 'prueba', contrasena: 'cuatro palabras de prueba', agente: 'clave-de-prueba', secreto: 'secreto-de-prueba-que-no-se-usa-en-ningun-sitio' } as const;
