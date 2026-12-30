# Diseño elegido: El mirador

Aitor lo elige el 2026-12-30 con estas palabras: **"Nos quedamos con "El mirador""**.

Es la mezcla de otras dos propuestas: la estética de El atardecer y la forma de ver las fotos de
La sala. La versión de referencia está en [`propuestas/mirador/`](../../propuestas/mirador/) y la
del panel, en [`propuestas/mirador/panel/`](../../propuestas/mirador/panel/).

La portada va **sin la parte de ampliar el trazo al bajar**: Aitor la quitó antes de elegir. Tocar
una foto para verla a pantalla completa sí se queda.

## La idea

Un mirador junto al mar, con un templo en el cabo. Los tatuajes son recortes de papel con el borde
blanco, igual que las formas del logotipo. El sol avanza con cada foto: doce fotos son un día entero.

Tres reglas que mandan sobre el resto:

1.  **El tatuaje se ve entero.** Nada lo tapa salvo una esquina del papel con su nombre. En la vista
    grande la foto no se recorta nunca.
2.  **No hay un desplazamiento infinito.** La portada mide lo mismo con 14 tatuajes que con 2.000. Los
    demás se ven de uno en uno o todos juntos, por zonas del cuerpo o buscando una palabra.
3.  **Los colores son los de la marca, suavizados.** Aitor pidió bajarlos porque los originales
    resultaban estridentes.

## Colores

| Nombre | Color | Dónde se usa |
| :--- | :--- | :--- |
| Magenta | `#7A2E50` | Logotipo, títulos sobre papel y botón principal |
| Ciruela | `#54223C` | Títulos de la portada, suelo y barra |
| Oscuro | `#35162A` | Texto |
| Noche | `#21101B` | Silueta de la cariátide |
| Coral | `#CE8F7F` | Sol y marca de lo que está elegido |
| Rosa | `#C08391` | Follaje |
| Rosa claro | `#DDBBC0` | Greca y filetes del templo |
| Lila | `#E3D8DF` | Hueco de una foto que aún no ha llegado, si no se sabe su color |
| Crema | `#F1EBDD` | Papel y texto sobre fondos oscuros |
| Hueso | `#FAF7F5` | Borde de los recortes |

### El cielo

Seis cielos superpuestos. Al pasar las horas solo cambia la transparencia de cada capa, así no se
repinta nada.

| Hora | Cielo, de arriba abajo | Mar | Sol | Templo |
| :--- | :--- | :--- | :--- | :--- |
| Mañana | `#F1EBDD` → `#F8F2E8` | `#CFC7CC` → `#B0A5AE` | `#CE8F7F` | `#B79AA8` |
| Mediodía | `#E3D8DF` → `#F3E9DC` | `#C1B3BE` → `#A4949F` | `#CE8F7F` | `#A9849A` |
| Tarde | `#D9BDC2` → `#EFD5C2` | `#AC90A0` → `#927685` | `#C9806F` | `#8A5B75` |
| Puesta | `#B98694` → `#E3BBA9` | `#85596F` → `#734B5F` | `#C9705F` | `#5F2F4B` |
| Anochecer | `#6B3B56` → `#B9788A` | `#4C2540` → `#40203A` | `#DDA58F` | `#35162A` |
| Noche | `#3A1C31` → `#8A4F69` | `#2A1322` → `#25101E` | `#DDA58F` | `#1C0C17` |

De noche salen las estrellas, el follaje se oscurece y los mandos pasan a crema.

## Tipografías

| Letra | Para qué | Tamaños |
| :--- | :--- | :--- |
| Viaoda Libre | Títulos, papeles y botones | De 24 a 110 px según la pantalla |
| Ysabeau Office | Todo lo demás | 19 px en el móvil, hasta 21 px. Nunca menos de 15 px |

Son dos archivos y 43 KB. Las dos tienen licencia SIL Open Font License.

## Espacios y bordes

*   Margen lateral: 20 px en el móvil, 40 px en una tableta vertical y el 4 % del ancho, hasta 72 px,
    en pantallas apaisadas.
*   Borde de los recortes: 4 px, hasta 7 px en pantallas grandes. Sin esquinas redondeadas, salvo el
    sol y los botones de cerrar.
