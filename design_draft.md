# Web de cariatide.tattoo

*   **Autor:** Aitor
*   **Estado:** Borrador
*   **Fecha:** 2026-12-29

--------------------------------------------------------------------------------

## Resumen

Una web para mostrar los tatuajes de cariatide.tattoo, con dominio propio y
alojada en un servidor que se pueda cambiar de proveedor. Tiene tres partes:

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
incluye la web pública, el panel, la API y el servidor.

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

## Objetivos

### Que ella pueda usarlo

*   Publica un tatuaje desde su móvil en menos de un minuto: elegir foto, escribir
    una frase y publicar, todo en una sola pantalla.
*   Lo consigue la primera vez sin que nadie se lo explique. Se comprueba con ella
    delante, antes de dar el panel por terminado.
*   Puede deshacer lo último que ha publicado con un toque.
*   No tiene que recordar una contraseña cada vez que entra.
*   La web sigue al día aunque pase semanas sin abrir el panel.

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

### Que se pueda trasladar y mantener

*   La web, sus textos y sus fotos se pueden mover a otro proveedor con un
    procedimiento escrito, sin depender de servicios exclusivos de una empresa.
*   Hay una copia de seguridad diaria fuera del servidor, y se prueba que se puede
    recuperar.
*   El coste ronda los 130 € al año, dominio incluido.

## Fuera de alcance

*   **Decidir la apariencia.** Colores, letras, composición y animaciones salen de
    la propuesta elegida.
*   **Citas, precios, pagos y botón de WhatsApp.** No entran en la primera versión.
    El único contacto es un enlace a Instagram.
*   **Tienda, comentarios y cuentas de visitantes.**
*   **Varios tatuadores.** La web es de una sola persona.
*   **Publicar en Instagram desde la web.** La información solo puede ir de
    Instagram a la web, no al revés.

## Preguntas abiertas

*   **Acceso a Instagram para el análisis.** La cuenta no se puede abrir desde el
    entorno donde se prepara este documento. Para estudiar la marca bastan
    capturas del perfil, la cuadrícula, las historias destacadas y varias
    publicaciones con su texto. Para montar las propuestas hacen falta además
    algunas fotos de trabajos. Sin las capturas no se puede empezar el análisis.
*   **Cuánta marca hay definida.** Si la cuenta muestra sobre todo tatuajes y poco
    de ella, Instagram no bastará. En ese caso hay que hablar con ella: qué quiere
    transmitir, por qué eligió ese nombre y qué cuentas o webs le gustan.
*   **Vías de publicación.** El panel y la API están pedidos. Recoger las
    publicaciones de Instagram de forma automática es un añadido propuesto
    después. Tres vías suponen más trabajo y riesgo de tatuajes duplicados. Se
    decide en el plan técnico.
*   **Tipo de cuenta de Instagram.** La recogida automática exige una cuenta
    profesional, de empresa o de creador. Falta saber cuál tiene.
*   **Móvil de ella.** iPhone o Android: cambia cómo se instala el panel y cómo se
    comparten fotos con él.
*   **Permisos de las fotos.** Falta saber si los clientes de los trabajos ya
    publicados aceptaron que aparezcan también en una web.
*   **Textos legales.** Qué aviso legal y qué información de privacidad necesita la
    web, a consultar con un gestor antes de publicarla.
*   **Idiomas.** Se da por hecho que la web solo está en español.
