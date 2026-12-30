# Propuestas de diseño

Tres propuestas para elegir la apariencia de la web, con portada, galería y página de un tatuaje. Son páginas de prueba: las fotos y los textos son de ejemplo, y ninguna es todavía la web definitiva.

| Carpeta | Propuesta | De qué rasgo de la marca parte |
| :--- | :--- | :--- |
| `friso/` | El friso | La cariátide y el entablamento que sostiene: triglifos, greca y dentículos de mármol |
| `ventana/` | La ventana | El arco del logotipo dentro de un pórtico de columnas jónicas |
| `atardecer/` | El atardecer | El sol, las frondas y un templo junto al mar, del día a la noche |

`comun/` guarda lo que comparten: logotipo, tipografías, fotos de ejemplo y navegación. Para verlas en local, desde esta carpeta:

```bash
python3 -m http.server 4600
```

Las tipografías son Federo, Afacad, Oranienbaum, Hanken Grotesk, Viaoda Libre e Ysabeau Office, todas con licencia SIL Open Font License.

## Paleta suavizada

Aitor encontró estridentes los colores de la lámina de marca. Las propuestas usan los mismos tonos, más apagados, sobre mármol:

| Marca | En la web |
| --- | --- |
| Magenta `#A42466` | Vino `#7A2E50` |
| Ciruela `#8C2055` | Ciruela `#54223C` |
| Rosa `#D86088` | Rosa `#C08391` |
| Rosa claro `#E89CB6` | Rosa claro `#DDBBC0` |
| Lila `#F4D4E8` | Lila `#E3D8DF` |
| Crema `#FCF8D4` | Crema `#F1EBDD` |
| Coral `#E47C80` | Arcilla `#CE8F7F` |

Cada propuesta tiene una animación de entrada, que se ve una sola vez por visita, y otra ligada al desplazamiento. Con «reducir movimiento» activado en el dispositivo, todo aparece ya en su sitio.
