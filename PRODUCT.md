# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Next.js 16.5, React 19.3 y TypeScript, con CSS Modules, en Vercel. Decidido en `docs/designs/web-cariatide.md`.

## Users
- **Visitantes**: reciben el enlace o llegan desde un buscador, casi siempre en el móvil. Quieren ver los tatuajes y decidir si les gusta el trabajo.
- **La tatuadora**: publica desde el móvil. El panel debe poder usarse sin formación previa.

## Product Purpose
Escaparate propio de los tatuajes de Cariatide Tattoo, que hoy solo están en Instagram. Funciona si ella publica sin ayuda y si quien entra quiere seguir mirando.

## Positioning
Los trabajos se ven dentro de la identidad propia de Cariatide, no en la cuadrícula que Instagram da a todas las cuentas.

## Operating Context
Cada tatuaje tiene de 1 a 10 fotos, casi todas verticales y hechas con el móvil, y una descripción. Se publica como en un blog, uno a uno. El único contacto es el enlace a Instagram.

## Capabilities and Constraints
- Tres tipos de página pública: portada, galería y tatuaje. Panel con dos pantallas: Publicar y Mis tatuajes.
- Los tatuajes se buscan por palabra y por zona del cuerpo. La portada mide lo mismo haya los que haya.
- Sin citas, precios, pagos, WhatsApp ni datos personales. Solo el nombre artístico y el enlace a Instagram.
- No invita a contratar: enseña.
- Debe parecer una aplicación nativa: sin pantallas en blanco, fotos que se deslizan, vuelta al mismo punto.
- De 320 a 1920 px. Lighthouse móvil 95 o más. Dos tipografías y 100 KB como máximo; 40 KB de JavaScript propio.
- Solo en español.

## Brand Commitments
Identidad ya existente, entregada por el autor el 2026-12-30 (dos láminas):
- **Nombre**: "CARIATIDE TATTOO", sin tilde en el logotipo.
- **Logotipo**: ventana en arco con una cariátide sobre su pedestal, un sol coral, dos masas de follaje y una línea blanca que separa todas las formas.
- **Colores**: magenta `#A42466`, ciruela `#8C2055`, rosa `#D86088`, rosa claro `#E89CB6`, lila `#F4D4E8`, crema `#FCF8D4` / `#FEFBCB`, coral `#E47C80`.
- **Letras**: romana modernista de trazo fino con remates curvos para el nombre; romana estrecha y contrastada para "TATTOO", entre dos filetes.
- **Recursos**: estampado de curvas superpuestas y un degradado de ciruela a crema.
- **El estilo de la web sale de esta marca, no de los tatuajes que hace.**
- **Diseño elegido**: El mirador, el 2026-12-30. Colores, letras, animaciones y pantallas en `docs/diseno/elegido.md`.

## Evidence on Hand
- Las dos láminas de identidad.
- No hay todavía fotos de tatuajes ni textos suyos. En las propuestas y en las pruebas se usan fotos marcadas como ejemplo.
- No inventar: precios, opiniones, premios, estilos ni biografía.

## Open Decisions
- El significado del nombre y el tono de los textos.
- Confirmar el resumen de la marca, en `docs/diseno/marca.md`.
- Cómo le va con la maqueta del panel, en `docs/diseno/maqueta.md`.

## Product Principles
1. El tatuaje manda; la marca lo enmarca.
2. El panel se entiende a la primera, sin explicaciones.
3. Reconocible como Cariatide aunque cambie su forma de tatuar.
4. La velocidad forma parte del diseño.

## Accessibility & Inclusion
Contraste de 4,5:1 en textos, botones de al menos 44 × 44 px, uso con teclado y respeto a quien pide menos movimiento.
