# Feature: Mejoras de marketing (posicionamiento + consultas)

## Objetivo
Subir la conversión de la home hacia WhatsApp y sentar las bases del posicionamiento local,
sin romper la identidad ni los contratos existentes (copy, SEO, performance).
Fase 0: contexto de marketing, medición en GA4 y una línea de transformación en el hero.
Fase 1: sección de preguntas frecuentes con manejo de objeciones, CTA blando y cómo agendar.

- Rama: `feat/marketing-conversion`
- Entrega: commits locales por unidad de labor; push y PR son decisión de la dueña.
- Runner: `bun run test` · tipos: `bun run typecheck` · build: `bun run build`

## Specs

**S1 — Documento de posicionamiento.** `.agents/product-marketing.md` captura ICP, problema,
objeciones, lenguaje de clientas, pruebas, objetivos y decisiones. Es la base de todo el copy;
no inventa datos (lo que falta queda como `[FALTA: ...]`).

**S2 — Medición GA4.** Cada evento de `src/lib/analytics.ts` sigue llamando a `track()` (Vercel)
y además empuja el mismo evento a `window.dataLayer` para que el contenedor GTM lo pueda reenviar
a GA4. El push es no-op si `window.dataLayer` no es un array. La creación de las etiquetas GA4
dentro del contenedor GTM es un paso manual (documentado, fuera del código).

**S3 — Transformación en el hero.** Debajo de la tagline aparece una línea de beneficio
(resultado), en voz de marca, sin emojis ni la palabra «trabajo». El h1 y la tagline existentes
no cambian.

**S4 — Preguntas frecuentes.** Nueva `<section id="preguntas">` con `h2` «Preguntas frecuentes»
y 6 preguntas reales: qué es una limpieza energética, si es religioso, si se hace a distancia,
qué incluye una sesión, cómo agendar y cuánto cuesta. Respuestas honestas, apoyadas en datos ya
publicados (evaluación incluida, presencial + a distancia); sin precios ni duraciones inventadas.

**S5 — CTA blando.** La FAQ cierra con «¿Te quedó otra duda? Escribime sin compromiso.», un link
a WhatsApp con mensaje propio (`WHATSAPP_MESSAGE_FAQ`) y fuente `faq` en el evento.

**S6 — Cómo agendar en 3 pasos.** La respuesta de «¿Cómo agendo?» describe los tres pasos:
escribir por WhatsApp, coordinar día y modalidad, empezar por la evaluación energética.

**S7 — Wiring.** `App.tsx` inserta la FAQ entre `sobre-mi` y `contact`; el footer suma
`#preguntas` con la etiqueta «Preguntas»; `copy.test.tsx` cubre la sección nueva; `App.test.tsx`
y `Footer.test.tsx` se actualizan al nuevo orden.

**S8 — Copy.** Sin emojis y sin «trabajo» ni derivados; sin precios, stock ni duraciones
inventadas. La oferta se sigue diciendo una sola vez (h1).

**S9 — Contratos.** Siguen pasando `bun run typecheck`, `bun run test` y `bun run build`.

**S10 — Prueba social atribuida (diferido).** Sumar iniciales o contexto a los testimonios
(«clienta desde 2023») requiere confirmación de Rocío; no se inventa atribución.

## Tasks

| ID | Specs | Ruta | Estado | Evidencia |
|---|---|---|---|---|
| T1 | S1 | inline | hecho | `.agents/product-marketing.md` — `8177c2b` |
| T2 | S2 | inline | hecho | `analytics.ts`, `analytics.test.ts` — `4ddeadd` |
| T3 | S3 | inline | hecho | `Hero.tsx`, `Hero.module.css` — `b939623` |
| T4 | S4, S5, S6 | inline | hecho | `Faq/Faq.tsx`, `Faq.module.css`, `contact.ts`, `Faq.test.tsx` — `0eccff0` |
| T5 | S7 | inline | hecho | `App.tsx`, `Footer.tsx`, `App.test.tsx`, `Footer.test.tsx`, `copy.test.tsx` — `0eccff0` |
| T6 | S8, S9 | inline | hecho | typecheck 0 · 23 archivos / 241 tests 0 · build 0 |
| T7 | S10 | — | pendiente | requiere confirmación de Rocío |

## Log

**L1 — Pedido original (verbatim).**
«use skill of marketing skill all you consider useful for better my web page ,»
«dame el plan completo en español y las desisiones creoq ue mejore la posision de mi pagina y generar consuktas a trave de la web»
«dale»

**L2 — Plan aprobado.** «dale» autoriza Fase 0 + Fase 1 del plan completo (contexto, medición
GA4, transformación, FAQ, CTA blando, cómo agendar). Fase 2 (páginas por servicio, Google
Business Profile) y Fase 3 quedan para después.

**L3 — Decisiones.**
- WhatsApp sigue siendo el CTA principal; se suma un CTA blando (FAQ), no se reemplaza.
- Sin email/lead magnet por ahora (no hay proveedor confirmado): el camino blando es FAQ +
  «escribime sin compromiso».
- SEO técnico intacto (sin tocar fuentes, preload, CSS inline).
- Sin precios ni duraciones inventadas: las respuestas honestas remiten a WhatsApp.
- Atribución de testimonios diferida: no se inventa.
- La rama se apoya en `feat/productos` (estado real del árbol de labor), no en `main`.

**L4 — Evidencia de cierre.**
- `bun run test`: 23 archivos, 241 tests verdes (incluye `Faq.test.tsx` nuevo).
- `bun run typecheck`: exit 0. `bun run build`: exit 0 (CSS sigue inline: `dist/assets/` sólo JS).
- Docs actualizados: `docs/project.md` (Hero, FAQ, Medición, GTM, mensajes de WhatsApp, estructura) y `AGENTS.md` (estructura, analytics, tests, mensajes).
- Pendiente manual fuera del código: crear en GTM las 4 etiquetas «GA4 Event» + variables de capa de datos para que GA4 reporte los eventos de conversión.
- Pendiente de decisión: atribución de testimonios (S10), y Fase 2 (páginas por servicio, Google Business Profile).
- Preguntas abiertas para Rocío: ¿tiene proveedor de email/lista? ¿Existe ficha de Google Business Profile?
