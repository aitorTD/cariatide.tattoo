# Publicar con un agente

Un agente puede subir fotos y crear tatuajes. No puede ver la lista, corregir ni borrar: eso lo hace ella desde el panel,
donde lo publicado así lleva la marca "Agente".

Todas las peticiones llevan la clave en la cabecera `Authorization: Bearer <clave>`. La clave se crea con
`scripts/crear-clave-agente.ts` ([puesta en marcha](puesta-en-marcha.md)) y nunca se escribe en el repositorio.

En los ejemplos, `$WEB` es la dirección de la web y `$CLAVE`, la clave.

## 1. Preparar cada foto

*   JPEG, PNG o WebP. Las fotos HEIC de iPhone se convierten antes a JPEG.
*   Menos de 4 MB. Con 3.000 píxeles en el lado mayor sobra.

```bash
convert original.heic -auto-orient -resize '3000x3000>' -quality 85 foto.jpg
```

## 2. Subir cada foto

El cuerpo de la petición es el archivo, sin formulario.

```bash
curl -X POST "$WEB/api/fotos" -H "Authorization: Bearer $CLAVE" -H "Content-Type: image/jpeg" --data-binary @foto.jpg
```

Responde `201` con el nombre de la foto, que se usa en el paso siguiente:

```json
{ "nombre": "8f3k…-2400x3000-d4a198", "ancho": 2400, "alto": 3000, "tono": "d4a198" }
```

La web quita la ubicación y los demás datos ocultos de la foto.

## 3. Crear el tatuaje

```bash
curl -X POST "$WEB/api/tatuajes" -H "Authorization: Bearer $CLAVE" -H "Content-Type: application/json" -d '{
  "id": "4b1f6a52-7c0e-4e0b-9a53-0f6f0c1d2e3f",
  "descripcion": "Rama de olivo. Línea fina, hecha en una sesión.",
  "zona": "antebrazo",
  "fotos": ["8f3k…-2400x3000-d4a198"]
}'
```

| Campo | Qué es |
| :--- | :--- |
| `id` | Un UUID versión 4 que crea el agente, distinto para cada tatuaje |
| `descripcion` | Hasta 2.000 letras. La primera frase será el título |
| `zona` | Opcional: `cuello`, `hombro`, `pecho`, `espalda`, `costado`, `brazo`, `antebrazo`, `mano`, `cadera`, `muslo`, `gemelo`, `tobillo` o `pie` |
| `fotos` | De 1 a 10 nombres del paso 2. La primera es la que se ve en la galería |

Responde `201` con `tatuaje` y `url`, la dirección donde ya se puede ver.

**Si se corta la conexión, se repite la misma petición con el mismo `id`.** Si el tatuaje ya estaba creado, responde `200`
con el que existe, sin cambiarlo ni repetirlo.

## Qué escribir

*   Solo lo que se ve o lo que ha dicho ella. No se inventan técnicas, significados ni fechas.
*   Nunca nombres, cuentas ni datos de clientes.

## Límites y errores

Hasta 10 tatuajes al día por agente y 220 fotos al mes entre todos.

Un error responde con un código fijo y una frase:

```json
{ "error": { "codigo": "falta_descripcion", "mensaje": "Escribe algo sobre el tatuaje." } }
```

| HTTP | `codigo` | Qué hacer |
| :--- | :--- | :--- |
| 401 | `no_autorizado` | La clave falta, está mal o se ha anulado. No insistir y avisar |
| 403 | `no_permitido` | El agente no puede hacer esa operación |
| 409 | `foto_perdida` | Volver a subir las fotos y repetir con los nombres nuevos |
| 413 | `foto_demasiado_grande` | Reducirla a menos de 4 MB |
| 415 | `formato_no_admitido` | Convertirla a JPEG |
| 422 | `falta_descripcion`, `descripcion_larga`, `numero_de_fotos`, `datos_no_validos` | Corregir los datos |
| 429 | `limite_diario` | Seguir mañana |
| 429 | `limite_mensual` | Seguir el día 1 |
| 500 | `error_interno` | Repetir la misma petición pasado un minuto |
