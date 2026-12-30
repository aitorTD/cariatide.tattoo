# Puesta en marcha

Cómo pasar de la web de propuestas a la definitiva, abrirla y cuidarla. Los programas se ejecutan en un ordenador con
Node 24, desde la carpeta del proyecto y después de `npm ci`.

Los nombres de los botones de Vercel son los de su documentación a 2026-12-30. Pueden cambiar.

## 1. Crear la contraseña

```bash
node scripts/crear-contrasena.ts
```

Enseña una sola vez la contraseña, su hash y el secreto de las sesiones. La contraseña se guarda en un gestor de
contraseñas. El hash y el secreto se copian en Vercel en el paso 3.

Si va a publicar un agente, su clave se crea igual:

```bash
node scripts/crear-clave-agente.ts
```

## 2. Crear los dos espacios para las fotos

En Vercel, dentro del proyecto, pestaña **Storage**. Hay que crear dos espacios de tipo **Blob**. El acceso se elige al
crearlos y después no se puede cambiar.

| Nombre | Acceso | Prefijo de las variables | Variable que aparece |
| :--- | :--- | :--- | :--- |
| `publico` | Public | `PUBLICO` | `PUBLICO_READ_WRITE_TOKEN` |
| `privado` | Private | `PRIVADO` | `PRIVADO_READ_WRITE_TOKEN` |

Al conectar cada uno con el proyecto:

*   Escribe el prefijo en **Custom Environment Variable Prefix**.
*   Marca **Add a read-write token env var to this connection**. Sin esa casilla Vercel no crea la variable y la web no
    puede guardar fotos.

## 3. Rellenar las variables

En **Settings > Environment Variables**, para *Production*:

| Variable | Valor |
| :--- | :--- |
| `ALMACEN` | `blob` |
| `WEB_ABIERTA` | `no`, hasta el paso 8 |
| `PANEL_USUARIO` | El nombre con el que entra ella |
| `PANEL_CONTRASENA_HASH` | El del paso 1 |
| `SESION_SECRETO` | El del paso 1 |
| `AGENTE_CLAVE_HASH` | El del paso 1. Sin esta variable ningún agente puede publicar |

`SITIO_URL` solo hace falta si algún día hay un dominio propio. Los secretos van aquí y en el gestor de contraseñas,
nunca en el repositorio, que es público.

## 4. Limitar los intentos de entrar

En **Firewall > Configure > New Rule**:

*   **If**: `Request Path` es igual a `/api/sesion`, y `Method` es igual a `POST`.
*   **Then**: `Rate Limit`, `Fixed Window`, 5 peticiones cada 60 segundos, contadas por `IP Address`.
*   Al superarlo, responder `429`. Guarda y publica los cambios.

Hay usuarios del plan gratuito a los que esa última opción les pide pasar al plan de pago. Si ocurre, se elige otra
respuesta que no lo pida o se deja sin regla: la contraseña son cinco palabras al azar, 36.000 billones de
combinaciones, y no se puede adivinar probando.

## 5. Cambiar la web de propuestas por la definitiva