*   La sombra de cada foto es plana, sin difuminar, y cae hacia el lado contrario al sol.
*   Todo lo que se toca mide al menos 44 × 44 px.

## Animaciones

| Momento | Qué se mueve | Cuánto dura |
| :--- | :--- | :--- |
| Al entrar | Sale el sol, crece el follaje, sube la foto y se talla el nombre | 1,6 s, sin bloquear nada |
| Al bajar por la portada | Pasa el día, de la mañana a la noche | Sigue al dedo |
| Al llegar a cada recorte | Se posa y se despliega su papel | 0,9 s |
| Al pasar de foto | Avanza el sol, gira la sombra y se despliega el papel con el nombre | Sigue al dedo |
| Al abrir o cerrar una foto | La foto viaja de un sitio a otro, sin pantalla en blanco | 0,5 s |
| Al publicar | Amanece mientras se suben las fotos | Lo que tarde la subida |

Las entradas y salidas usan la curva `cubic-bezier(.16, 1, .3, 1)`. Quien pide menos movimiento en su
móvil ve los cambios directos.

## Pantallas

### Portada

1.  **Nombre y último tatuaje**, con el botón "Ver los tatuajes".
2.  **Lo último**: los cinco siguientes, repartidos a distinto tamaño, y "Ver los N".
3.  **Del hombro al tobillo**: un templo con una columna por zona del cuerpo, siete como máximo. Solo
    sale si hay al menos tres zonas con tatuajes.
4.  **Un tatuaje con su texto**: el último que tenga un texto de más de una frase.
5.  **Busca un dibujo**: un buscador y los nombres de los últimos tatuajes.
6.  **La cariátide**: qué es una cariátide, y "Verlos todos juntos".
7.  **Instagram**, el único contacto.

Cada parte desaparece si no hay tatuajes para llenarla.

### Galería (todos juntos)

Una pared de miniaturas que avanza de lado y llena la pantalla. Arriba, las zonas del cuerpo con su
número y un buscador por palabras. La barra inferior sigue a la vista.

### Un tatuaje

Una foto grande cada vez, con su nombre y su texto en un papel. Se pasa con el dedo, el ratón, la rueda
o las flechas. Abajo hay una tira con las miniaturas de todos. Juntar dos dedos enseña la pared;
separarlos amplía la foto.

### Panel

Dos pantallas con una barra de tres botones: "Publicar", "Mis tatuajes" y "Ver la web".

*   **Publicar** cabe en una pantalla de móvil: fotos, descripción, zona del cuerpo y el botón. Al
    publicar sale la foto con "Ver en la web", "Deshacer" y "Publicar otro".
*   **Mis tatuajes** es la misma pared de la web, con un buscador. Al tocar uno se corrige o se borra.
    Los que sube el agente llevan la etiqueta "Agente".
*   **Entrar** ocurre de noche, con el nombre y un papel con el usuario y la contraseña.

### Icono

La cabeza de la cariátide delante del sol, en ciruela y coral sobre rosa. Está en
[`propuestas/mirador/iconos/`](../../propuestas/mirador/iconos/), con una versión de más margen para los
móviles que recortan los iconos.

### Página de error

De noche, con la constelación de la portada: "Esta página no existe" y el botón "Ver los tatuajes".

### Galería vacía

El cielo de la mañana, el nombre y "Aquí irán los tatuajes", con el enlace a Instagram.

### Web cerrada

El amanecer, el nombre y el enlace a Instagram. Nada más.

## Lo que este diseño añade al plan

*   **Zona del cuerpo.** Un dato más en cada tatuaje, que se elige de una lista y se puede dejar vacío:
    cuello, hombro, pecho, espalda, costado, brazo, antebrazo, mano, cadera, muslo, gemelo, tobillo o pie.
*   **Color de cada foto.** Se calcula al subirla y pinta su hueco mientras llega.
*   **Nombre de cada tatuaje.** Es la primera frase de la descripción, si no pasa de 90 letras.
*   **Una miniatura de 200 px.** La tira enseña hasta treinta a la vez, y con la copia de 400 px pesaría
    cinco veces más.
