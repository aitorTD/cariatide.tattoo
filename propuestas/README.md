# Propuestas de diseño

Trece propuestas para elegir la apariencia de la web, con portada, galería y página de un tatuaje. Son páginas de prueba: las fotos y los textos son de ejemplo, y ninguna es todavía la web definitiva.

**La elegida es El mirador** (2026-12-30). El detalle está en [`docs/diseno/elegido.md`](../docs/diseno/elegido.md). En `mirador/panel/` está la maqueta del panel para subir tatuajes, y en `mirador/iconos/`, el icono.

| Carpeta | Propuesta | De qué rasgo de la marca parte |
| :--- | :--- | :--- |
| `mirador/` | El mirador | Mezcla de dos: el mar, el templo y los papeles recortados de El atardecer, con la forma de ver las fotos de La sala |
| `sala/` | La sala | La cariátide como lo que es hoy, una escultura de museo: su sombra cae en la pared y las paredes llevan los colores de la marca |
| `quiosco/` | El quiosco | La columna que lleva dentro la palabra: en griego, quiosco se dice «períptero», igual que un templo rodeado de columnas |
| `columna/` | La columna | La cariátide como lo que es, una columna: sostiene la página y sirve de buscador por zonas del cuerpo |
| `jardin/` | El jardín | Las frondas del logotipo, convertidas en el acanto del capitel corintio, que sale del cesto que lleva la cariátide |
| `teatro/` | El teatro | La silueta calada de la cariátide, como marioneta de cuero del teatro de sombras griego |
| `correo/` | El correo | El arco del logotipo como viñeta de un sello, con marcos de greca, palmetas, olas y laurel |
| `vasija/` | La vasija | La figura de la marca como dibujo de cerámica: una ánfora en 3D con palmetas, lengüetas y greca, y los tatuajes en los paneles |
| `laberinto/` | El laberinto | La línea continua con la que está dibujada la cariátide, convertida en el hilo de Ariadna |
| `mosaico/` | El mosaico | La escena del logotipo (cariátide, sol y fronda) hecha con teselas |
| `friso/` | El friso | La cariátide y el entablamento que sostiene: triglifos, greca y dentículos de mármol |
| `ventana/` | La ventana | El arco del logotipo dentro de un pórtico de columnas jónicas |
| `atardecer/` | El atardecer | El sol, las frondas y un templo junto al mar, del día a la noche |

`comun/` guarda lo que comparten: logotipo, tipografías, fotos de ejemplo y navegación. Para verlas en local, desde esta carpeta:

```bash
python3 -m http.server 4600
```

Las fotos de ejemplo (`comun/fotos/`) están hechas por ordenador, con dibujos inventados: no son de ninguna persona ni de ningún tatuaje real. Llevan la etiqueta «Foto de ejemplo» dentro de la imagen.

Las tipografías son Instrument Sans, Piazzolla, Proza Libre, Amarante, Rosarivo, Macondo, Bellota Text, Sofia Sans Extra Condensed, Handlee, GFS Neohellenic, Poiret One, Tenor Sans, Commissioner, Federo, Afacad, Oranienbaum, Hanken Grotesk, Viaoda Libre e Ysabeau Office, todas con licencia SIL Open Font License.

## Paleta suavizada

Los colores de la lámina de marca resultaban estridentes en pantalla. Las propuestas usan los mismos tonos, más apagados, sobre mármol:

| Marca | En la web |
| --- | --- |
| Magenta `#A42466` | Vino `#7A2E50` |
| Ciruela `#8C2055` | Ciruela `#54223C` |
| Rosa `#D86088` | Rosa `#C08391` |
| Rosa claro `#E89CB6` | Rosa claro `#DDBBC0` |
| Lila `#F4D4E8` | Lila `#E3D8DF` |
| Crema `#FCF8D4` | Crema `#F1EBDD` |
| Coral `#E47C80` | Arcilla `#CE8F7F` |

Cada propuesta tiene una animación de entrada y otra ligada al gesto de pasar de un tatuaje a otro. Con «reducir movimiento» activado en el dispositivo, todo aparece ya en su sitio.

La vasija, el mosaico y el teatro se dibujan con WebGL2, y el laberinto, con un lienzo 2D, sin librerías. El jardín es SVG y el correo son imágenes que solo se mueven y giran. Si el dispositivo no llega a mover la imagen con fluidez, baja la resolución mientras se mueve y vuelve a dibujarla nítida al parar (`ritmo` en `comun/app.js`). Sin WebGL2, las tres primeras muestran las fotos como páginas normales.

## Muchos tatuajes

El mirador, la sala, el quiosco y la columna están pensados para crecer sin scroll infinito.

En el mirador:

- Las fotos se ven como en la sala: una grande cada vez, con la tira de miniaturas, «Ver todos», las zonas y el buscador. Las dos comparten la tira (`comun/cinta.js`).
- El cielo avanza una hora con cada foto (`mirador/hora.js`). Una vuelta completa, de la mañana a la noche y otra vez a la mañana, son doce fotos. Al cambiar de pantalla sigue por donde iba.
- La portada tiene partes fijas y va del día a la noche al bajar. Mide casi lo mismo con 14 tatuajes que con 2000.
- Cada tatuaje necesita un dato más: la zona del cuerpo.

En la sala:

- La portada tiene ocho partes fijas. Mide casi lo mismo con 14 tatuajes que con 2000.
- Los tatuajes se ven de uno en uno, lo más grandes que permite la pantalla. Se pasan con el dedo o con la tira de miniaturas de abajo.
- «Ver todos», o juntar dos dedos, aleja la vista hasta una pared con todas las fotos. Avanza de lado y ajusta el tamaño para que quepan si es posible.
- El color de la pared sale de cada foto (`comun/zonas.js`). En la web de verdad se calcularía solo al subirla.
- Cada tatuaje necesita un dato más: la zona del cuerpo.

En el quiosco:

- La portada tiene una cuerda con lo último y otra por tema. Mide lo mismo con 14 tatuajes que con 2000.
- Cada tema se abre en páginas numeradas que caben enteras en la pantalla, con las fotos sin recortar.
- El buscador encuentra por palabras de la descripción.
- Cada tatuaje necesita un dato más: el tema. Los de ahora (`quiosco/temas.js`) son de ejemplo.

En la columna:

- Las fotos van en páginas que caben enteras en la pantalla y se pasan de lado. Cuántas entran se calcula según el tamaño de la pantalla, para que se vean grandes y casi sin recortar.
- La barra de abajo salta a cualquier página. Imita los dentículos, los dientes de piedra del pórtico de las cariátides de Atenas.
- Tocar una parte de la figura filtra por zona del cuerpo, y también se puede buscar por palabras de la descripción. Los dos filtros se combinan.
- Solo existen en la página las fotos cercanas, así que pesa lo mismo con 14 tatuajes que con 2000.
- Cada tatuaje necesita un dato más: la zona del cuerpo.

Las cuatro se prueban con `?n=`, por ejemplo `/sala/?n=400`.

Comparten 58 fotos de ejemplo (`comun/piel/`), hechas igual que las de `comun/fotos/`; aquí la etiqueta la pone la página. La luz con la sombra de la sala (`sala/luz.webp`), el toldo, las pinzas, el cordel y la pared del quiosco (`quiosco/material/`) también están hechos por ordenador.
