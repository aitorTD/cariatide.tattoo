# Web de cariatide.tattoo

*   **Autor:** Aitor
*   **Estado:** Propuesto, revisado y corregido
*   **Fecha:** 2026-12-30

--------------------------------------------------------------------------------

## Resumen

Una web para mostrar los tatuajes de
[cariatide.tattoo](https://www.instagram.com/cariatide.tattoo/), que es el nombre
artístico de una tatuadora y el de su cuenta de Instagram, no un dominio comprado.
Aitor encarga la web, elige el diseño y se ocupa del mantenimiento. Ella publica.

La web tiene tres partes:

1.  **La web pública**, donde cualquiera ve los tatuajes.
2.  **Un panel privado**, donde ella sube fotos con una descripción desde el móvil.
3.  **Una API** (una puerta de entrada para programas), con la que un agente puede
    publicar en su lugar. El **agente** es un programa externo, por ejemplo un
    asistente de IA. No forma parte de este proyecto.

La primera versión incluye todo lo que describe este documento. Solo el alojamiento
es provisional: empieza en el plan gratuito de Vercel, un servicio que aloja webs.

La apariencia se trabaja aparte y se elige entre tres propuestas (ver
[Condición previa](#condición-previa-elegir-el-diseño)).

Dos palabras se usan siempre igual: **tatuaje** es cada trabajo publicado, con su
descripción y sus fotos, y **ficha** son los datos guardados de un tatuaje.

## El problema

Todo el trabajo de la tatuadora está solo en Instagram. Eso tiene tres consecuencias:

*   Los tatuajes se ven en la misma cuadrícula que los de cualquier otra cuenta.
*   Si la cuenta se bloquea o se pierde, se pierde el único escaparate.
*   No hay un sitio que enseñar fuera de Instagram.

La dificultad principal no es técnica. La web solo sirve si se actualiza, así que el
panel debe poder usarse sin formación previa. La solución se juzga primero por eso y
después por su aspecto.

## Condición previa: elegir el diseño

**Resuelta el 2026-12-30: Aitor eligió El mirador.** El diseño está en
[`docs/diseno/elegido.md`](../diseno/elegido.md). Queda pendiente que ella pruebe la
[maqueta del panel](../diseno/maqueta.md); si algo la frena, se cambia también en el
panel definitivo.

**No se construye nada hasta que Aitor elija un diseño de forma expresa.** Esto
incluye la web pública, el panel, la API y la puesta en marcha en Vercel. La única
excepción es la maqueta del paso 3, que no guarda nada y se tira después.

El orden es este:

1.  **Analizar su marca personal en Instagram.** Se estudia cómo se presenta ella:
    el nombre "cariátide" y lo que evoca, la foto de perfil, la biografía, el tono
    con el que escribe, los colores de la cuenta, las portadas de las historias
    destacadas y lo que enseña de sí misma. El resultado es un resumen corto, que
    ella confirma o corrige antes de seguir.
2.  **Presentar tres propuestas**, cada una justificada con ese resumen. Cada una
    parte de un rasgo distinto de la marca, no solo de otros colores o letras.
    Muestra la portada, la galería y la página de un tatuaje, en móvil y en
    ordenador, con fotos reales de la cuenta.
3.  **Probar el panel con ella.** Mientras se preparan las propuestas, ella usa en su
    móvil una maqueta de la pantalla "Publicar" que se puede tocar. Si no consigue
    publicar sola en menos de un minuto, se cambia la maqueta y se repite.
4.  **Aitor elige una propuesta.** Si ninguna convence, se hacen otras. La propuesta
    elegida se completa con el panel, el icono, la página de error y la galería
    vacía.

**El estilo de la web no sale de los tatuajes.** Los motivos, la técnica y los
colores de los trabajos no se usan como fuente para el diseño: son el contenido que
la web enseña. El objetivo es que la web siga siendo reconocible aunque ella cambie
de estilo al tatuar.

Las propuestas se hacen con otra herramienta de diseño. Un dibujo no se puede medir
con Lighthouse, así que cada propuesta debe caber en este presupuesto:

| Parte | Máximo por página |
| :--- | :--- |
| Tipografías | 2 archivos, 100 KB en total |
| Imagen principal en móvil | 200 KB |
| JavaScript propio, incluidas las animaciones | 40 KB comprimidos |

La velocidad se mide de verdad en la elegida, al construirla.

## Objetivos

### Que ella pueda usarlo

*   Publica un tatuaje de una foto en menos de un minuto, desde que abre el panel
    hasta que ve "Publicado", con conexión 4G y en una sola pantalla.
*   Lo consigue la primera vez sin que nadie se lo explique.
*   Puede deshacer lo último que ha publicado con un toque.
*   Escribe su usuario y su contraseña una vez. La sesión dura 180 días y se renueva
    con el uso.

### Que un agente pueda publicar por ella

*   Un agente publica fotos con su descripción a través de la API.
*   Usa una clave propia, que se puede anular sin afectar al acceso de ella.
*   Esa clave solo permite crear. No puede corregir ni borrar lo ya publicado.

### Que sea rápida

Se mide en la portada, la galería y la página de un tatuaje:

| Medida | Qué significa | Límite |
| :--- | :--- | :--- |
| Lighthouse, rendimiento en móvil | Resultado de 0 a 100 de una herramienta de Google | 95 o más |
| LCP | Tiempo hasta ver la imagen principal | 2,5 s o menos |
| INP | Retraso al responder a un toque | 200 ms o menos |
| CLS | Cuánto se mueve la página al cargar | 0,1 o menos |

Los límites de LCP, INP y CLS son los que Google considera
[buenos](https://web.dev/articles/defining-core-web-vitals-thresholds). Google los
calcula con visitas reales, y esta web tendrá pocas al principio. Por eso el criterio
de aceptación son las pruebas propias (ver [Comprobaciones](#comprobaciones)).

### Que se adapte a cualquier pantalla

*   Funciona desde 320 px de ancho (móvil pequeño) hasta 1920 px (monitor), sin
    desplazamiento horizontal ni textos cortados.
*   Los botones miden al menos 44 × 44 px en pantallas táctiles.
*   Ningún texto ni botón queda tapado por la muesca o los bordes redondeados del
    móvil, en vertical ni en horizontal.

### Que parezca una aplicación más que una web

*   Pasar de la galería a un tatuaje y volver no deja la pantalla en blanco, y al
    volver la galería está en el mismo punto.
*   Las fotos se pasan deslizando el dedo.
*   Cada tatuaje conserva su propia dirección, para compartirlo y para que lo
    encuentren los buscadores.
*   El panel se instala en la pantalla de inicio y se abre sin la barra del
    navegador. La web pública consigue lo anterior en el navegador normal, sin
    instalarla.

### Que proteja la intimidad

*   La web no muestra datos personales: ni nombre real, apellidos, NIF, dirección ni
    teléfono. Solo el nombre artístico y el enlace a Instagram.
*   Se borra la ubicación que los móviles guardan dentro de cada foto, antes de
    almacenarla.
*   Ella solo sube fotos de clientes que ya han dado permiso, igual que en Instagram.
    El panel no lo pregunta.

### Que se pueda trasladar

*   El alojamiento cabe en el plan gratuito.
*   Aitor puede descargar todas las fotos, con un máximo de 3000 px de lado, y todas
    las fichas, en JPEG y JSON, y volver a montar la web con esa copia.
*   Cerrar la web de forma voluntaria no pierde ningún tatuaje. Un cierre por parte
    de Vercel puede perder lo publicado desde la última copia, un mes como máximo.

## Fuera de alcance

*   **Decidir la apariencia.** Colores, letras, composición y animaciones salen de la
    propuesta elegida.
*   **Citas, precios, pagos y botón de WhatsApp.** La web es un escaparate: enseña
    tatuajes y no invita a contratar. El único contacto es un enlace a Instagram.
*   **Dominio y servidor propios.** Se valoran en la revisión.
*   **Construir el agente.** La web ofrece la API y su documentación. De dónde saca el
    agente las fotos y cómo redacta los textos queda fuera.
*   **Cambiar las fotos de un tatuaje publicado.** Se borra y se publica otra vez.
*   **Conexión automática con Instagram**, en cualquiera de los dos sentidos.
*   **Funcionar sin internet.**
*   **Otros idiomas.** La web está solo en español.
*   **Tienda, comentarios, cuentas de visitantes y varios tatuadores.**

## Preguntas abiertas

| Pregunta | Quién la resuelve | Qué bloquea |
| :--- | :--- | :--- |
| Fotos reales de tatuajes, para sustituir las de ejemplo | Aitor | Comprobar el diseño elegido con trabajos suyos |
| Si el [resumen de la marca](../diseno/marca.md) es correcto y por qué eligió ese nombre | Ella | Los textos de la portada |
| Cómo le va con la [maqueta del panel](../diseno/maqueta.md) | Aitor y ella | Dar por bueno el panel |
| Si su móvil es iPhone o Android | Aitor | Los pasos para instalar el panel |
| Cuántos tatuajes antiguos hay y cuántas fotos suman | Aitor | La carga inicial: caben unas 500 fotos en total |

## Recorridos principales

### Recorrido 1: ella publica un tatuaje

*   **Dado**: Aitor le ha dejado el panel instalado y con la sesión abierta.
*   **Cuando**: abre el panel, elige una o varias fotos, escribe la descripción y toca
    "Publicar".
*   **Entonces**: ve "Publicado" con la miniatura y dos botones, "Ver" y "Deshacer".
    El tatuaje ya aparece en la web pública.

### Recorrido 2: falla la conexión mientras publica

*   **Dado**: ha elegido la foto y escrito la descripción.
*   **Cuando**: se corta internet al tocar "Publicar".
*   **Entonces**: la foto y el texto siguen en pantalla, junto a "No se ha podido
    subir. Reintentar". Al reintentar se publica lo que hay en pantalla en ese
    momento, sin crear un tatuaje repetido.

### Recorrido 3: un agente publica por ella

*   **Dado**: el agente tiene su clave, las fotos y la descripción.
*   **Cuando**: envía el tatuaje a la API.
*   **Entonces**: recibe la dirección del tatuaje, que ya está publicado. En el panel,
    ella lo ve marcado como "Subido por el agente" y puede corregirlo o borrarlo.

### Recorrido 4: un visitante mira los tatuajes

*   **Dado**: ha recibido el enlace y lo abre en el móvil.
*   **Cuando**: baja por la galería, toca un tatuaje, desliza entre sus fotos y vuelve
    atrás.
*   **Entonces**: la galería sigue en el mismo punto y ninguna pantalla se queda en
    blanco por el camino.

### Recorrido 5: ella quita un tatuaje

*   **Dado**: hay un tatuaje publicado con sus fotos.
*   **Cuando**: ella toca "Borrar" y lo confirma.
*   **Entonces**: desaparece de la web y se eliminan del almacén todos los archivos de
    esas fotos. Si algo falla, el tatuaje deja de verse igualmente y sigue en su lista
    como "Sin terminar de borrar", con un botón para reintentar.

## Plan técnico

### Vista general

Todo está en un solo proyecto de Vercel, hecho con Next.js. Los visitantes reciben
páginas generadas por adelantado. Las peticiones del panel y del agente ejecutan
código en el servidor.

```text
 Visitante ──▶ Páginas generadas ◀── se rehacen ──┐
     │                                            │
     │ fotos                                      │
     ▼                                            │
 Almacén: espacio público    ◀── copias ──┐       │
 Almacén: espacio privado    ◀── original ┤       │
                             ◀── fichas ──┤       │
                                          │       │
 Ella ─── sesión ──┐                      │       │
                   ├──▶ API ──────────────┴───────┘
 Agente ── clave ──┘
```

### La web pública

Tiene tres tipos de página: portada, galería y tatuaje.

*   **Cómo se rehacen.** Las tres leen la misma lista de fichas, guardada en la caché
    de Next.js. Al crear, corregir o borrar, la API marca esa lista como caducada y
    cada página se rehace en la visita siguiente, que ya recibe el cambio.
*   **Direcciones.** Cada tatuaje está en `/tatuajes/<codigo>`, un código corto al azar
    que no cambia nunca. No lleva palabras de la descripción, para que un nombre
    escrito por error no quede fijado en la dirección.
*   **Encontrar un tatuaje.** Se filtra por zona del cuerpo o se busca una palabra de la
    descripción. Lo hace el móvil con la lista completa, que se descarga una vez, sin
    gastar lecturas del almacén.
*   **Pasar de una pantalla a otra.** Portada, galería y tatuaje llegan ya escritas desde
    el servidor. A partir de ahí la web cambia de pantalla sin pedir otra página, para que
    el cielo y las fotos no se corten.
*   **Buscadores.** El título de cada página son las primeras palabras de la
    descripción, y su imagen, la primera foto. Hay un `sitemap.xml`. El panel y la API
    quedan fuera de los buscadores.
*   **Cerrada hasta la apertura.** Mientras la variable `WEB_ABIERTA` no valga `si`,
    solo quien tiene la sesión del panel ve la web. Los demás ven una página sencilla
    con el nombre artístico y el enlace a Instagram, y se pide a los buscadores que no
    la recojan.

### El panel

Tras entrar, tiene dos pantallas:

1.  **Publicar.** Es la que se abre siempre. Fotos, descripción, zona del cuerpo y botón.
    La zona se puede dejar sin elegir.
2.  **Mis tatuajes.** Lista con miniaturas. Al tocar uno se puede corregir la
    descripción y la zona, o borrarlo, con una confirmación.

"Deshacer" borra lo recién publicado y devuelve el formulario con las fotos y la
descripción puestas. No hay una opción de ocultar: así ella no tiene que saber que
ocultar un tatuaje dejaría sus fotos accesibles.

### Acceso

| Quién | Cómo entra | Qué puede hacer |
| :--- | :--- | :--- |
| Ella | Usuario y contraseña | Crear, ver, corregir y borrar |
| Agente | Clave secreta en cada petición | Crear, hasta 10 tatuajes al día |
| Aitor | Claves del almacén, desde su ordenador | Cargar los antiguos, copiar y restaurar |

*   **Una sola usuaria.** No hay registro ni pantalla de "he olvidado la contraseña".
    Si la pierde, Aitor crea otra.
*   **La contraseña** la genera Aitor: cinco palabras al azar de una lista de 2.048,
    unos 36.000 billones de combinaciones. Se puede escribir sin tildes ni mayúsculas. Se guarda transformada con `scrypt`, que ya
    viene con Node, con los valores que
    [recomienda OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).
    OWASP prefiere Argon2id, pero exige una dependencia más y aquí la contraseña ya es
    larga, al azar y con intentos limitados.
*   **Los secretos** se guardan en la configuración de Vercel, nunca en el repositorio.
    Cambiar uno exige volver a desplegar y borrar los despliegues anteriores, que
    podrían seguir aceptando el antiguo.

### La API

| Operación | Quién | Qué hace |
| :--- | :--- | :--- |
| `POST /api/fotos` | Ella, agente | Sube una foto y devuelve su nombre y sus medidas |
| `POST /api/tatuajes` | Ella, agente | Crea un tatuaje con la descripción y los nombres de sus fotos |
| `GET /api/tatuajes` | Ella | Lista todos |
| `PATCH /api/tatuajes/{id}` | Ella | Corrige la descripción y la zona |
| `DELETE /api/tatuajes/{id}` | Ella | Borra la ficha y las fotos |
| `POST /api/sesion`, `DELETE /api/sesion` | Ella | Entrar y salir |

*   **Sin repetidos.** Quien publica genera el `id` antes de enviar. Si ella repite el
    envío con el mismo `id`, se guarda lo último que envía. Si lo repite el agente,
    recibe el tatuaje que ya existe, sin cambios.
*   **Errores.** Cada error de la API lleva un código fijo y una frase en español que
    el panel puede mostrar tal cual.

### Qué ocurre al publicar

1.  El móvil reduce cada foto a 3000 px de lado como máximo y 4 MB, y descarta sus
    metadatos (EXIF), entre ellos la ubicación. Vercel rechaza los envíos de más de
    [4,5 MB](https://vercel.com/docs/functions/limitations).
2.  Cada foto se envía por separado. La API comprueba que es una imagen, vuelve a
    quitar los metadatos y guarda seis archivos: el original reducido, en el espacio
    privado, y cinco copias para la web, en el público.
3.  Con todas las fotos guardadas, se envía la descripción. El tatuaje no existe hasta
    este paso, así que nunca aparece a medias.
4.  La API marca las páginas como caducadas y responde con la dirección del tatuaje.

Las fotos sueltas de un envío fallido las borra Aitor en la revisión mensual.

### El almacén

Es la única parte que conoce Vercel Blob, el servicio de archivos de Vercel. El resto
de la web le pide guardar, leer o borrar.

Usa dos espacios:

*   **Público.** Las copias de cada foto que usa la web. Los nombres son largos y al
    azar, y un archivo nunca se sobrescribe.
*   **Privado.** Los originales y las fichas. Así nadie puede deducir la dirección de
    la foto grande a partir de la miniatura.

**Todas las fichas están en un solo archivo**, `tatuajes.json`. Rehacer la web cuesta
una lectura, haya diez tatuajes o quinientos. Antes de cada cambio se guarda la versión
anterior en `tatuajes-anterior.json`, por si el archivo se estropea. Si dos cambios
coinciden, Vercel Blob rechaza el segundo, y el almacén vuelve a leer y lo repite sin
que nadie lo note.

Cada ficha contiene:

```json
{
  "id": "identificador único creado por quien publica",
  "codigo": "k3v9x2m7qd",
  "descripcion": "texto que escribe ella o el agente",
  "zona": "hombro",
  "fotos": [
    {
      "nombre": "8f3k…-2400x3000-d4a198",
      "ancho": 2400,
      "alto": 3000,
      "tono": "d4a198"
    }
  ],
  "origen": "panel | agente | carga",
  "fecha": "fecha del tatuaje; ordena la galería",
  "subido": "fecha en que se subió a la web",
  "borrando": false
}
```

`zona` puede estar vacía. `tono` es el color medio de la foto y pinta su hueco mientras llega.
`fecha` y `subido` coinciden, salvo en los tatuajes antiguos, que llevan la fecha de su
publicación en Instagram.

### Consumo del plan gratuito

Límites de Vercel Blob
[cada mes](https://vercel.com/docs/vercel-blob/usage-and-pricing): 2.000 escrituras,
10.000 lecturas y 10 GB de descargas, con 1 GB de espacio. Listar archivos cuenta como
escritura y borrarlos no gasta. **Al superar uno, Vercel corta el acceso a las fotos
durante 30 días.**

| Acción | Escrituras | Lecturas |
| :--- | ---: | ---: |
| Subir una foto | 6 | 1 |
| Crear un tatuaje | 2 | 2, más 1 por foto |
| Corregir | 2 | 2 |
| Borrar | hasta 4 | 3 |
| Visitar una página ya generada, o una dirección inventada | 0 | 0 |
| Descargar una foto que no está en la caché de Vercel | 0 | 1 |

*   **Tope de escrituras.** La API rechaza fotos nuevas al llegar a 220 en un mes. Aun
    con un tatuaje por foto son 1.760 escrituras, y quedan 240 para lo demás.
*   **Espacio.** Se estiman 2 MB por foto con sus copias, sin medir todavía: caben unas
    500 fotos. El programa mensual avisa al llegar a 800 MB.
*   **Descargas.** Las miniaturas se descargan según se acercan a la pantalla, no todas
    a la vez. El peso real de una visita se mide en la fase 3, y con él se calcula
    cuántas visitas caben al mes.

### Riesgos y límites

*   **Que ella abandone el panel.** Es el riesgo principal. Se prueba una maqueta antes
    de construir, y la [revisión](#alojamiento-y-revisión) dice qué hacer si ocurre.
*   **Publicar dos veces.** Tendrá que subir cada tatuaje a Instagram y a la web. Se
    acepta; si en la revisión resulta ser el motivo de que no publique, se valora
    recoger Instagram.
*   **Uso comercial.** El plan gratuito de Vercel es solo para
    [uso personal o no comercial](https://vercel.com/legal/terms), y Vercel llama
    comercial a lo que busca un
    [beneficio económico](https://vercel.com/docs/limits/fair-use-guidelines) de alguien
    implicado en el proyecto. Aitor considera que un escaparate que no vende nada no lo
    es, y acepta el riesgo. Si Vercel cierra la web, se monta en su plan de pago o en
    Netlify con la última copia.
*   **Cambiar de dirección rompe los enlaces.** La dirección `.vercel.app` se pierde si
    se cambia de alojamiento, y con ella los enlaces compartidos y lo ganado en
    buscadores. Se acepta al no comprar un dominio.
*   **Piezas que dependen de Vercel.** Además del almacén, habría que rehacer el límite
    de intentos, los secretos y el despliegue.
*   **Picos de tráfico.** Una visita masiva o un programa que recorra la web puede
    agotar los 10 GB antes de que nadie lo vea. No hay freno automático. Se comprueba en
    la puesta en marcha si el plan gratuito envía avisos de consumo.
*   **Clave del agente robada.** Quien la tenga puede publicar hasta el tope diario y
    subir fotos sueltas hasta agotar el cupo. No puede cambiar ni borrar nada. Se anula
    la clave.
*   **Adivinar la contraseña.** Se limita a 5 intentos por minuto con la única
    [regla de límite](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
    del plan gratuito.
*   **Fotos borradas.** Vercel tarda hasta
    [60 segundos](https://vercel.com/docs/vercel-blob) en retirarlas de su red. Quien ya
    las vio puede conservarlas en su navegador o haberlas guardado.
*   **Un solo contacto.** Si se pierde la cuenta de Instagram, la web sigue enseñando
    los tatuajes, pero sin forma de contactar hasta que se cambie el enlace.
*   **Una sola persona de mantenimiento.** Copias, claves y revisiones dependen de Aitor.
    Los pasos quedan escritos para que pueda hacerlos otra persona.

### Alojamiento y revisión

La web está en una dirección gratuita que termina en `.vercel.app`, sin comprar dominio.
Desde que se abre, la ve cualquiera y puede aparecer en buscadores.

**Un mes después de abrirla** se revisa. Solo cuentan los tatuajes que publica ella
desde el panel, no los del agente ni la carga inicial:

| Resultado | Qué se decide |
| :--- | :--- |
| Tres o más sin ayuda, y dice que quiere seguir | La web se queda. Se decide si comprar dominio o cambiar de alojamiento |
| Uno o dos | Se le pregunta qué la frena, se corrige y se revisa otra vez al mes |
| Ninguno | Se elige entre que publique el agente, recoger Instagram o cerrarla |

## Alternativas consideradas

### Herramienta: seguir solo con Instagram

*   **A favor**: no cuesta nada y ella ya la usa.
*   **En contra**: no resuelve ninguno de los tres problemas.
*   **Motivo del descarte**: el escaparate seguiría dependiendo de una sola cuenta.

### Herramienta: un creador de webs ya hecho

Servicios como Squarespace o WordPress.com, con plantillas y panel incluidos.

*   **A favor**: menos mantenimiento y un panel ya probado.
*   **En contra**: la apariencia depende de plantillas y el panel trae más opciones de las
    que ella necesita.
*   **Motivo del descarte**: no permiten un panel de una sola pantalla para publicar, que
    es la respuesta al riesgo principal.

### Herramienta: un gestor de contenidos con panel propio (Sanity)

*   **A favor**: el plan gratuito incluye
    [100 GB](https://www.sanity.io/pricing) para fotos y otros 100 GB de descargas.
*   **En contra**: añade otra empresa y otra cuenta.
*   **Motivo del descarte**: su red
    [conserva sin plazo](https://www.sanity.io/docs/apis-and-sdks/asset-cdn) las fotos
    borradas. Incumple el Recorrido 5.

### Alojamiento: servidor propio

*   **A favor**: sin límites de uso comercial ni cupos.
*   **En contra**: cuota anual, y alguien tiene que actualizarlo y vigilarlo.
*   **Motivo del descarte**: Descartado por el autor: no quiere pagar antes de saber si a
    ella le sirve la web.

### Alojamiento: Cloudflare

*   **A favor**: su almacén gratuito incluye
    [10 GB, un millón de escrituras y descargas sin límite](https://developers.cloudflare.com/r2/pricing/).
*   **En contra**: las direcciones públicas sin dominio propio
    [no son para uso real](https://developers.cloudflare.com/r2/buckets/public-buckets/) y
    tienen un límite variable.
*   **Motivo del descarte**: necesita un dominio, que no se compra. Si algún día se compra,
    es la primera opción que revisar.

### Alojamiento: Netlify gratis o Vercel de pago

*   **A favor**: los dos [admiten uso comercial](https://www.netlify.com/pricing/). Netlify
    además cuesta 0 €.
*   **En contra**: Netlify
    [pausa todas las webs de la cuenta](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/)
    al agotar el cupo del mes, no solo las fotos. Vercel de pago tiene cuota mensual.
*   **Motivo del descarte**: el corte de Netlify es más grave que el de Vercel, y no se
    quiere pagar. Quedan como salida si Vercel cierra la web.

### Almacén: Supabase

*   **A favor**: base de datos, fotos y acceso de usuarios en un solo servicio.
*   **En contra**: el plan gratuito
    [se pausa tras una semana sin actividad](https://supabase.com/pricing).
*   **Motivo del descarte**: Descartado por el autor: una pausa dejaría la web sin
    funcionar justo cuando ella vuelve a entrar.

### Almacén: archivos en el repositorio de GitHub

*   **A favor**: historial completo y deshacer sencillo.
*   **En contra**: lo publicado no se ve hasta que la web se vuelve a generar.
*   **Motivo del descarte**: Descartado por el autor: ella publicaría y no vería el
    resultado, y podría pensar que lo ha hecho mal.

### Almacén: una ficha por archivo

*   **A favor**: dos cambios a tatuajes distintos nunca coinciden.
*   **En contra**: cada cambio obliga a leer todas las fichas. En el peor caso, el cupo
    de lecturas se agotaría al subir unos 70 tatuajes en un mes.
*   **Motivo del descarte**: puede provocar el corte de 30 días.

### Fotos: sin miniatura propia

*   **A favor**: una escritura menos por foto y un tope mensual de 250 en vez de 220.
*   **En contra**: la tira de miniaturas y la pared enseñan hasta cuarenta a la vez. Con la
    copia de 480 px pesan unas cinco veces más.
*   **Motivo del descarte**: la velocidad pesa más que 30 fotos al mes que no se van a usar.

### Fotos: el servicio de imágenes de Next.js

*   **A favor**: solo habría que guardar un archivo por foto.
*   **En contra**: tiene su propio cupo, que depende de las visitas.
*   **Motivo del descarte**: las copias tienen un coste fijo al publicar, que se puede
    limitar. El de las visitas no.

### Publicación: recoger Instagram de forma automática

*   **A favor**: ella publica una sola vez y no aprende nada nuevo.
*   **En contra**: exige cuenta profesional, una app registrada en Meta y un permiso que
    [caduca a los 60 días](https://developers.facebook.com/docs/instagram-platform/reference/refresh_access_token/)
    si no se renueva. Puede traer fotos que no son tatuajes.
*   **Motivo del descarte**: Descartada por el autor para la primera versión. Si el
    permiso caduca, la web deja de actualizarse sin que ella lo sepa.

### Acceso: enlace personal, cara o huella, o cuenta de Google

*   **A favor**: ninguno obliga a recordar una contraseña nueva.
*   **En contra**: quien consiga el enlace entra; la cara o la huella necesitan un registro
    previo en cada móvil; Google exige configurar un proyecto en su plataforma.
*   **Motivo del descarte**: Descartados por el autor, que prefiere usuario y contraseña.
    Con una sesión de 180 días, ella casi nunca la escribe.

### Lanzamiento: compartida solo por enlace

*   **A favor**: menos exposición mientras se prueba.
*   **En contra**: nadie la encuentra.
*   **Motivo del descarte**: Descartado por el autor: un escaparate que no se encuentra no
    resuelve el problema.

### Framework: SvelteKit o Astro

*   **A favor**: gastan menos JavaScript. Next.js ocupa unos 140 KB de los 180 permitidos
    antes de empezar.
*   **En contra**: Astro necesita otra librería para el panel, y SvelteKit tiene menos
    componentes hechos.
*   **Motivo del descarte**: Descartados por el autor al elegir Next.js, que trae hecho
    rehacer solo las páginas que cambian. El coste en peso se acepta y se vigila.

## Mejoras futuras

*   **Instagram.** Un programa podría recoger sus publicaciones y enviarlas por la misma
    API. Exige que su cuenta sea profesional.
*   **Ayuda con los textos.** Que el panel proponga una descripción a partir de la foto.
*   **Subir en segundo plano.** Empezar a subir las fotos mientras ella escribe.

## Detailed Implementation Plan

Las fases 1 a 4 terminan con la web funcionando y todas las pruebas escritas hasta ese
momento en verde. Las rutas son relativas a la raíz del repositorio, que hoy solo contiene
este documento, [`README.md`](../../README.md) y `.claude/settings.json`.

### Fase 0: elegir el diseño (bloquea todo lo demás)

| Archivo | Acción | Contenido |
| :--- | :--- | :--- |
| `docs/diseno/marca.md` | Crear | Resumen de la marca personal, confirmado por la tatuadora. Sin datos personales |
| `docs/diseno/maqueta.md` | Crear | Qué pasó al probar la maqueta del panel y qué se cambió |
| `docs/diseno/elegido.md` | Crear | Propuesta elegida, fecha y las palabras con las que Aitor la elige. Fija colores, tipografías, espacios, animaciones y composición de la portada, la galería, el tatuaje, el panel, el icono, la página de error, la galería vacía y la página de web cerrada |

No se crea ningún archivo de las fases siguientes hasta que exista `elegido.md`. El
repositorio es público por decisión de Aitor, así que estos archivos hablan de la marca y no de ella.

### Decisiones comunes

*   **Versiones**: Node 24, Next.js 16.5, React 19.3 y TypeScript 6.0. Node 22 deja de
    tener soporte el 2027-04-30. TypeScript 7 queda fuera del rango que admite
    `eslint-config-next` 16.5.3 (comprobado el 2026-12-29).
*   **Dependencias de la web**: `@vercel/blob` 3, `sharp` (procesar fotos) y `zod`
    (comprobar datos). No se añaden otras sin cambiar este documento.
*   **Dependencias de desarrollo**: `typescript`, `@types/node`, `@types/react`,
    `@types/react-dom`, `eslint`, `eslint-config-next`, `vitest`, `@playwright/test` y
    `@lhci/cli`.
*   **Estilos**: tres hojas en `src/estilos/`: `base.css` (colores, letras y piezas comunes),
    `mirador.css` (la web) y `panel.css`. Sin CSS Modules, porque el código que mueve el cielo y
    las fotos busca los elementos por su nombre.
*   **Idioma**: los nombres que elige el proyecto van en español. Los que imponen las
    herramientas se conservan.
*   **Orden**: portada y galería ordenan por `fecha`, primero lo más reciente. La portada
    muestra los seis últimos. Se filtra por zona y se busca por el principio de cada palabra, sin
    distinguir tildes ni mayúsculas.
*   **Programas**: los `.ts` de `scripts/` se ejecutan con `node`, sin compilar. Por eso
    las importaciones que comparten con la web llevan la extensión `.ts`.

Configuración, siempre fuera del repositorio:

| Variable | Para qué sirve |
| :--- | :--- |
| `SITIO_URL` | Dirección pública, para enlaces y buscadores |
| `WEB_ABIERTA` | `si` abre la web a todo el mundo. Con otro valor, está cerrada |
| `ALMACEN` | `blob` o `disco`. La web no arranca si falta, ni en Vercel si vale `disco` |
| `PUBLICO_READ_WRITE_TOKEN`, `PRIVADO_READ_WRITE_TOKEN` | Acceso a cada espacio de Vercel Blob |
| `PUBLICO_URL` | Dirección base del espacio público |
| `PANEL_USUARIO` | Usuario del panel |
| `PANEL_CONTRASENA_HASH` | Sal y resultado de `scrypt`, en hexadecimal |
| `SESION_SECRETO` | 32 bytes al azar para firmar la sesión |
| `AGENTE_CLAVE_HASH` | SHA-256 de la clave del agente |

### Contratos comunes

#### Almacén

```text
guardarFoto(nombre, archivos)    -> guarda los seis archivos
existeFoto(nombre)               -> sí o no
leerOriginal(nombre)             -> contenido de original.jpg
borrarFoto(nombre)               -> borra los seis; no falla si ya no están
urlFoto(nombre, copia)           -> PUBLICO_URL + ruta, sin consultar nada
listarFotos()                    -> nombre y fecha de cada una; solo para scripts
leerFichas()                     -> todas las fichas, sin caché
cambiarFichas(cambio)            -> lee, aplica el cambio, guarda la anterior y escribe
espacioUsado()                   -> bytes; solo para scripts
```

*   `cambiarFichas` escribe con `ifMatch`. Si otro cambio se ha adelantado, vuelve a leer y
    aplica el cambio otra vez, hasta tres intentos.
*   Las fichas se leen con `useCache: false`.
*   El nombre de una foto son 32 caracteres al azar, sus medidas y su color medio, por ejemplo
    `8f3k…-2400x3000-d4a198`. Así no se pueden falsear sin que la foto deje de existir.

| Archivo | Espacio | Medidas y calidad |
| :--- | :--- | :--- |
| `original.jpg` | Privado | Hasta 3000 px de lado, JPEG 85 |
| `200.webp`, `480.webp`, `960.webp`, `1600.webp` | Público | Ese **ancho**, sin ampliar fotos más pequeñas, WebP 80. La de 200, WebP 70 |
| `compartir.jpg` | Público | Hasta 1200 px de lado, sin recortar, JPEG 80 |

#### API

Todas las respuestas son JSON. Las fechas usan ISO 8601 en UTC.

| Operación | Envía | Recibe |
| :--- | :--- | :--- |
| `POST /api/fotos` | La foto en el cuerpo, con su `Content-Type` | 201 `{ "nombre": "8f3k…-2400x3000-d4a198", "ancho": 2400, "alto": 3000, "tono": "d4a198" }` |
| `POST /api/tatuajes` | `{ "id": "…", "descripcion": "…", "zona": "hombro", "fotos": ["8f3k…-2400x3000-d4a198"] }`. `zona` se puede omitir | 201 si es nuevo, 200 si el `id` ya existía: `{ "tatuaje": { … }, "url": "https://…" }` |
| `GET /api/tatuajes` | Nada | 200 `{ "tatuajes": [ … ] }` |
| `PATCH /api/tatuajes/{id}` | `{ "descripcion": "…", "zona": "hombro" }`, los dos o uno | 200 `{ "tatuaje": { … }, "url": "https://…" }` |
| `DELETE /api/tatuajes/{id}` | Nada | 204. Si faltan fotos por borrar, 500 `borrado_incompleto` |
| `POST /api/sesion` | `{ "usuario": "…", "contrasena": "…" }` | 204 y la cookie |
| `DELETE /api/sesion` | Nada | 204 y borra la cookie |

El servidor rellena `codigo`, `origen`, `fecha`, `subido` y `borrando`.

| Código | HTTP | Mensaje para ella |
| :--- | :--- | :--- |
| `no_autorizado` | 401 | Tienes que volver a entrar. |
| `credenciales_incorrectas` | 401 | El usuario o la contraseña no son correctos. |
| `no_permitido` | 403 | No puedes hacer esto. |
| `no_encontrado` | 404 | Este tatuaje ya no existe. |
| `foto_perdida` | 409 | Hay que volver a subir las fotos. Toca "Reintentar". |
| `foto_demasiado_grande` | 413 | La foto pesa demasiado. Prueba con otra. |
| `formato_no_admitido` | 415 | Esta foto no se puede usar. Prueba con otra. |
| `falta_descripcion` | 422 | Escribe algo sobre el tatuaje. |
| `descripcion_larga` | 422 | El texto es demasiado largo. Acórtalo un poco. |
| `numero_de_fotos` | 422 | Elige entre 1 y 10 fotos. |
| `datos_no_validos` | 422 | Algo no está bien. Prueba otra vez. |
| `limite_diario` | 429 | Hoy no se pueden subir más tatuajes. |
| `limite_mensual` | 429 | Este mes no caben más fotos. El día 1 podrás seguir. |
| `borrado_incompleto` | 500 | No se ha terminado de borrar. Toca "Reintentar". |
| `error_interno` | 500 | Algo ha fallado. Prueba otra vez en un momento. |

Dos errores los da Vercel sin este formato, y el panel los reconoce por su número: 429 al
entrar ("Demasiados intentos. Espera un minuto.") y 413 si el envío pasa de 4,5 MB, que se
muestra como `foto_demasiado_grande`.

#### Reglas

*   **Límites**: descripción de 1 a 2.000 caracteres, de 1 a 10 fotos, 4 MB por foto, 220
    fotos al mes y 10 tatuajes del agente en 24 horas. Los dos últimos se calculan con las
    fichas, al subir cada foto y al crear.
*   **`id`**: UUID versión 4.
*   **`zona`**: `cuello`, `hombro`, `pecho`, `espalda`, `costado`, `brazo`, `antebrazo`, `mano`,
    `cadera`, `muslo`, `gemelo`, `tobillo`, `pie` o vacía.
*   **`codigo`**: 10 letras o números al azar. Se repite el sorteo si ya existe.
*   **Nombre del tatuaje**: la primera frase de la descripción, si no pasa de 90 caracteres. Se lee
    en grande; el resto, como texto. **Título de la página**: los primeros 60 caracteres de ese
    nombre o de la descripción, cortados en un espacio. **Descripción para buscadores**: los primeros 160. **Texto alternativo de cada
    foto**: los primeros 120 y "foto 2 de 3". Los tres se calculan al generar la página, así
    que cambian al corregir.
*   **Fotos admitidas**: JPEG, PNG, WebP y AVIF. `sharp` no abre HEIC, el formato de los
    iPhone, así que el panel lo convierte antes. El fondo transparente pasa a blanco y la
    foto se gira según indican sus metadatos.
*   **Crear**: comprueba que cada foto existe y que no la usa otro tatuaje. Si falta alguna,
    responde `foto_perdida`.
*   **Mismo `id`**: si lo envía ella, se guardan la descripción y las fotos nuevas, y se
    borran las que sobran. Si lo envía el agente, no cambia nada.
*   **Borrar**: marca `borrando`, que lo quita de la web; borra las fotos, y al final la
    ficha. Se puede repetir hasta que termine.
*   **Caché**: las páginas y `sitemap.xml` leen las fichas a través de una sola función con
    `unstable_cache` y la etiqueta `tatuajes`. Tras cada cambio, la ruta de la API llama a
    `revalidateTag('tatuajes', { expire: 0 })`. No lo hace `servicio.ts`, porque los programas de
    `scripts/` funcionan fuera de Next.js. La clave de la caché incluye `VERCEL_DEPLOYMENT_ID`: sin
    ella, la lista vieja sobrevive a un nuevo despliegue. Comprobado con Next.js 16.5.3: un cambio
    cuesta una lectura entre todas las páginas, y una dirección inventada, ninguna.
*   **Sesión**: cookie `sesion` con `HttpOnly`, `Secure`, `SameSite=Lax` y `Path=/`. Contiene
    la fecha de emisión y una firma HMAC-SHA256 de esa fecha y del hash de la contraseña, así
    que cambiar la contraseña cierra las sesiones. Dura 180 días. La API la renueva en su
    respuesta si tiene más de un día, porque Next.js no permite escribir cookies al pintar
    una página.
*   **Agente**: `Authorization: Bearer <clave>`. Se calcula el SHA-256 de la clave y se
    compara con `AGENTE_CLAVE_HASH` en tiempo constante. Si llegan clave y cookie, cuenta la
    clave.
*   **Origen**: las peticiones con cookie que modifican datos se rechazan con `no_permitido`
    si `Origin` falta o no coincide con la dirección en la que se reciben.
*   **Contraseña**: `scrypt` con N = 2^17, r = 8 y p = 1.

### Fase 1: un recorrido completo y mínimo

Al terminar, ella puede entrar, publicar una foto, verla en su página y borrarla, en una web
cerrada al público.

| Archivo | Acción | Contenido |
| :--- | :--- | :--- |
| `package.json`, `package-lock.json` | Crear | Dependencias de "Decisiones comunes" y los comandos `dev`, `build`, `start`, `lint`, `tipos`, `pruebas`, `e2e`, `peso` y `rendimiento` |
| `tsconfig.json`, `eslint.config.mjs` | Crear | `strict: true` y las reglas de Next.js |
| `next.config.ts` | Crear | Cabeceras `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Content-Security-Policy: frame-ancestors 'none'`. `X-Robots-Tag: noindex` en `/panel`, `/api` y, si está cerrada, en toda la web |
| `.gitignore`, `.env.example` | Crear | Excluir secretos, `.datos/` y `copias/`. Lista de variables sin valores |
| `src/configuracion.ts` | Crear | Lee y comprueba las variables al arrancar |
| `src/sitio.ts` | Crear | Nombre artístico y dirección de Instagram |
| `src/almacen/tipos.ts`, `src/almacen/index.ts` | Crear | Contrato del almacén y elección según `ALMACEN` |
| `src/almacen/blob.ts` | Crear | Implementación para Vercel. Único archivo que usa `@vercel/blob` |
| `src/almacen/disco.ts`, `src/app/fotos-locales/[...ruta]/route.ts` | Crear | Implementación en `.datos/`, para trabajar y probar sin gasto. La ruta responde 404 si `ALMACEN` no es `disco` |
| `src/tatuajes/esquema.ts`, `src/tatuajes/limites.ts` | Crear | Formato y límites. Los límites van aparte para que el panel los use sin descargar `zod` |
| `src/tatuajes/servicio.ts` | Crear | Crear y borrar. Lo usan las rutas de tatuajes y los programas de Aitor |
| `src/tatuajes/lectura.ts` | Crear | Lista de fichas con caché, para las páginas |
| `src/tatuajes/fotos.ts` | Crear | Comprobar, girar, quitar metadatos, calcular el color medio y crear los seis archivos |
| `src/acceso/sesion.ts`, `src/acceso/contrasena.ts`, `src/acceso/quien.ts` | Crear | Sesión, `scrypt` y saber si una petición es de ella, del agente o de nadie |
| `src/errores.ts` | Crear | Tabla de errores |
| `src/app/api/sesion/route.ts`, `src/app/api/fotos/route.ts` | Crear | Operaciones de sesión y fotos |
| `src/app/api/tatuajes/route.ts`, `src/app/api/tatuajes/[id]/route.ts` | Crear | `POST` y `DELETE` |
| `src/estilos/`, `src/estilos/fuentes/`, `src/estilos/marca/` | Crear | Colores, espacios, tipografías y dibujos del diseño elegido |
| `src/app/layout.tsx` | Crear | Estilos y tipografías, cargadas con `next/font/local` |
| `src/web/cerrada.tsx` | Crear | Página de web cerrada, y la función que decide si se muestra |
| `src/app/page.tsx`, `src/app/tatuajes/[codigo]/page.tsx` | Crear | Portada sencilla y página de un tatuaje. 404 si no existe o se está borrando |
| `src/app/panel/layout.tsx` | Crear | Común a la entrada y al interior |
| `src/app/panel/entrar/page.tsx` | Crear | Usuario y contraseña, con `autocomplete` para que el móvil los guarde |
| `src/app/panel/(dentro)/layout.tsx`, `src/app/panel/(dentro)/page.tsx` | Crear | Exige sesión. Pantalla "Publicar" |
| `src/panel/formulario-publicar.tsx`, `src/panel/publicado.tsx` | Crear | Formulario, estados de subida, "Ver" y "Deshacer" |
| `src/panel/reducir-foto.ts` | Crear | Hasta 3000 px en JPEG 85. Si pasa de 4 MB, prueba con 75 y después con 2400 px y 75. Si el móvil no puede abrir la foto, muestra `formato_no_admitido` |
| `scripts/crear-contrasena.ts`, `scripts/palabras.txt` | Crear | Lista española de BIP39, de 2.048 palabras. Muestra la contraseña, su hash y el secreto de las sesiones, sin guardarlos |
| `docs/puesta-en-marcha.md` | Crear | Pasos en Vercel: proyecto, cuatro espacios (dos reales y dos de prueba), variables y límite de 5 intentos por minuto y dirección IP en `POST /api/sesion` |
| `.github/workflows/comprobaciones.yml` | Crear | En cada subida al repositorio: `lint`, `tipos`, `pruebas`, `e2e` y `peso`, con el almacén en disco |

### Fase 2: panel completo y agente

| Archivo | Acción | Contenido |
| :--- | :--- | :--- |
| `src/app/panel/(dentro)/tatuajes/page.tsx` | Crear | "Mis tatuajes", con la marca "Subido por el agente", los borrados sin terminar y el botón "Salir" |
| `src/panel/panel.tsx` | Crear | Las pantallas del panel en una sola pieza: ir a "Mis tatuajes" y volver no pierde las fotos ni el texto sin publicar |
| `src/panel/ficha-editar.tsx` | Crear | Corregir la descripción y borrar con confirmación |
| `src/panel/ventanas.tsx` | Crear | Si la sesión caduca, pide la contraseña encima de la pantalla, sin perder las fotos ni el texto |
| `src/panel/formulario-publicar.tsx` | Modificar | Varias fotos, de una en una y con el avance a la vista. Reintentar con el mismo `id`, subiendo solo las que faltan |
| `src/tatuajes/servicio.ts`, `src/app/api/tatuajes/route.ts`, `src/app/api/tatuajes/[id]/route.ts` | Modificar | `GET`, `PATCH` y límites del agente |
| `src/app/panel/manifest.webmanifest/route.ts`, `public/panel/` | Crear | Manifiesto e iconos. `id` y `start_url` son `/panel`; `display`, `standalone`; y `scope`, `/`, para que "Ver en la web" se abra dentro del panel instalado, con su sesión y con vuelta al panel |
| `src/app/panel/layout.tsx` | Modificar | Enlaza el manifiesto, también en la pantalla de entrar. La web pública no tiene manifiesto, para que no se instale por error |
| `scripts/crear-clave-agente.ts` | Crear | Genera una clave de 32 bytes y su hash |
| `docs/api-agente.md` | Crear | Cómo publicar, con ejemplos, errores y límites. Las fotos se convierten a JPEG de menos de 4 MB antes de enviarlas |

### Fase 3: web pública

Los archivos aplican `docs/diseno/elegido.md`.

| Archivo | Acción | Contenido |
| :--- | :--- | :--- |
| `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/tatuajes/[codigo]/page.tsx` | Modificar | Diseño completo, títulos, imagen para compartir y enlace a Instagram en todas las páginas |
| `src/app/tatuajes/page.tsx` | Crear | Galería completa |
| `src/app/not-found.tsx` | Crear | Página de error con vuelta a la galería |
| `src/app/robots.ts`, `src/app/sitemap.ts` | Crear | Reglas y páginas para buscadores. `robots.ts` no bloquea `/panel`, para que puedan leer la orden de no recogerlo |
| `src/web/mirador.tsx` | Crear | Lo que comparten las tres páginas: cielo, portada, sala, suelo y barra |
| `src/web/cielo.tsx`, `src/web/portada.tsx`, `src/web/sala.tsx`, `src/web/iconos.tsx` | Crear | Cada parte, escrita en el servidor |
| `src/web/foto.tsx` | Crear | Elige la copia según el ancho de la pantalla, reserva su espacio y carga las que no se ven al acercarse a ellas |
| `src/tatuajes/textos.ts`, `src/tatuajes/zonas.ts` | Crear | Nombre, título y texto alternativo de cada tatuaje. Lista de zonas |
| `src/app/lista/route.ts` | Crear | La lista completa para el móvil. Su dirección lleva una huella del contenido, así que se guarda en caché para siempre |
| `src/motor/motor.tsx` | Crear | Arranca lo siguiente cuando la página ya se ve |
| `src/motor/hora.ts` | Crear | El cielo: pinta la hora que se le pide |
| `src/motor/cinta.ts` | Crear | Tira y pared de miniaturas. Solo existen las que están cerca |
| `src/motor/visor.ts` | Crear | Pasar fotos con el dedo, el ratón, la rueda o el teclado; cambiar de pantalla; buscar y ampliar |

Galería y visor usan lo que ya trae el navegador: `scroll-snap` para deslizar y View Transitions
para que no haya pantallas en blanco. Donde el navegador no admite transiciones, el cambio es
directo. El código de `src/motor/` no usa React: mueve elementos que el servidor ya ha escrito.

### Fase 4: carga inicial, copias y apertura

| Archivo | Acción | Contenido |
| :--- | :--- | :--- |
| `scripts/cargar-antiguos.ts` | Crear | Lee la copia de datos que Instagram permite descargar. Muestra lo que va a subir, deja quitar lo que no sean tatuajes y lo sube con la fecha de cada publicación. Respeta las 220 fotos al mes y continúa donde lo dejó |
| `scripts/revision-mensual.ts` | Crear | Descarga a `copias/` las fichas y los originales nuevos, quita de la copia los tatuajes borrados, enseña el espacio usado y propone borrar fotos sueltas de más de 24 horas, siempre con confirmación |
| `scripts/restaurar.ts` | Crear | Vuelve a montar un almacén vacío a partir de `copias/` |
| `scripts/copia.ts`, `scripts/instagram.ts` | Crear | Lo que usan los tres programas y prueba `copia.test.ts` |
| `docs/puesta-en-marcha.md` | Modificar | Los apartados de la lista siguiente |
| [`README.md`](../../README.md) | Modificar | Qué es el proyecto, cómo arrancarlo y enlaces a los documentos |

`docs/puesta-en-marcha.md` explica:

*   **Preparar su móvil.** Aitor instala el panel con ella y entra la primera vez, con pasos para
    iPhone y Android. En iPhone hay que entrar desde el icono instalado, porque no comparte sesión
    con Safari.
*   **Cada mes.** Ejecutar `revision-mensual.ts` y mirar en Vercel el consumo de lecturas,
    escrituras y descargas. Abrir la lista de archivos en Vercel también gasta.
*   **Cambiar la contraseña o anular la clave del agente.** Cambiar la variable, volver a desplegar
    y borrar los despliegues anteriores.
*   **Abrir la web.** Poner `WEB_ABIERTA` en `si` y volver a desplegar.

Los programas que cambian fichas terminan pidiendo un nuevo despliegue, para que la web las muestre.
La web se abre cuando cumple los criterios de [Comprobaciones](#comprobaciones), con los tatuajes
antiguos que haya dado tiempo a cargar.

### Comprobaciones

| Archivo | Acción y fase | Qué comprueba |
| :--- | :--- | :--- |
| `vitest.config.ts`, `playwright.config.ts` | Crear, 1 | Configuración. Playwright usa Chromium y WebKit |
| `pruebas/datos/` | Crear, 1 | Fotos de muestra con ubicación, girada, transparente, pequeña y HEIC. Generador de 60 tatuajes. Usuario y clave de prueba |
| `pruebas/unidad/fotos.test.ts` | Crear, 1 | Sin ubicación, derecha, con las medidas de la tabla, sin ampliar y con HEIC rechazado |
| `pruebas/unidad/servicio.test.ts` | Crear, 1; ampliar, 2 | Mismo `id`, foto inexistente o de otro tatuaje, límites, dos cambios a la vez, y un borrado que falla y se repite |
| `pruebas/unidad/acceso.test.ts` | Crear, 1; ampliar, 2 | Se rechazan la sesión caducada, alterada o con contraseña cambiada, el origen ajeno y la clave anulada. La sesión se renueva |
| `pruebas/unidad/almacen.test.ts` | Crear, 1 | Las mismas pruebas para `disco.ts` y `blob.ts`. Las de `blob.ts` se ejecutan a mano antes de abrir, con `PRUEBAS_PUBLICO_READ_WRITE_TOKEN` y `PRUEBAS_PRIVADO_READ_WRITE_TOKEN`; nunca usan las claves reales |
| `pruebas/e2e/publicar.spec.ts` | Crear, 1; ampliar, 2 | Fase 1: publicar, "Ver" y "Deshacer". Fase 2: corte de conexión y sesión caducada sin perder nada |
| `pruebas/e2e/borrar.spec.ts` | Crear, 1; ampliar, 2 | Recorrido 5. Desaparece de la web y el almacén no conserva ningún archivo |
| `pruebas/e2e/cerrada.spec.ts` | Crear, 1 | Con la web cerrada, un visitante no ve ningún tatuaje |
| `pruebas/e2e/agente.spec.ts` | Crear, 2 | Recorrido 3. El agente no puede ver la lista, corregir ni borrar, y tiene tope diario |
| `pruebas/e2e/visitante.spec.ts` | Crear, 3 | Recorrido 4 a 320, 390, 768, 1280 y 1920 px, y en horizontal a 844 × 390. Sin desplazamiento horizontal, con botones de al menos 44 × 44 px y sin datos personales |
| `pruebas/e2e/respuesta.spec.ts` | Crear, 3 | Tiempo entre el toque y el siguiente cambio en pantalla, al abrir un tatuaje y al pasar de foto, con el procesador ralentizado cuatro veces |
| `scripts/medir-peso.ts` | Crear, 1 | JavaScript de cada página pública, comprimido con gzip. Falla si pasa de 180 KB |
| `lighthouserc.json` | Crear, 3 | Mediana de cinco pasadas en cada tipo de página, con los 60 tatuajes de ejemplo |
| `pruebas/unidad/copia.test.ts` | Crear, 4 | Copiar, vaciar, restaurar y obtener la misma web. Un tatuaje borrado no vuelve |

Criterios para abrir la web:

*   **Rendimiento**: los límites de [Que sea rápida](#que-sea-rápida). Lighthouse se ejecuta antes de
    abrir y cada vez que cambia el diseño. Como no mide INP, `respuesta.spec.ts` es la aproximación.
*   **Peso**: hasta 180 KB de JavaScript por página pública. Una web Next.js vacía envía unos 140 KB,
    medidos el 2026-12-29 con la versión 16.5.3, así que quedan unos 40 KB.
*   **Móvil real**: los cinco recorridos en un iPhone y en un Android, con el panel instalado.
*   **Prueba con ella**: publica un tatuaje en menos de un minuto, sin ayuda. Si no lo consigue, se
    corrige lo que la frenó y se repite otro día.
*   **Recuperación**: la web se ha restaurado una vez, entera, a partir de una copia.

--------------------------------------------------------------------------------

*Drafted with EGM*
