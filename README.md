# Sanarse

SPA de terapias holísticas para **Rocío Durazno** — tarot, limpiezas energéticas y acompañamiento espiritual.

En producción: **https://www.sanarseconro.com/**

## Stack

React 19 • Vite 8 • TypeScript 7 (`bun check`) • CSS Modules • Vitest + Testing Library • Bun 1.4

## Inicio rápido

| Comando | Qué hace |
|---|---|
| `bun install` | Instala las dependencias |
| `bun run dev` | Regenera las páginas de servicio y inicia el servidor de desarrollo (Vite) |
| `bun run build` | Regenera las páginas de servicio, hace el build de producción y prerenderiza la home en `dist/index.html` |
| `bun run preview` | Sirve el build local |
| `bun run test` | Suite completa (Vitest) |
| `bun run test:watch` | Suite en modo watch |
| `bun run typecheck` | Los tres proyectos TS: app, tests y tooling |
| `bun run generate:og` | Regenera `public/images/og-image.png` |
| `bun run generate:pages` | Regenera `public/servicios/<id>/index.html` |

## Estructura

```
src/components/   → Hero, About, Bio, Lotus, Services, Reviews, Faq, Contact,
                    WhatsAppFab y Footer (cada uno con su CSS Module)
src/entry-server.tsx → renderiza la app a string para el prerender de la home
src/pages/        → service-page.css para las páginas de servicio generadas
src/data/         → datos y helpers: servicios, testimonios, WhatsApp, redes,
                    fechas personales, fotos del hero y SITE_ORIGIN
src/tests/        → una suite por componente + guards de contrato (SEO, copy,
                    fuentes, caché, LCP, CSS inline, páginas de servicio y
                    prerender)
scripts/          → generate-og.ts (imagen de compartir) · service-pages.ts y
                    generate-pages.ts (páginas estáticas por servicio) ·
                    inline-css.ts (plugin de build) · prerender-html.ts y
                    prerender.ts (prerender de la home)
vite.ssr.config.ts → build SSR que consume el prerender
public/           → fuentes WOFF2, imágenes, favicons, robots.txt, sitemap.xml,
                    site.webmanifest · servicios/ (generado, ignorado por git)
docs/project.md   → documentación completa
```

[Documentación completa →](docs/project.md)

## Fuentes únicas de verdad

Cada uno de estos datos vive en un solo lugar. Duplicarlo rompe el sitio en silencio, así que hay un test que lo vigila:

| Dato | Vive en | Guard |
|---|---|---|
| Número de WhatsApp | `src/data/contact.ts` → `whatsappLink()` | `whatsapp.test.tsx` |
| Fotos del hero y cuál es el LCP | `src/data/hero.ts` | `lcp.test.tsx` |
| Origen del sitio (`www`) | `SITE_ORIGIN` en `src/data/site.ts` | `seo.test.tsx`, `service-pages.test.ts` |
| Edad y años de dedicación | `src/data/about.ts` → `ageOn()`, `yearsOfPracticeOn()` | `Bio.test.tsx` |
| Redes sociales | `src/data/social.ts` | `Bio.test.tsx`, `Contact.test.tsx`, `seo.test.tsx` |
| Headers de caché | `vercel.json` | `deploy.test.tsx` |

## Reglas que no se rompen

- **Fuentes self-hosted.** Nada de Google Fonts: un stylesheet de terceros bloquea el primer pintado de toda la página. Reemplazar un archivo obliga a **renombrarlo**, porque `/fonts/*` se cachea `immutable` durante un año.
- **El CSS viaja dentro del HTML.** `scripts/inline-css.ts` lo inyecta en el build; si se desenchufa, vuelve la request que bloquea el render.
- **La home se prerenderiza.** El build escribe el markup real dentro de `#root` de `dist/index.html` y el navegador lo hidrata; un crawler que no ejecuta JavaScript (la mayoría de los de IA) lee el copy y los ocho enlaces a `/servicios/<id>/`. `prerender.test.ts` falla si el build deja de encadenar el paso o si `main.tsx` vuelve a montar sobre el markup.
- **El preload del LCP no lleva `crossorigin`.** Con él, el navegador descarga la imagen dos veces.
- **Copy sin la palabra «trabajo»** ni sus derivados: usá labor, proceso, acompañamiento o sesión. `copy.test.tsx` falla si vuelve.
- **Sin emojis** en el copy. Los símbolos tipográficos (→, ◀, ▶) son intencionales.
- **Las páginas de servicio se generan** desde `src/data/services.ts`; `public/servicios/` no se edita a mano.

## Calidad y entrega

- **CI**: `install → typecheck → test → build` en cada PR y en cada push a `main`. El check se llama `Verify` y es obligatorio en `main`, también para administradores.
- **Releases** automáticas con release-please a partir de commits convencionales (`feat:`, `fix:`, `perf:`). Para forzar una versión exacta, el commit lleva el footer `Release-As: X.Y.Z`.
- **Deploy** en Vercel. Producción responde en `www` y redirige el apex con 308, por eso el canonical nombra `www`.
- `AGENTS.md` tiene las convenciones para agentes; `docs/project.md`, el porqué de cada decisión.