`vercel.json` es lo que hace que Vercel publique la carpeta `propuestas/`. Se sustituye su contenido por este:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs"
}
```

Al subirlo a `main`, Vercel construye la web definitiva en la misma dirección. Si falta alguna variable la construcción
falla, dice cuál es y se queda publicada la versión anterior. Para volver atrás: **Deployments**, la versión que se
quiera, **Promote to Production**.

Las propuestas dejan de verse en internet, pero siguen en el repositorio. Las pruebas usan sus fotos de ejemplo.

## 6. Probar el almacén de verdad

Una vez antes de abrir, y cada vez que cambie `src/almacen/blob.ts`. Hacen falta otros dos espacios, uno público y otro
privado, con los prefijos `PRUEBAS_PUBLICO` y `PRUEBAS_PRIVADO` y conectados solo a *Development*. Sus claves se copian en
`.env.pruebas`, que el repositorio ignora:

```
PRUEBAS_PUBLICO_READ_WRITE_TOKEN=...
PRUEBAS_PRIVADO_READ_WRITE_TOKEN=...
```

```bash
node --env-file=.env.pruebas node_modules/vitest/vitest.mjs run almacen
```

Tienen que pasar todas, sin ninguna saltada (`skipped`).

## 7. Preparar su móvil

Mejor juntos la primera vez.

*   **iPhone**: abrir la dirección del panel (`/panel`) en Safari, **Compartir**, **Añadir a pantalla de inicio**. Después,
    entrar desde el icono nuevo: no comparte la sesión con Safari.
*   **Android**: abrir `/panel` en Chrome, menú de los tres puntos, **Añadir a pantalla de inicio**, **Instalar**.

Conviene dejar que el móvil guarde la contraseña. La sesión dura 180 días y se alarga sola al usarla.

## 8. Abrir la web

Antes de abrir:

*   Los tatuajes antiguos que haya dado tiempo a [cargar](#cargar-los-tatuajes-antiguos).
*   Ella ha publicado uno sin ayuda y en menos de un minuto.
*   Los cinco recorridos del [plan](designs/web-cariatide.md) funcionan en un iPhone y en un Android de verdad.
*   La web se ha [restaurado](#restaurar-la-web) una vez entera a partir de una copia.

Para abrirla: `WEB_ABIERTA` en `si` y volver a desplegar (**Deployments**, menú del último, **Redeploy**). Desde ese
momento la ve cualquiera y puede salir en buscadores. Para cerrarla, lo mismo con `no`.

--------------------------------------------------------------------------------

## Las claves en el ordenador

Los tres programas siguientes trabajan con las fotos reales. Leen las claves de un archivo `.env.vercel`, que el
repositorio ignora:

```
ALMACEN=blob
PUBLICO_READ_WRITE_TOKEN=...
PRIVADO_READ_WRITE_TOKEN=...
```

## Cargar los tatuajes antiguos

1.  En Instagram: **Centro de cuentas > Tu información y permisos > Descargar tu información**. Solo hacen falta las
    publicaciones, en formato **JSON** y calidad alta. Instagram avisa cuando la copia está lista.
2.  Descomprimirla dentro de `copias/`, que el repositorio ignora.
3.  Ejecutar:

    ```bash
    node --env-file=.env.vercel scripts/cargar-antiguos.ts copias/carpeta-de-instagram
    ```

4.  Abrir `http://localhost:4321` y revisar cada publicación: desmarcar lo que no sea un tatuaje, repasar el texto y elegir
    la zona. Las etiquetas y las menciones ya vienen quitadas. Comprobar que ningún texto lleve el nombre de un cliente.
5.  Pulsar **Subir los marcados** y, al terminar, volver a desplegar.

Se puede cerrar y seguir otro día. Cada mes caben 220 fotos en total y el programa se detiene en 170, para que ella pueda
seguir publicando.

## Cada mes

```bash
node --env-file=.env.vercel scripts/revision-mensual.ts
```

Descarga a `copias/` lo nuevo, quita de la copia lo que ella ha borrado, enseña el espacio usado y propone borrar las
fotos que se quedaron a medias. No borra nada sin preguntar.

Mira también en Vercel, en **Usage**, las lecturas, escrituras y descargas. Si se supera un límite, las fotos dejan de
verse durante 30 días. Abrir la lista de archivos en Vercel también gasta.

## Restaurar la web

Con dos espacios nuevos y vacíos, y sus claves en `.env.vercel`:

```bash
node --env-file=.env.vercel scripts/restaurar.ts
```

Vuelve a crear todas las fotos y las fichas con las mismas direcciones. Después hay que volver a desplegar. Si el almacén
tiene tatuajes que no están en la copia, no toca nada.

## Cambiar la contraseña o anular la clave del agente

1.  Crear otra con el programa del paso 1. Para anular al agente basta con vaciar `AGENTE_CLAVE_HASH`.
2.  Cambiar la variable en Vercel y volver a desplegar.
3.  Borrar los despliegues anteriores: siguen aceptando la antigua.

Cambiar la contraseña cierra las sesiones abiertas.
