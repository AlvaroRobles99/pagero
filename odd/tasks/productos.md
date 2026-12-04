# Feature: Sección Productos (jabones, velas, sahumerios) + combos

## Objetivo
Sección `#productos` debajo de Servicios con cards de producto (foto, categoría, nombre,
descripción breve) y un bloque de combos promocionales, ambos con CTA a WhatsApp y envío a
todo el país. Datos en un solo archivo, imágenes convertidas a WebP con un script del repo.

## Specs

**S1 — Ubicación y encabezado.** La sección vive en `<main>`, inmediatamente después de
`<section id="services">` y antes de `#sobre-mi`, con `id="productos"` y `h2` «Productos».
En el orden de secciones de `App.test.tsx` el id aparece entre `services` y `sobre-mi`.

**S2 — Párrafo principal (literal).** El texto visible bajo el `h2` es exactamente:
«Productos naturales y hechos a mano, para limpiezas tanto del cuerpo como del alma. Todo
agroecológico y artesanal, con envío a todo el país.»

**S3 — Cards de producto.** Cada producto renderiza una card con: foto, nombre de categoría,
título, descripción breve y el texto «Consultar por WhatsApp →». La card entera es un `<a>`
a `wa.me` con mensaje precargado que nombra el producto; no hay modal ni segundo click.

**S4 — Categorías.** Las categorías son `jabones`, `velas` y `sahumerios`, con etiqueta
visible «Jabones», «Velas» y «Sahumerios».

**S5 — Combos.** Bloque propio debajo de la grilla, con `h3` «Combos» y la línea «Pensados
para regalar o para empezar tu ritual. Se envían a todo el país.». Cada combo es un `<a>` a
`wa.me` con mensaje que nombra el combo. Con `COMBOS` vacío el bloque no se renderiza.

**S6 — Fuente única.** `src/data/products.ts` exporta `PRODUCTS`, `COMBOS` y
`CATEGORY_LABEL`. Agregar, quitar o renombrar un producto o combo se hace editando solo ese
archivo: la grilla, las cards y los tests se ajustan solos.

**S7 — Analítica.** Un click en una card dispara dos eventos: `whatsapp_click` con
`source: 'products'` y `product_click` con `{ product: <id>, kind: 'product' | 'combo' }`.
`WhatsAppSource` incorpora `'products'` sin quitar ninguna fuente existente.

**S8 — Copy.** Ni la sección ni los datos usan la palabra «trabajo» ni derivados, ni emojis.
No se publican precios, stock ni variantes. `src/tests/copy.test.tsx` cubre la sección y los
datos.

**S9 — Imágenes.** `bun run convert:products` convierte las fotos de
`fotos-originales/productos/` a WebP 1200×1500 (4:5, recorte `cover`), calidad 78, con
salida en `public/images/productos/<id>.webp` y presupuesto de 120 KB por archivo.
`fotos-originales/` no se versiona. Un test verifica que cada `image.src` declarado exista,
sea WebP real y no supere el presupuesto.

**S10 — Navegación.** El footer suma el anchor `#productos` con la etiqueta «Productos»,
entre «Servicios» y «Sobre mí».

**S11 — Contratos vigentes.** Siguen pasando `bun run typecheck`, `bun run test` y
`bun run build`; las secciones existentes no cambian de copy ni de orden relativo.

## Tasks

| ID | Specs | Ruta | Estado | Evidencia |
|---|---|---|---|---|
| T1 | S1, S2, S3, S4, S5, S6, S8 | inline | hecho | `products.ts`, `Products.tsx` |
| T2 | S9 | inline | hecho | `scripts/convert-products.ts`, 4 WebP generados |
| T3 | S7, S10 | inline | hecho | `analytics.ts`, `Footer.tsx` |
| T4 | S11 | inline | hecho | `Products.test.tsx` (25), `products-images.test.ts` (4), `App/Footer/copy/analytics` actualizados |
| T5 | S11 | inline | hecho | `typecheck` 3/3 verde · `test` 21 archivos / 218 tests · `build` 1.0 s |
| T6 | — | inline | hecho | `AGENTS.md` (Products, comandos, estructura), `docs/project.md` (sección, fotos, medición) |

