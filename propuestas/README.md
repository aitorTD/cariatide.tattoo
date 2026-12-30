# Propuestas de diseño

Diez propuestas para elegir la apariencia de la web, con portada, galería y página de un tatuaje. Son páginas de prueba: las fotos y los textos son de ejemplo, y ninguna es todavía la web definitiva.

| Carpeta | Propuesta | De qué rasgo de la marca parte |
| :--- | :--- | :--- |
| `mar/` | El fondo del mar | La cariátide esculpida en mármol a partir de su silueta, hundida en un mar «color de vino», como lo llamaba Homero |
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

Las tipografías son Averia Serif Libre, Amarante, Rosarivo, Macondo, Bellota Text, Sofia Sans Extra Condensed, Handlee, GFS Neohellenic, Poiret One, Tenor Sans, Commissioner, Federo, Afacad, Oranienbaum, Hanken Grotesk, Viaoda Libre e Ysabeau Office, todas con licencia SIL Open Font License.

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

El mar, la vasija, el mosaico y el teatro se dibujan con WebGL2, y el laberinto, con un lienzo 2D, sin librerías. El jardín es SVG y el correo son imágenes que solo se mueven y giran. Si el dispositivo no llega a mover la imagen con fluidez, baja la resolución mientras se mueve y vuelve a dibujarla nítida al parar (`ritmo` en `comun/app.js`). Sin WebGL2, las cuatro primeras muestran las fotos como páginas normales.

En el mar, cada pieza hundida (`mar/piezas/`) es una imagen con su relieve en cuatro partes: inclinación horizontal, inclinación vertical, tono y silueta. Con eso la luz del agua y la linterna se calculan en directo, sin cargar modelos en 3D. La piedra que baja contigo es una skandalópetra, la losa con la que se sumergían los buscadores de esponjas griegos.
