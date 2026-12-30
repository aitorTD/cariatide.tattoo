# cariatide.tattoo

La web de [Cariatide Tattoo](https://www.instagram.com/cariatide.tattoo/): una galería de tatuajes, un panel para
publicarlos desde el móvil y una API para que lo haga un agente.

| Parte | Dónde está |
| :--- | :--- |
| Web | `/`, `/tatuajes` y `/tatuajes/<codigo>` |
| Panel | `/panel` |
| API | `/api`. [Cómo publicar con un agente](docs/api-agente.md) |

## Arrancarla en el ordenador

Hace falta Node 24. Copia `.env.example` como `.env.local`, pon `WEB_ABIERTA=si`, un `PANEL_USUARIO` y lo que enseña
`node scripts/crear-contrasena.ts`. Después:

```bash
npm ci
```

```bash
npm run ejemplos
```

```bash
npm run dev
```

`ejemplos` crea 60 tatuajes de muestra en `.datos/`. Si los vuelves a crear, borra también `.next/`: guarda la lista
anterior.

## Comprobar los cambios

| Orden | Qué comprueba |
| :--- | :--- |
| `npm run lint`, `npm run tipos` | El código |
| `npm run pruebas` | Fotos, permisos, límites, almacén y copias |
| `npm run e2e`, `npm run e2e:cerrada` | Los recorridos en un navegador, con la web abierta y cerrada |
| `npm run peso` | Que cada página envíe menos de 180 KB de JavaScript. Después de `npm run build` |
| `npm run rendimiento` | Lighthouse, cinco pasadas por página |

GitHub ejecuta todas menos la última en cada subida, también con el motor del iPhone.

## Documentos

*   [Plan de la web](docs/designs/web-cariatide.md): qué hace, por qué y con qué límites.
*   [Diseño elegido](docs/diseno/elegido.md): El mirador.
*   [Puesta en marcha](docs/puesta-en-marcha.md): Vercel, móvil, copias, carga de los antiguos y claves.
*   [Propuestas de diseño](propuestas/README.md): las que se probaron antes de elegir.

Las tipografías, Viaoda Libre e Ysabeau Office, tienen licencia SIL Open Font, incluida en `src/estilos/fuentes/`. La lista
de palabras de las contraseñas es la española de [BIP39](https://github.com/bitcoin/bips/tree/master/bip-0039).
