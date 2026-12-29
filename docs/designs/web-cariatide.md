# Web de cariatide.tattoo

*   **Autor:** Aitor
*   **Estado:** Propuesto, pendiente de revisión
*   **Fecha:** 2026-12-29

--------------------------------------------------------------------------------

## Resumen

Una web para mostrar los tatuajes de cariatide.tattoo. La web es la definitiva; lo
provisional es dónde está alojada. Empieza en el plan gratuito de Vercel, un
servicio que aloja webs, y más adelante se decide si se queda ahí. Tiene tres
partes:

1.  **La web pública**, donde cualquiera ve los trabajos.
2.  **Un panel privado**, donde la tatuadora sube fotos con una descripción
    desde el móvil.
3.  **Una API** (una puerta de entrada para programas), con la que un agente
    puede subir fotos y descripciones por ella.

Este documento decide qué hace la web y cómo funciona por dentro. No decide su
apariencia: esa parte se trabaja aparte y se elige entre tres propuestas (ver
[Condición previa](#condición-previa-elegir-el-diseño)).

## El problema

Todo su trabajo está solo en Instagram. Eso tiene tres consecuencias:

*   Los trabajos se ven en la cuadrícula de Instagram, igual que los de cualquier
    otra cuenta, y los antiguos quedan enterrados.
*   Si la cuenta se bloquea o se pierde, se pierde el único escaparate.
*   No hay una dirección propia que enseñar fuera de Instagram.

La dificultad principal no es técnica. La tatuadora no se lleva bien con la
tecnología y abandona las herramientas que la agobian. Una web que dependa de que
ella aprenda un panel nuevo puede quedarse sin actualizar en pocas semanas. El
diseño se juzga primero por eso, y después por su aspecto.

## Condición previa: elegir el diseño

**No se construye nada hasta que Aitor elija un diseño de forma expresa.** Esto
incluye la web pública, el panel, la API y la puesta en marcha en Vercel.

El orden es este:

1.  **Analizar su marca personal en Instagram.** Se estudia cómo se presenta ella:
    el nombre "cariátide" y lo que evoca, la foto de perfil, la biografía, el tono
    con el que escribe, los colores y el ambiente de la cuenta, las portadas de
    las historias destacadas y lo que enseña de sí misma. El resultado es un
    resumen corto de esa marca, que ella confirma o corrige antes de seguir.
2.  **Presentar tres propuestas**, cada una justificada con ese resumen. Las tres
    deben diferenciarse en la idea de fondo, no solo en colores o letras. Cada una
    muestra la portada, la galería y la página de un tatuaje, en móvil y en
    ordenador, con fotos reales de la cuenta.
3.  **Aitor elige una.** Si ninguna convence, se hacen otras. Que pase el tiempo
    o que se comente una propuesta no cuenta como elección.

**El estilo de la web no sale de los tatuajes.** Los motivos, la técnica y los
colores de los trabajos no se usan como fuente para el diseño: son el contenido
que la web enseña. Así la web sigue siendo reconocible aunque ella cambie de
estilo al tatuar, y no compite con las fotos.

Las propuestas se hacen con otra herramienta de diseño, fuera de este documento.
Todas deben cumplir los objetivos de rendimiento, adaptación a pantallas y
sensación de aplicación que se fijan abajo. Una propuesta que no pueda cumplirlos
no se presenta.

## Alojamiento provisional en Vercel

La web se construye completa desde el principio. Lo que se prueba es el
alojamiento y, sobre todo, si ella la usa por su cuenta. Que le parezca bonita no
basta.

*   **Dónde está.** En una dirección gratuita que termina en `.vercel.app`, sin
    comprar dominio.
*   **Quién la ve.** Cualquiera, desde el primer día. También puede aparecer en
    buscadores.
*   **Cuándo se da por superada.** Cuando ella publica tres tatuajes sin ayuda y
    quiere seguir usándola.
*   **Cuándo se revisa.** Un mes después de que ella empiece a usarla. Sin una
    fecha, lo provisional se queda para siempre sin que nadie lo decida.

En esa revisión se elige entre dejarla como está, comprar un dominio, cambiar de
alojamiento o cerrarla. La única preparación para un cambio es que la web lee y
guarda las fotos y los textos a través de una sola pieza, el
[almacén](#el-almacén).

**Riesgo aceptado.** El plan gratuito de Vercel es solo para
[uso personal o no comercial](https://vercel.com/legal/terms). El autor considera
que un escaparate que no vende nada no es comercial. Vercel puede verlo de otra
forma, porque mira si alguien del proyecto gana dinero gracias a la web. Si la
cierra, las salidas son su plan de pago o Netlify, cuyo plan gratuito
[admite uso comercial](https://www.netlify.com/pricing/).

### Antes de abrirla

La web no se publica hasta tener resueltas estas dos cosas:

*   Permiso de los clientes para cada foto, incluidas las de trabajos antiguos.
*   Textos legales revisados con un gestor.

## Objetivos

### Que ella pueda usarlo

*   Publica un tatuaje desde su móvil en menos de un minuto: elegir foto, escribir
    una frase y publicar, todo en una sola pantalla.
*   Lo consigue la primera vez sin que nadie se lo explique. Se comprueba con ella
    delante, antes de dar el panel por terminado.
*   Puede deshacer lo último que ha publicado con un toque.
*   Escribe su usuario y su contraseña una vez, y el móvil la mantiene dentro
    durante meses.
*   La web puede seguir al día sin que ella abra el panel, si el agente publica por
    ella.

### Que un agente pueda publicar por ella

*   Un agente sube una foto con su descripción a través de la API.
*   Usa una clave propia, que se puede anular sin afectar al acceso de ella.
*   Esa clave permite crear y corregir publicaciones, pero no borrarlas.

### Que sea rápida

"Rendimiento perfecto" se concreta en cifras que se pueden comprobar, medidas en
la portada, la galería y la página de un tatuaje:

| Medida | Qué significa | Límite |
| :--- | :--- | :--- |
| Lighthouse, rendimiento en móvil | Nota de Google de 0 a 100 | 95 o más |
| LCP | Tiempo hasta ver la imagen principal | 2,5 s o menos |
| INP | Retraso al responder a un toque | 200 ms o menos |
| CLS | Cuánto se mueve la página al cargar | 0,1 o menos |

Los límites de LCP, INP y CLS son los que Google considera
[buenos](https://web.dev/articles/defining-core-web-vitals-thresholds). Google los
calcula con visitas reales, y esta web tendrá pocas al principio. Por eso el
criterio de aceptación son las pruebas propias, con una conexión móvil simulada.

### Que se adapte a cualquier pantalla

*   Funciona desde 320 px de ancho (móvil pequeño) hasta 1920 px (monitor), sin
    desplazamiento horizontal ni textos cortados.
*   Los botones miden al menos 44 × 44 px en pantallas táctiles.
*   Respeta los bordes redondeados y la muesca de los móviles, en vertical y en
    horizontal.

### Que parezca una aplicación más que una web

*   Pasar de la galería a un tatuaje y volver no deja la pantalla en blanco, y al
    volver la galería está en el mismo punto.
*   Las fotos se pasan deslizando el dedo.
*   Se puede instalar en la pantalla de inicio y se abre sin la barra del
    navegador.
*   Cada tatuaje conserva su propia dirección, para compartirlo y para que lo
    encuentren los buscadores.

Casi ningún visitante instalará un portfolio. La sensación de aplicación tiene
que notarse en el navegador normal; instalarla es un extra, útil sobre todo para
el panel de ella.

### Que proteja la intimidad

*   La web no muestra dirección, teléfono ni apellidos.
*   Se borra la ubicación que los móviles guardan dentro de cada foto, antes de
    almacenarla.
*   Solo se publican fotos de clientes que han dado permiso.

### Que no ate a nada

*   El alojamiento cuesta 0 € mientras siga en el plan gratuito.
*   Todas las fotos, con un máximo de 3000 px de lado, y todos los textos se pueden
    descargar juntos, en formatos corrientes, en cualquier momento.
*   Cerrar la web o cambiarla de alojamiento no hace perder ningún trabajo
    publicado.

## Fuera de alcance

*   **Decidir la apariencia.** Colores, letras, composición y animaciones salen de
    la propuesta elegida.
*   **Citas, precios, pagos y botón de WhatsApp.** No entran en la primera versión.
    La web es un escaparate: enseña trabajos y no invita a contratar. El único
    contacto es un enlace a Instagram.
*   **Dominio propio, servidor propio y plan de mudanza.** Se valoran en la
    revisión, si llega el caso.
*   **Construir el agente.** La web ofrece la API y su documentación. Quién le da
    las fotos al agente y cómo redacta los textos queda fuera.
*   **Tienda, comentarios y cuentas de visitantes.**
*   **Varios tatuadores.** La web es de una sola persona.
*   **Conexión automática con Instagram**, en cualquiera de los dos sentidos.

## Preguntas abiertas

*   **Acceso a Instagram para el análisis.** La cuenta no se puede abrir desde el
    entorno donde se prepara este documento. Para estudiar la marca bastan
    capturas del perfil, la cuadrícula, las historias destacadas y varias
    publicaciones con su texto. Para montar las propuestas hacen falta además
    algunas fotos de trabajos. Sin las capturas no se puede empezar el análisis.
*   **Cuánta marca hay definida.** Si la cuenta muestra sobre todo tatuajes y poco
    de ella, Instagram no bastará. En ese caso hay que hablar con ella: qué quiere
    transmitir, por qué eligió ese nombre y qué cuentas o webs le gustan.
*   **Móvil de ella.** iPhone o Android: cambia cómo se instala el panel en la
    pantalla de inicio.
*   **Permisos de las fotos.** Falta saber si los clientes de los trabajos ya
    publicados en Instagram aceptan aparecer también en una web.
*   **Textos legales.** Qué aviso legal y qué información de privacidad necesita la
    web.
*   **Idiomas.** Se da por hecho que la web solo está en español.

## Recorridos principales

### Recorrido 1: ella publica un tatuaje

*   **Dado**: tiene el panel en la pantalla de inicio y ya entró una vez.
*   **Cuando**: abre el panel, elige una o varias fotos, escribe una frase, confirma
    que el cliente está de acuerdo y toca "Publicar".
*   **Entonces**: ve "Publicado" con la miniatura y dos botones, "Ver" y
    "Deshacer". El tatuaje ya aparece en la web pública.

### Recorrido 2: falla la conexión mientras publica

*   **Dado**: ha elegido la foto y escrito el texto.
*   **Cuando**: se corta internet al tocar "Publicar".
*   **Entonces**: la foto y el texto siguen en pantalla, junto a "No se ha podido
    subir. Reintentar". Al reintentar no se crea un tatuaje repetido.

### Recorrido 3: un agente publica por ella

*   **Dado**: el agente tiene su clave, las fotos y el texto.
*   **Cuando**: envía la publicación a la API.
*   **Entonces**: recibe la dirección del tatuaje publicado. En el panel, ella lo ve
    marcado como "Subido por el agente" y puede corregirlo, ocultarlo o borrarlo.

### Recorrido 4: un visitante mira los trabajos

*   **Dado**: ha recibido el enlace y lo abre en el móvil.
*   **Cuando**: baja por la galería, toca un tatuaje, desliza entre sus fotos y
    vuelve atrás.
*   **Entonces**: la galería sigue en el mismo punto y ninguna pantalla se queda en
    blanco por el camino.

### Recorrido 5: un cliente retira su permiso

*   **Dado**: hay un tatuaje publicado con sus fotos.
*   **Cuando**: ella toca "Borrar para siempre" y lo confirma.
*   **Entonces**: desaparece de la web y se eliminan todas las copias de esas fotos
    en el almacén.

## Plan técnico

### Vista general

Todo vive en un solo proyecto de Vercel, hecho con Next.js. Los visitantes reciben páginas ya
preparadas. Solo el panel y el agente ejecutan código en el servidor.

```text
 Visitante ───────▶ Páginas ya generadas (red de Vercel)
                         │ fotos
                         ▼
                    Almacén de fotos (público)

 Ella ── panel ──┐
                 ├──▶ API ──▶ Preparar fotos ──▶ Almacén ──▶ Rehacer páginas
 Agente ─ clave ─┘                              ├─ fotos (público)
                                                └─ textos (privado)
```

### La web pública

Tiene tres tipos de página: portada, galería y tatuaje. Se generan por adelantado
y se sirven desde la red de Vercel, así que una visita no lee el almacén de
textos. Al publicar, corregir u ocultar, se rehacen solo las páginas afectadas.

*   **Sensación de aplicación.** Al tocar un tatuaje cambia el contenido sin
    recargar la página entera. La galería recuerda en qué punto estaba.
*   **Direcciones.** Cada tatuaje vive en `/tatuajes/<nombre-corto>`. El nombre se
    crea al publicar y no cambia aunque se corrija el texto, para no romper enlaces
    ya compartidos.
*   **Sin conexión.** La web no funciona sin internet. No es un objetivo y añadirlo
    complica las actualizaciones.
*   **Buscadores.** Cada tatuaje tiene su propio título, descripción e imagen, y la
    web ofrece una lista de sus páginas para que los buscadores las encuentren. El
    panel y la API quedan fuera de los buscadores.

### El panel

Son dos pantallas, para que no haya nada que aprender:

1.  **Publicar.** Es la que se abre siempre. Fotos, frase, casilla "El cliente está
    de acuerdo" y botón.
2.  **Mis tatuajes.** Lista con miniaturas. Al tocar uno se puede corregir el
    texto, ocultar, volver a mostrar o borrar para siempre.

"Deshacer" oculta el tatuaje, no lo borra. Así un toque por error siempre tiene
arreglo.

### Acceso

| Quién | Cómo entra | Qué puede hacer |
| :--- | :--- | :--- |
| Ella | Usuario y contraseña | Todo |
| Agente | Clave secreta en cada petición | Crear, ver y corregir |

*   **Una sola usuaria.** No hay registro ni pantalla de "he olvidado la
    contraseña". Si la pierde, Aitor crea otra.
*   **La contraseña** la genera Aitor: cuatro palabras al azar, sin usar en otro
    sitio. Se guarda transformada con Argon2id, un método que impide recuperar la
    original, con la
    [configuración mínima de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
    o superior.
*   **La sesión** dura 180 días y se renueva con el uso. En iPhone, la web instalada
    no comparte sesión con Safari, así que ella debe entrar desde el icono
    instalado.
*   **Los secretos** se guardan en la configuración de Vercel, nunca en el
    repositorio. Cambiar la contraseña cierra las sesiones abiertas. Cambiar la
    clave del agente no afecta a ella.

### La API

El panel y el agente usan las mismas operaciones. No hay un camino especial para
el agente.

| Operación | Quién | Qué hace |
| :--- | :--- | :--- |
| `POST /api/fotos` | Ella, agente | Sube una foto y devuelve su nombre |
| `POST /api/publicaciones` | Ella, agente | Crea un tatuaje con el texto y los nombres de sus fotos |
| `GET /api/publicaciones` | Ella, agente | Lista todos, también los ocultos |
| `PATCH /api/publicaciones/{id}` | Ella, agente | Corrige los textos |
| `PUT /api/publicaciones/{id}/visible` | Ella | Oculta o vuelve a mostrar |
| `DELETE /api/publicaciones/{id}` | Ella | Borra textos y fotos para siempre |
| `GET /api/descarga` | Ella | Descarga todo en un archivo ZIP |
| `POST /api/sesion`, `DELETE /api/sesion` | Ella | Entrar y salir |

*   **Sin repetidos.** Quien publica inventa el `id` antes de enviar. Si repite el
    envío con el mismo `id`, la API devuelve la publicación que ya existe.
*   **Permiso del cliente.** Crear exige `permiso_cliente: true`. Sin ese dato, la
    API rechaza la publicación, también al agente.
*   **Errores.** Cada error lleva un código fijo para el agente y una frase en
    español que el panel puede mostrar tal cual.

### Qué ocurre al publicar

1.  El móvil reduce cada foto a un máximo de 3000 px de lado y descarta los datos
    ocultos, entre ellos la ubicación. Esto acorta la subida y evita el límite de
    [4,5 MB por envío](https://vercel.com/docs/functions/limitations) de Vercel.
2.  Cada foto se envía por separado a `/api/fotos`. La API comprueba que es
    una imagen, vuelve a eliminar los datos ocultos, crea copias de 400, 800 y
    1600 px en un formato ligero, otra de 1200 px para cuando se comparte el enlace,
    y las guarda. Este paso protege también las fotos que envía el agente, que no
    pasan por el móvil.
3.  Con todas las fotos guardadas, se envía el texto a `/api/publicaciones`. El
    tatuaje no existe hasta este paso, así que nunca aparece a medias. Las fotos
    que quedaron sueltas por un envío fallido se borran en una publicación
    posterior, pasadas 24 horas.
4.  Se rehacen las páginas afectadas y se responde con la dirección del tatuaje.

Las copias se crean una vez, al publicar, y no en cada visita. Así las fotos no
dependen del servicio de imágenes de Vercel.

### El almacén

Es la única parte que conoce Vercel Blob. El resto de la web le pide guardar, leer,
listar o borrar. Para cambiar de alojamiento se copian los archivos y se
sustituye esta pieza.

Usa dos espacios:

*   **Fotos, público.** Los nombres son largos y al azar, y un archivo nunca se
    sobrescribe. Vercel puede tardar
    [hasta 60 segundos](https://vercel.com/docs/vercel-blob) en mostrar un archivo
    sobrescrito; con nombres nuevos cada vez, eso no ocurre.
*   **Textos, privado.** Un archivo por tatuaje. Si ella y el agente corrigen el
    mismo a la vez, el segundo recibe un aviso en lugar de borrar el cambio del
    primero.

Cada archivo de texto contiene:

```json
{
  "id": "identificador único creado por quien publica",
  "nombre_corto": "parte final de la dirección; no cambia",
  "descripcion": "frase que escribe ella o el agente",
  "fotos": [
    {
      "archivo": "nombre en el espacio de fotos",
      "ancho": 2400,
      "alto": 3000,
      "texto_alternativo": "descripción para personas ciegas; opcional"
    }
  ],
  "visible": true,
  "permiso_cliente": true,
  "origen": "panel | agente",
  "creado": "fecha y hora",
  "corregido": "fecha y hora"
}
```

### Riesgos y límites

*   **Espacio.** El plan gratuito incluye
    [1 GB](https://vercel.com/docs/vercel-blob/usage-and-pricing). Con unos 2 MB por
    foto y sus copias, caben unas 500 fotos. Aitor comprueba el espacio usado en la
    revisión del primer mes.
*   **Tráfico.** Incluye 10 GB de descargas al mes. A 1,5 MB por visita, son unas
    6.500 visitas, y los programas que recorren internet también gastan. Al superar
    un límite, Vercel corta el acceso a las fotos durante 30 días. Aitor revisa el
    consumo cada mes.
*   **Cierre por uso comercial.** Si Vercel cierra la web, las fotos y los textos
    podrían quedar fuera de alcance. Por eso Aitor descarga el ZIP completo una vez
    al mes, y la web se puede montar en otro sitio cambiando el almacén.
*   **Subida inicial de trabajos antiguos.** El plan gratuito incluye 2.000
    escrituras al mes y cada foto gasta cinco. Se suben como máximo 300 fotos al mes
    para no provocar el corte de 30 días.
*   **Adivinar la contraseña.** La contraseña larga y el cálculo lento de Argon2id
    lo hacen inviable en la práctica. Además se limitan los intentos de entrada con
    la única
    [regla de límite](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
    que incluye el plan gratuito.
*   **Ocultar no es borrar.** Quien guardó la dirección exacta de una foto puede
    seguir viéndola aunque el tatuaje esté oculto. Si un cliente retira su permiso,
    hay que usar "Borrar para siempre".
*   **Pruebas que tocan datos reales.** Las versiones de prueba usan otros dos
    espacios, separados de los de la web real.
*   **Rendimiento y diseño.** Una propuesta con muchas animaciones puede no llegar a
    95. Se mide cada propuesta antes de presentarla.

## Alternativas consideradas

Los motivos recogen las desventajas que se expusieron al tomar cada decisión.
Cuando el autor eligió sin dar un motivo propio, se dice.

### No construir nada: un creador de webs ya hecho

Servicios como Squarespace o WordPress.com, con plantillas y panel incluidos.

*   **A favor**: no hay que programar ni mantener nada, y el panel ya está probado.
*   **En contra**: suele tener cuota mensual, la apariencia depende de plantillas y
    el panel trae muchas más opciones de las que ella necesita.
*   **Motivo del descarte**: no cumple varios objetivos aprobados a la vez: coste
    de 0 €, publicar en una sola pantalla, sensación de aplicación y API propia
    para el agente. Se deduce de los objetivos; no se debatió con el autor.

### Alojamiento: servidor propio

Un ordenador alquilado, con la web y las fotos dentro. Se valoró también separar
las páginas públicas en una red de distribución y dejar en él solo el panel.

*   **A favor**: sin límites de uso comercial, y mudarse es copiar un paquete.
*   **En contra**: unos 120-130 € al año con dominio, y alguien tiene que
    actualizarlo y vigilarlo.
*   **Motivo del descarte**: Descartado por el autor: prefiere empezar en Vercel y
    no pagar antes de saber si a ella le gusta la web.

### Alojamiento: Cloudflare

*   **A favor**: muy barato y sin servidor que mantener.
*   **En contra**: base de datos y fotos quedan ligadas a sus servicios, y mudarse
    obliga a rehacer partes.
*   **Motivo del descarte**: Descartado por el autor al elegir Vercel, sin otro
    motivo.

### Alojamiento: Netlify gratis o Vercel de pago

*   **A favor**: los dos admiten uso comercial. Netlify además cuesta 0 €.
*   **En contra**: Vercel de pago ronda los 20 $ al mes, cifra sin confirmar.
    Netlify pausa la web si se agota el cupo mensual y obliga a adaptar el almacén.
*   **Motivo del descarte**: Descartados por el autor: considera que un escaparate
    no es un uso comercial. Quedan como salida si Vercel cierra la web.

### Almacén: Supabase

*   **A favor**: base de datos, fotos y acceso de usuarios en un solo servicio.
*   **En contra**: el plan gratuito
    [se pausa tras una semana sin actividad](https://supabase.com/pricing).
*   **Motivo del descarte**: Descartado por el autor: una pausa dejaría la web sin
    funcionar justo cuando ella vuelve a entrar. Volvería a tener sentido si se
    añaden citas o fichas de clientes.

### Almacén: archivos en el repositorio de GitHub

*   **A favor**: historial completo y deshacer sencillo.
*   **En contra**: lo publicado no se ve hasta que la web se vuelve a generar, y el
    repositorio tendría que ser privado.
*   **Motivo del descarte**: Descartado por el autor: ella publicaría y no vería el
    resultado, y podría pensar que lo ha hecho mal.

### Publicación: recoger Instagram de forma automática

Se valoró como vía añadida al panel y también como sustituto suyo.

*   **A favor**: ella publica una sola vez y no aprende nada nuevo.
*   **En contra**: exige cuenta profesional, una app registrada en Meta y un permiso
    que [caduca a los 60 días](https://developers.facebook.com/docs/instagram-platform/reference/refresh_access_token/)
    si no se renueva. Puede duplicar tatuajes o traer fotos que no lo son.
*   **Motivo del descarte**: Descartada por el autor para la primera versión. Se
    puede añadir después usando la misma API.

### Acceso: enlace personal, cara o huella, o cuenta de Google

*   **A favor**: ninguno obliga a recordar una contraseña nueva.
*   **En contra**: el enlace depende de que Aitor esté disponible; la cara o la
    huella necesitan un registro previo; Google exige configurar un proyecto en su
    plataforma.
*   **Motivo del descarte**: Descartados por el autor, que eligió usuario y
    contraseña sin dar un motivo. El inconveniente se reduce con una sesión de 180
    días.

### Lanzamiento: versión recortada o compartida solo por enlace

*   **A favor**: menos trabajo inicial y menos exposición mientras se prueba.
*   **En contra**: no sirve como escaparate, que es el problema a resolver.
*   **Motivo del descarte**: Descartado por el autor: la web es la definitiva y está
    abierta desde el principio. Solo el alojamiento es provisional.

### Framework: SvelteKit o Astro

*   **A favor**: envían menos código al móvil que Next.js, lo que ayuda a llegar a 95
    en Lighthouse.
*   **En contra**: SvelteKit tiene menos ejemplos y componentes hechos. Astro
    necesita otra librería para el panel y los gestos.
*   **Motivo del descarte**: Descartados por el autor al elegir Next.js, que lleva
    integrado rehacer una sola página en Vercel y tiene más documentación. El peso
    se controla con un límite automático (ver [Comprobaciones](#comprobaciones)).

## Mejoras futuras

*   **Instagram.** Un programa podría recoger sus publicaciones y enviarlas por la
    misma API, sin cambiar la web. Exige que su cuenta sea profesional.
*   **Ayuda con los textos.** Que el panel proponga una descripción a partir de la
    foto.

## Detailed Implementation Plan

Este plan se ejecuta por fases. Cada una termina con la web funcionando y todas las
pruebas en verde. Las rutas son relativas a la raíz del repositorio, que hoy solo
contiene este documento, [`README.md`](../../README.md) y `.claude/settings.json`.

### Fase 0: elegir el diseño (bloquea todo lo demás)

No se crea ningún archivo de las fases siguientes hasta que exista
`docs/diseno/elegido.md` con la elección expresa de Aitor.

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `docs/diseno/marca.md` | Crear | Resumen de la marca personal, confirmado por ella. Es la base de las tres propuestas. |
| `docs/diseno/elegido.md` | Crear | Propuesta elegida, fecha y las palabras con las que Aitor la elige. Fija colores, letras, espacios, animaciones y composición de cada página, para que quien programe no tenga que decidirlos. |

Mientras el repositorio sea público, estos dos archivos también lo son.

### Decisiones comunes

*   **Versiones**: Node 22, Next.js 16.5, React 19.3 y TypeScript 6.0. TypeScript 7
    no es compatible todavía con `eslint-config-next`.
*   **Dependencias de la web**: `@vercel/blob`, `sharp` (procesar fotos),
    `@node-rs/argon2` (contraseña), `zod` (comprobar datos) y `client-zip`
    (descarga). No se añaden otras sin cambiar este documento.
*   **Dependencias de desarrollo**: `eslint`, `eslint-config-next`, `vitest`,
    `@playwright/test` y `@lhci/cli`.
*   **Idioma**: textos, rutas y nombres propios del proyecto en español.
*   **Orden**: portada y galería muestran primero lo más reciente. No hay filtros ni
    categorías.

Configuración, siempre fuera del repositorio:

| Variable | Para qué sirve |
| :--- | :--- |
| `SITIO_URL` | Dirección pública, para enlaces y buscadores |
| `ALMACEN` | `blob` en Vercel, `disco` en local y en las pruebas |
| `FOTOS_READ_WRITE_TOKEN`, `TEXTOS_READ_WRITE_TOKEN` | Acceso a cada espacio de Vercel Blob |
| `PANEL_USUARIO` | Usuario de ella |
| `PANEL_CONTRASENA_HASH` | Contraseña transformada con Argon2id, codificada en base64 porque el símbolo `$` se altera en los archivos de configuración |
| `SESION_SECRETO` | 32 bytes al azar para firmar la sesión |
| `AGENTE_CLAVE_HASH` | SHA-256 de la clave del agente |

### Fase 1: base, almacén y API

#### Archivos de base

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `package.json`, `package-lock.json` | Crear | Dependencias anteriores y los comandos `dev`, `build`, `start`, `lint`, `tipos`, `pruebas`, `e2e` y `rendimiento` |
| `tsconfig.json`, `next.config.ts`, `eslint.config.mjs` | Crear | Configuración estricta. Cabeceras de seguridad. Orden de no indexar en `/panel` y `/api` |
| `.gitignore`, `.env.example` | Crear | Excluir secretos y fotos locales. Lista de variables sin valores |
| `src/app/layout.tsx`, `src/app/page.tsx` | Crear | Mínimo necesario para arrancar. Se completan en la fase 3 |

#### Almacén

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `src/almacen/tipos.ts` | Crear | Contrato que cumplen las dos versiones |
| `src/almacen/blob.ts` | Crear | Versión para Vercel. Único archivo que usa `@vercel/blob` |
| `src/almacen/disco.ts` | Crear | Versión que guarda en `.datos/`, para trabajar y probar sin internet ni gasto |
| `src/almacen/index.ts` | Crear | Elige una según `ALMACEN` |
| `src/app/fotos-locales/[...ruta]/route.ts` | Crear | Sirve las fotos de `.datos/`. Responde 404 si `ALMACEN` no es `disco` |

El contrato es este:

```text
guardarFoto(nombre, tamaño, contenido)
urlFoto(nombre, tamaño)              -> dirección pública
borrarFoto(nombre)                   -> borra sus cinco archivos
listarFotos()                        -> nombre y fecha de cada una
leerTexto(id)                        -> publicación y versión, o nada
buscarTexto(inicioDelId)             -> publicación y versión, o nada
listarTextos()                       -> todas las publicaciones
crearTexto(publicación)              -> error si el id ya existe
cambiarTexto(publicación, versión)   -> error si la versión ya no es la última
borrarTexto(id)
```

*   Las fotos se guardan en `fotos/<nombre>/`, con un nombre al azar de 32
    caracteres. Los archivos son `original.jpg`, `400.webp`, `800.webp`, `1600.webp`
    y `compartir.jpg`.
*   Los textos se guardan en `textos/<id>.json` y se leen siempre sin caché.
*   La versión es la marca (ETag) que Vercel Blob da a cada archivo. En `disco.ts` es
    un resumen del contenido.

#### Reglas y seguridad

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `src/publicaciones/esquema.ts` | Crear | Formato y límites de una publicación |
| `src/publicaciones/servicio.ts` | Crear | Crear, corregir, ocultar, borrar y limpiar fotos sueltas. Lo usan todas las rutas |
| `src/publicaciones/fotos.ts` | Crear | Comprobar, girar, quitar datos ocultos y crear las copias |
| `src/acceso/sesion.ts` | Crear | Crear, comprobar y renovar la sesión |
| `src/acceso/quien.ts` | Crear | Decide si una petición es de ella, del agente o de nadie |
| `src/errores.ts` | Crear | Tabla única de errores |

Reglas que deben cumplir:

*   **Límites**: descripción de 1 a 2.000 caracteres, de 1 a 10 fotos y texto
    alternativo de hasta 300. Si falta, se usan los primeros 120 caracteres de la
    descripción.
*   **`id`**: UUID versión 4 creado por quien publica.
*   **`nombre_corto`**: las cinco primeras palabras de la descripción, sin tildes y
    unidas con guiones, más los ocho primeros caracteres del `id`. Con ellos,
    `buscarTexto` encuentra la publicación sin leerlas todas.
*   **Fotos admitidas**: JPEG, PNG, WebP y AVIF. HEIC se rechaza con
    `formato_no_admitido`, porque el servidor no puede abrirlo. El panel ya convierte
    las fotos a JPEG.
*   **Copias**: `original.jpg` con calidad 85 y 3000 px como máximo; WebP con calidad
    80; `compartir.jpg` con calidad 80.
*   **Borrar**: primero el texto y después las fotos. Si falla lo segundo, el tatuaje
    ya no se ve y las fotos caen en la limpieza.
*   **Limpieza**: tras crear una publicación, y sin hacer esperar a quien publica, se
    borran las fotos sin publicación de más de 24 horas.
*   **Sesión**: cookie firmada, inaccesible para el código de la página, con
    `Secure` y `SameSite=Lax`. Caduca a los 180 días y se renueva si tiene más de
    uno. La firma incluye el hash de la contraseña, así que cambiarla cierra todas
    las sesiones.
*   **Agente**: cabecera `Authorization: Bearer <clave>`, comparada en tiempo
    constante.
*   **Peticiones con cookie que modifican datos**: se rechazan si la cabecera
    `Origin` no coincide con la web.

#### Rutas de la API

| Archivo | Acción | Operaciones |
| :--- | :--- | :--- |
| `src/app/api/sesion/route.ts` | Crear | `POST` entra, `DELETE` sale |
| `src/app/api/fotos/route.ts` | Crear | `POST` sube una foto |
| `src/app/api/publicaciones/route.ts` | Crear | `GET` lista, `POST` crea |
| `src/app/api/publicaciones/[id]/route.ts` | Crear | `PATCH` corrige, `DELETE` borra |
| `src/app/api/publicaciones/[id]/visible/route.ts` | Crear | `PUT` oculta o muestra |
| `src/app/api/descarga/route.ts` | Crear | `GET` envía el ZIP con los textos y `original.jpg` de cada foto |

*   `POST /api/publicaciones` responde 201 al crear y 200 con la publicación existente
    si el `id` se repite.
*   `PATCH` recibe `version` junto a los cambios. Solo admite `descripcion` y
    `texto_alternativo`.
*   Todo cambio rehace la portada, la galería, la página del tatuaje y la lista para
    buscadores.

Errores, con el formato `{ "codigo": "...", "mensaje": "..." }`:

| Código | HTTP | Mensaje para ella |
| :--- | :--- | :--- |
| `no_autorizado` | 401 | Tienes que volver a entrar. |
| `credenciales_incorrectas` | 401 | El usuario o la contraseña no son correctos. |
| `no_permitido` | 403 | No puedes hacer esto. |
| `no_encontrado` | 404 | Este tatuaje ya no existe. |
| `version_antigua` | 409 | Alguien lo ha cambiado hace un momento. Míralo otra vez. |
| `foto_demasiado_grande` | 413 | La foto pesa demasiado. |
| `formato_no_admitido` | 415 | Esta foto no se puede usar. Prueba con otra. |
| `datos_no_validos` | 422 | Falta algo por rellenar. |
| `falta_permiso_cliente` | 422 | Confirma que el cliente está de acuerdo. |
| `error_interno` | 500 | Algo ha fallado. Prueba otra vez en un momento. |

#### Herramientas y documentación

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `scripts/crear-contrasena.ts` | Crear | Genera cuatro palabras al azar y muestra la contraseña y su hash, sin guardarlos |
| `scripts/crear-clave-agente.ts` | Crear | Genera una clave de 32 bytes y su hash |
| `docs/api-agente.md` | Crear | Cómo publicar con la API, con ejemplos y errores |

### Fase 2: panel

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `src/app/panel/entrar/page.tsx` | Crear | Usuario y contraseña, preparados para que el móvil los guarde |
| `src/app/panel/(dentro)/layout.tsx` | Crear | Exige sesión y muestra la navegación entre las dos pantallas |
| `src/app/panel/(dentro)/page.tsx` | Crear | Pantalla "Publicar" |
| `src/app/panel/(dentro)/tatuajes/page.tsx` | Crear | Pantalla "Mis tatuajes" y enlace "Descargar todo" |
| `src/app/panel/manifest.webmanifest/route.ts` | Crear | Instalar el panel con su icono y abrirlo en "Publicar" |
| `src/panel/formulario-publicar.tsx` | Crear | Fotos, frase, casilla, botón y estados de subida |
| `src/panel/publicado.tsx` | Crear | Confirmación con "Ver" y "Deshacer" |
| `src/panel/ficha-editar.tsx` | Crear | Corregir, ocultar, mostrar y borrar para siempre |
| `src/panel/reducir-foto.ts` | Crear | Reducir a 3000 px y convertir a JPEG en el móvil. Si supera 4 MB, repite con calidad 75 |

*   El botón "Publicar" se activa cuando hay foto, texto y casilla marcada.
*   Las fotos se suben de una en una, con el avance a la vista. Al reintentar solo se
    suben las que faltan y se mantiene el mismo `id`.
*   Si la sesión caduca, vuelve a la pantalla que estaba usando después de entrar.
*   "Borrar para siempre" pide una segunda confirmación.

### Fase 3: web pública

Los archivos aplican `docs/diseno/elegido.md`.

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `src/estilos/base.css` | Crear | Colores, letras y espacios del diseño elegido |
| `src/app/layout.tsx` | Modificar | Estilos, letras alojadas en la propia web y colores de la barra del móvil |
| `src/app/page.tsx` | Modificar | Portada con los tatuajes más recientes |
| `src/app/tatuajes/page.tsx` | Crear | Galería completa |
| `src/app/tatuajes/[nombre]/page.tsx` | Crear | Un tatuaje. Responde 404 si está oculto o borrado |
| `src/app/legal/page.tsx` | Crear | Aviso legal y privacidad, enlazado en todas las páginas |
| `src/app/not-found.tsx` | Crear | Página de error con vuelta a la galería |
| `src/app/manifest.ts`, `src/app/robots.ts`, `src/app/sitemap.ts` | Crear | Instalación, reglas y lista de páginas para buscadores |
| `src/web/foto.tsx` | Crear | Elige la copia adecuada a cada pantalla y reserva su hueco para que la página no salte |
| `src/web/galeria.tsx` | Crear | Cuadrícula que recuerda su posición al volver |
| `src/web/visor.tsx` | Crear | Deslizar entre fotos con el dedo, el ratón o el teclado |

### Fase 4: puesta en marcha

| Archivo | Acción | Contenido y motivo |
| :--- | :--- | :--- |
| `.github/workflows/comprobaciones.yml` | Crear | Ejecuta todas las comprobaciones en cada cambio |
| `docs/puesta-en-marcha.md` | Crear | Pasos en Vercel: proyecto, cuatro espacios (dos reales y dos de prueba), variables y límite de 5 intentos por minuto en `/api/sesion`. Incluye cambiar la contraseña y la revisión mensual |
| [`README.md`](../../README.md) | Modificar | Qué es el proyecto, cómo arrancarlo y enlaces a los documentos |

La web se abre cuando están resueltos los dos puntos de
[Antes de abrirla](#antes-de-abrirla).

### Comprobaciones

| Archivo | Qué comprueba |
| :--- | :--- |
| `vitest.config.ts`, `playwright.config.ts`, `lighthouserc.json` | Configuración de las pruebas |
| `pruebas/unidad/fotos.test.ts` | La ubicación desaparece, los tamaños son los previstos, la foto queda derecha y HEIC se rechaza |
| `pruebas/unidad/servicio.test.ts` | Un `id` repetido no duplica, dos correcciones a la vez dan `version_antigua`, borrar elimina los cinco archivos y la limpieza respeta las fotos recientes |
| `pruebas/unidad/acceso.test.ts` | Sesión caducada, alterada o con contraseña cambiada. Origen ajeno. Clave del agente anulada |
| `pruebas/unidad/almacen.test.ts` | Las mismas pruebas para `disco.ts` y, si hay acceso, para `blob.ts` en los espacios de prueba |
| `pruebas/e2e/publicar.spec.ts` | Recorridos 1 y 2, con corte de conexión incluido |
| `pruebas/e2e/agente.spec.ts` | Recorrido 3. El agente no puede ocultar, borrar ni descargar |
| `pruebas/e2e/visitante.spec.ts` | Recorrido 4 a 320, 390, 768, 1280 y 1920 px, y en horizontal a 844 × 390. Sin desplazamiento lateral y con botones de 44 px |
| `pruebas/e2e/retirar.spec.ts` | Recorrido 5. Tras borrar, el almacén no conserva ninguna copia |

Las pruebas de `unidad` y `agente.spec.ts` se escriben en la fase 1; `publicar` y
`retirar`, en la fase 2; `visitante` y las de Lighthouse, en la fase 3.

Criterios para dar el trabajo por terminado:

*   **Rendimiento**: Lighthouse en móvil, mediana de cinco pasadas en cada tipo de
    página, con 60 tatuajes de ejemplo. Nota de 95 o más, LCP hasta 2,5 s y CLS hasta
    0,1.
*   **Respuesta al toque**: Lighthouse no mide INP. Playwright mide el retraso al
    abrir un tatuaje y al pasar de foto con el procesador ralentizado cuatro veces.
    El límite es 200 ms.
*   **Peso**: hasta 180 KB de código comprimido por página pública. Una web Next.js
    vacía envía unos 140 KB, medidos el 2026-12-29 con la versión 16.5.3, así que
    quedan 40 KB para el diseño.
*   **Móvil real**: probar los cinco recorridos en un iPhone y en un Android,
    instalado y en el navegador.
*   **Prueba con ella**: publica un tatuaje en menos de un minuto, sin ayuda, la
    primera vez que ve el panel. Si no lo consigue, se cambia el panel.

--------------------------------------------------------------------------------

*Drafted with EGM*