## Log

**L1 — Pedido original (verbatim).**
«quiero que has un plan para agregar una seccion de productos en la web , lo quiero abajo de
productos a la seccion , que sean card luego te mando fotos para que uses el convertidor para
psarlas a formato web , ademas quiero agregar una breve descripcion en cada card , el parrafo
principal debe decir productos naturales y hechos a mano , para limpiezas detanto del cuerpo
como el alma todo agroecologico y artesal  con enmvio a todo el pais , ademas agregar una
opcion de poner promos en combos con envio a todo el pais , voy a vender jabones velas y
sahumerios todo cta al whastapp , pimero solo plan no toques nada , usa las skill que creas
necesarias ,»

**L2 — Aprobación del plan.** «bien vamos con el plan». Acepta la recomendación de la
última pregunta: las cards no muestran precio, el mensaje precargado cotiza.

**L3 — Decisiones de implementación.**
- No existe convertidor en el repo (verificado: `magick`, `cwebp`, `ffmpeg`, `sharp-cli`
  ausentes). Se agrega `sharp` como devDependency y un script propio.
- Productos semilla: «Jabón artesanal», «Vela artesanal», «Sahumerio artesanal», uno por
  categoría. No se inventan ingredientes, precios ni beneficios: Rocío los confirma cuando
  mande las fotos.
- Un combo de ejemplo (provisorio) para que el bloque exista y sea visible; vaciar el array
  lo oculta.
- Las placeholders se generan desde SVG de marca: no llevan texto, así no se inventa una
  etiqueta de producto.
- `useOnScreen` se extrae de `Services.tsx` a `src/lib/useOnScreen.ts` para reutilizar el
  stagger sin duplicar el hook.

**L4 — Evidencia de cierre.**
- `bun run typecheck` → 3 proyectos sin errores (22 / 6 / 44 archivos).
- `bun run test` → 21 archivos, 218 tests, 0 fallos.
- `bun run build` → `dist/index.html` 33.08 kB, `dist/assets/index-*.js` 226.08 kB, 1.0 s.
- `bun run convert:products --placeholders` → 4 WebP de 8 KB (1200×1500, provisionales).
- Commit `2f8aff3` en `feat/productos` (26 archivos, 1115 inserciones). Sin push: publicar
  es decisión de la dueña.

**L5 — Pendiente para la dueña.** Mandar las fotos reales a `fotos-originales/productos/`
con el `id` como nombre (`jabon-artesanal.jpg`, etc.), correr `bun run convert:products` y
confirmar nombres, descripciones y la composición del combo (hoy es uno de ejemplo).

**L6 — Primera foto real (combo).** «usa esta fotos para el combo por ahora solas no hay
despues telas mando». Se eligió la de los tres productos en la mano al atardecer
(960×1280 → 1200×1500, 111 KB) porque el jabón, la vela y el atado de hierbas se leen; la
nocturna y la de las dos velas iluminadas dejan el jabón en sombra. Las fotos de cada
producto siguen siendo placeholder hasta que lleguen. Alt actualizado para describir la foto
real.

**L7 — Carrusel con las tres fotos y card a la mitad (o menos).** «quiero que uses las tres
fotos que te pase como carrusel y hazlo mas chico almenos la mitad». El combo pasa a una card
de 320px (antes la foto ocupaba el ancho del panel, ~950px → 1187px de alto) con un carrusel
de tres vistas: conjunto al atardecer, detalle nocturno y momento en el camino. Puntos en
lugar de flechas (son botones, llegan por teclado), deslizamiento en touch y sin
auto-avance. El combo deja de ser un `<a>` entero: un botón dentro de un ancla es inválido,
así que la card es un `<article>` y el único link es el CTA. `Combo.images` reemplaza a
`image`; el convertidor deriva los ids desde los `src` declarados, así que un combo puede
nombrar tres archivos sin lista aparte. Fotos: 111 KB, 65 KB y 54 KB. Evidencia:
`typecheck` verde, 51 tests en los cuatro suites que tocan productos/App/copy, `build` OK.
