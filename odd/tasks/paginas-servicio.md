# Feature: Páginas de servicio (Fase 2)

## Objetivo
Dar a cada uno de los ocho servicios una URL propia, estática e indexable, para que pueda
posicionar por su propia búsqueda («limpiezas energéticas San Rafael», «registros akáshicos
Mendoza»…) en lugar de competir todas dentro de una sola home. La home pasa a enlazarlas.

- Rama: `feat/paginas-servicio` (cortada de `main` en `17a4b1e`)
- Entrega: commits por unidad de labor; push y PR son decisión de la dueña.
- Runner: `bun run test` · tipos: `bun run typecheck` · build: `bun run build`

## Specs

**S1 — Una URL por servicio.** Cada servicio de `src/data/services.ts` se publica en
`/servicios/<id>/`, con `index.html` real (no una ruta de SPA). El generador lee el mismo array
que la home: un servicio no se escribe dos veces.

**S2 — HTML estático, sin React.** La página es HTML plano con el CSS de marca inlineado
(`src/index.css` + `src/pages/service-page.css`). No carga el bundle: sin hidratación, sin
`#root`. El único JavaScript es el contenedor GTM (async) y un listener de clicks que empuja
`whatsapp_click` (`source: 'service-page'`) y `video_click` al `dataLayer`.

**S3 — Metadatos propios.** Cada página declara `<title>` con el servicio, «San Rafael,
Mendoza» y la marca (≤65 caracteres), `meta description` ≤160, canonical absoluto con barra
final, `robots: index, follow`, Open Graph, Twitter card, íconos y manifest, y el preload de
las dos fuentes de la primera pantalla.

**S4 — JSON-LD `Service`.** Nodo `Service` con `name`, `serviceType`, `description`, `url`,
`provider` (HealthAndBeautyBusiness con `telephone`, `address` y `url`) y `areaServed`
(San Rafael, Mendoza, Argentina). Sin `offers` ni precios: no se publican.

**S5 — Contenido y conversión.** `h1` = título del servicio, `lead` = descripción corta,
párrafos de `fullDescription`, video externo cuando el servicio declara `videoUrl`, CTA de
WhatsApp con el mensaje precargado del servicio (arriba y al cierre), línea de modalidad
(presencial en San Rafael, Mendoza + a distancia), lista «Otros servicios» con los otros siete
enlaces y vuelta al inicio.

**S6 — Enlazado interno.** Las cards de la home pasan a ser `<a href="/servicios/<id>/">`:
son el camino por el que un crawler descubre las páginas. `ServiceModal` se elimina (el texto
completo vive en la página; duplicarlo en un modal no aporta y el modal ya no tiene entrada).

**S7 — Sitemap.** `public/sitemap.xml` lista la home y las ocho páginas, y una prueba lo
mantiene en sincronía con `services`.

**S8 — Copy.** Sin emojis, sin la palabra «trabajo» ni derivados, sin precios ni duraciones
inventadas. La oferta se sigue diciendo una sola vez (h1 de la home).

**S9 — Contratos.** Siguen pasando `bun run typecheck`, `bun run test` y `bun run build`; el
CSS de la home sigue inline y `dist/assets/` sigue sin hojas de estilo.

## Tasks

| ID | Specs | Ruta | Estado | Evidencia |
|---|---|---|---|---|
| T1 | S1, S2, S3, S4, S5, S8 | inline | hecho | commit `2d9feb2` · `scripts/service-pages.ts`, `scripts/generate-pages.ts`, `src/pages/service-page.css`, `src/tests/service-pages.test.ts` (78 tests) |
| T2 | S6 | inline | hecho | commit `140911b` · `Services.tsx`, `Services.module.css`, `ServiceModal` eliminado, `analytics.ts` (`service-page`) |
| T3 | S7 | inline | hecho | commit `140911b` · `public/sitemap.xml`, `seo.test.tsx` |
| T4 | S9 | inline | hecho | typecheck: 3 proyectos sin errores · test: 21 archivos / 261 tests · build: 8 páginas en `dist/servicios/`, sin `.css` en `dist/assets/` |
| T5 | docs | inline | hecho | `docs/project.md`, `AGENTS.md`, `README.md`, `.agents/product-marketing.md` |
| T6 | S3 | inline | hecho | commit `7c67947` · `src/data/site.ts`: `SITE_ORIGIN` única fuente para tests y generador |

## Log

**L1 — Pedido original (verbatim).**
«go fase 2» — autoriza la Fase 2 del plan de marketing: páginas por servicio (la ficha de
Google Business Profile queda como paso externo de la dueña).

**L2 — Decisión de arquitectura.**
El sitio es una SPA de una sola URL: su texto no existe hasta que corre el bundle. Para una
página que tiene que posicionar por su propia búsqueda eso es el peor punto de partida, así que
las páginas se generan como HTML plano en el build, con el CSS de marca inlineado y sin React.
Se descartó el router de cliente (no aporta HTML) y el prerender con hidratación (más
maquinaria, sin beneficio: estas páginas no tienen interacción más allá de dos links).
Las páginas se escriben en `public/servicios/` (ignorado por git) para que también las sirva
`bun run dev`; el build las regenera antes de compilar.

**L3 — Decisiones de producto.**
- Las cards de la home se vuelven enlaces: sin eso las páginas nuevas no tienen camino de
  entrada y el modal duplicaría el contenido.
- Cada página repite la modalidad y cierra con el mismo CTA: la conversión no depende de que
  la visitante vuelva a la home.
- Sin precios: el mensaje precargado es la cotización, igual que en el resto del sitio.

**L4 — Verificación final (2026-12-18).**
- `src/data/site.ts` centraliza `SITE_ORIGIN`: lo leen `seo.test.tsx` y el generador; antes del
  cambio solo vivía en el test y el generador tenía una copia.
- `bun run typecheck`: los tres proyectos sin errores.
- `bun run test`: 21 archivos, 261 tests en verde. Una corrida intermedia marcó un fallo
  intermitente en `App.test.tsx` línea 7; el archivo pasó aislado y la corrida completa
  siguiente pasó entera con el mismo código.
- `bun run build`: `generate:pages` escribe las 8 páginas, `dist/servicios/` queda con las 8,
  `dist/assets/` solo tiene el JS y `dist/` no tiene hojas `.css` (todo inline).
- La página `registros-akashicos` incluye el link externo al reel; las otras siete no.
