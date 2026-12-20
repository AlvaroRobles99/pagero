# Sanarse — AGENTS.md

## Reglas

Antes de planificar cambios grandes en el proyecto (nuevas secciones, cambios de estructura, refactors, rediseños), leé `docs/project.md` para entender la arquitectura completa y el sistema de diseño actual.

Cuando el trabajo toque UI (secciones nuevas, cambios visuales, tipografía, color, layout o rediseños), cargá la skill `frontend-design` (`.opencode/skills/frontend-design/SKILL.md`) antes de proponer o escribir código, para mantener la identidad visual de la marca y evitar resultados genéricos.

## Project

React SPA (Vite + CSS Modules) for "Sanarse", a holistic therapy brand (tarot, energy cleansing). All content is in Spanish.

## Commands

- `bun run dev` — regenerate the service pages, then start the Vite dev server
- `bun run build` — regenerate the service pages, production build, then prerender the home into `dist/index.html`
- `bun run preview` — preview production build
- `bun run test` — run all tests (Vitest)
- `bun run test:watch` — run tests in watch mode
- `bun run generate:og` — regenerate `public/images/og-image.png` from `scripts/generate-og.ts`
- `bun run generate:pages` — regenerate `public/servicios/<id>/index.html` from `src/data/services.ts`
- `bun run typecheck` — type-check the app, the tests and the Node tooling (`bun check`, TypeScript 7)

## Structure

| Path | Purpose |
|---|---|
| `docs/project.md` | Full project documentation |
| `index.html` | Vite entry HTML |
| `vite.config.ts` | Vite config |
| `vite.ssr.config.ts` | Vite SSR build config: compiles `src/entry-server.tsx` to `.prerender/entry-server.mjs` for `scripts/prerender.ts`; does not inline CSS or touch `index.html` |
| `src/main.tsx` | React entry point; hydrates `#root` when the build already rendered markup into it, mounts from scratch in dev |
| `src/entry-server.tsx` | SSR entry: `render()` returns `renderToString(<App/>)` for the prerender step; only the SSR build imports it |
| `src/App.tsx` | Layout — Hero, then About → Reviews → Services → Bio → Preguntas frecuentes → Contact |
| `src/index.css` | Global reset + CSS variables + the self-hosted `@font-face` blocks |
| `src/shared.module.css` | Shared styles (btn-primary) |
| `src/pages/service-page.css` | Plain CSS for the generated service pages (inlined by the generator) |
| `src/components/Lotus/` | Animated lotus SVG divider |
| `src/components/Hero/` | Hero section + module CSS |
| `src/components/About/` | About section: how the process starts + module CSS |
| `src/components/Bio/` | Horizontal bio card with Rocío's portrait and story + module CSS |
| `src/components/Services/` | Eight service cards, each an `<a href="/servicios/<id>/">` to its static page + module CSS |
| `src/components/Reviews/` | Reviews carousel: arrows on desktop, swipe on touch, auto-advance + module CSS |
| `src/components/Faq/` | Preguntas frecuentes: six objection-handling Q&As + soft WhatsApp CTA (`faq` source) + module CSS |
| `src/components/Contact/` | Contact section: invitation, location/modality line, WhatsApp CTA, social links + module CSS |
| `src/components/Footer/` | Footer with the section nav, year + module CSS |
| `src/components/WhatsAppFab/` | Fixed WhatsApp button pinned to the viewport corner + module CSS |
| `src/data/about.ts` | Fechas personales (cumpleaños y año de inicio) + `ageOn()` / `yearsOfPracticeOn()` para el copy de Bio |
| `src/data/contact.ts` | WhatsApp number constants, the prefilled first messages and the `whatsappLink()` helper (single source of truth) |
| `src/data/hero.ts` | `HERO_PHOTOS` (the hero tríptico) + `LCP_PHOTO`, the frame the `index.html` image preload must name |
| `src/data/site.ts` | `SITE_ORIGIN`: the production origin shared by the tests and the service-page generator |
| `src/lib/useOnScreen.ts` | `useOnScreen()`: reveals an element the first time it enters the viewport; used by the Services cards |
| `src/lib/analytics.ts` | Custom conversion events, each sent to Vercel `track()` **and** pushed to GTM's `window.dataLayer` for GA4: `trackWhatsAppClick()` names which CTA opened WhatsApp (`about`, `contact`, `fab`, `service-page`, `faq`), `trackHeroCtaClick()` watches the hero's scroll CTA, `trackVideoClick()` records which service's external video was opened |
| `src/tests/` | Vitest suites, one per component (including `Faq.test.tsx`) + `seo.test.tsx` for the `index.html` meta, `whatsapp.test.tsx` for the link format, `analytics.test.ts` for the conversion events, `fonts.test.tsx` for font delivery, `deploy.test.tsx` for `vercel.json`, `lcp.test.tsx` for the LCP image preload, `inline-css.test.ts` for the inlined stylesheet, `gtm.test.ts` for the Google Tag Manager container, `service-pages.test.ts` for the generated pages and `prerender.test.ts` for the home's prerender step |
| `scripts/generate-og.ts` | Builds the 1200×630 share image (inline SVG → PNG via resvg) |
| `scripts/service-pages.ts` | Builds one plain-HTML page per service (`<title>`, canonical, JSON-LD `Service`, WhatsApp CTA, links to the other seven); inlines `index.css` + `service-page.css`, no React |
| `scripts/generate-pages.ts` | Writes `public/servicios/<id>/index.html`; runs before `dev` and `build` |
| `scripts/inline-css.ts` | Vite build plugin: inlines the single stylesheet into the HTML `<style>` and stops emitting the file, so the CSS is not a render-blocking request |
| `scripts/prerender-html.ts` | Pure transform: writes the rendered markup into the empty `#root` of the built `index.html`, and moves resource tags React hoisted to the top into `<head>` minus the ones the document already declares |
| `scripts/prerender.ts` | Build step after the SSR build: imports `.prerender/entry-server.mjs`, renders the app and rewrites `dist/index.html` with `prerenderHtml()` |
| `scripts/fonts/` | Brand TTFs, used only by the OG generator |
| `public/fonts/` | Self-hosted brand fonts, WOFF2 variable + latin subset (`cormorant-garamond-latin.woff2`, `cormorant-garamond-italic-latin.woff2`, `figtree-latin.woff2`) |
| `public/images/` | Static assets (`agenda-cuarzos.webp`, `logo.png`, the three hero photographs, `rocio-tarot.webp` for the bio card, generated `og-image.png`) |
| `public/favicon.ico`, `public/favicon-16x16.png`, `public/favicon-32x32.png`, `public/android-chrome-192x192.png`, `public/android-chrome-512x512.png` | Tab/PWA icon set — static files supplied as-is, not generated |
| `public/apple-touch-icon.png` | 180×180 iOS home-screen icon (iOS does not accept SVG here); static file |
| `public/site.webmanifest` | PWA manifest: brand name, deep theme/background `#1f0f14`, android icons |
| `public/robots.txt`, `public/sitemap.xml` | Crawl contract: allow everything, and list the home plus the eight service URLs. Both absolute and guarded by `src/tests/seo.test.tsx` |
| `public/servicios/` | Generated, git-ignored: `/servicios/<id>/index.html` static pages (served by Vite dev and copied to `dist/` by the build) |
| `vercel.json` | Deploy headers: `immutable` caching for `/assets` and `/fonts` only (see "Fonts" below) |

## Fonts

- The brand fonts are **self-hosted**, never loaded from Google Fonts. A third-party stylesheet blocks the first paint of the whole page; removing it reclaimed ~780 ms on Lighthouse's mobile profile. `src/tests/fonts.test.tsx` fails if a `fonts.googleapis.com` or `fonts.gstatic.com` reference comes back.
- Three WOFF2 files in `public/fonts/`, declared in `src/index.css` with `font-display: swap`. The `font-weight` range in each `@font-face` is a contract: a weight outside it is synthesised, not downloaded.
- **Replacing a font file requires renaming it.** `/fonts/*` is served `immutable` for a year, so new bytes under the same name never reach a returning visitor.
- `index.html` preloads only the two faces the first screen needs (Cormorant for the hero `h1`, Figtree for body copy), each with `crossorigin` — fonts are always fetched in CORS mode, and without it the browser downloads every file twice.
- Only the latin subset ships, and it covers the copy: `U+0000-00FF` has á é í ó ú ñ, `U+2000-206F` has the em dash and middle dot.

## SEO + Social

- Home meta lives in `index.html` only — canonical, Open Graph, Twitter card, `theme-color`, `robots`, and a JSON-LD `@graph` (Organization, HealthAndBeautyBusiness, Person, WebSite). The business node is typed `HealthAndBeautyBusiness`, a schema.org subtype of `LocalBusiness`, because Google asks for the most specific applicable type; it publishes the confirmed `telephone`, `address` (San Rafael, Mendoza) and `areaServed` so its NAP stands on its own. `geo`, `priceCurrency`, `offers` and `openingHours` stay out until they are real facts.
- Each service also has its own static HTML page at `/servicios/<id>/`, generated by `scripts/service-pages.ts` from `src/data/services.ts` (run by `generate:pages` before `dev`/`build`; `public/servicios/` is git-ignored). No React there: brand CSS inlined, own `<title>`/description/canonical, a `Service` JSON-LD node with the business NAP (no `offers`), WhatsApp CTAs with the service's prefilled message, links to the other seven pages and home. The Services cards on the home are `<a href="/servicios/<id>/">`: the old `ServiceModal` was removed.
- `src/tests/seo.test.tsx` reads `index.html` from disk and asserts the whole contract, so a removed tag fails the suite; `src/tests/service-pages.test.ts` generates the pages into a temp dir and asserts their contract.
- Production origin is **`https://www.sanarseconro.com/`**: Vercel answers 200 on the `www` host and 308-redirects the apex, so the canonical names `www`. `canonical`, `og:url`, `og:image` and `twitter:image` are absolute; `SITE_ORIGIN` in `src/data/site.ts` is the single source of truth for that origin (tests and generator both read it).
- `public/robots.txt` and `public/sitemap.xml` are the crawl contract — one allow-all rule and the home plus the eight `/servicios/<id>/` URLs — and the same suite fails if either drifts from `SITE_ORIGIN` or from `services`.
- Local SEO: the `<title>` and descriptions pair the services with «San Rafael, Mendoza», the HealthAndBeautyBusiness JSON-LD publishes `telephone`, `address` and `areaServed`, and Contact declares the modality (presencial + a distancia). The hero stays city-free by design.
- The `h1` names the offer — «Limpiezas energéticas, tarot y abrecaminos» — not the brand. `Sanarse` sits above it as a gold wordmark `<p>`; the brand still signs the hero without owning the only heading. Do not "restore" the brand as the `h1`, and do not repeat the offer elsewhere: `App.test.tsx` fails if that sentence appears twice on the page. The Services section used to carry it as an eyebrow and no longer does. «abrecaminos» is one word on purpose: in a list, «y abre caminos» reads as a verb. The testimonials keep «abre caminos» because they are verbatim quotes.
- `og-image.png` is generated, not hand-drawn. Change `scripts/generate-og.ts`, then run `bun run generate:og`.
- The LCP photograph is preloaded from `index.html` (`<link rel="preload" as="image">`). This is a client-rendered SPA, so the `<img>` does not exist until the bundle runs; `fetchpriority` alone is too late and Lighthouse reports the request as undiscoverable. Two rules: the preload carries **no** `crossorigin` (an image preload with it forces a second download), and its `href` must match `LCP_PHOTO.src` from `src/data/hero.ts`. `src/tests/lcp.test.tsx` fails if either drifts.

## Prerender

- **The home ships with its markup written.** `bun run build` runs the browser build, then `vite build --config vite.ssr.config.ts` (compiles `src/entry-server.tsx` to `.prerender/entry-server.mjs`), then `scripts/prerender.ts`, which renders the app to a string and writes it into the empty `#root` of `dist/index.html`. `src/main.tsx` hydrates that markup instead of mounting over it. `vite dev` serves the empty `#root` and still mounts from scratch.
- **Why:** without it a crawler that does not run JavaScript — most AI crawlers do not — finds `#root` empty: no copy, none of the eight `/servicios/<id>/` links. The service pages were already plain HTML; the home was the gap.
- **`scripts/prerender-html.ts` owns the transform** and is the tested part: inject into the empty `#root` (fails loudly if it is not empty), and move resource tags React hoisted to the start of its output into `<head>`, minus the ones `index.html` already declares (its own LCP preload). React 19 hoists `fetchPriority` image preloads to the top of the string; left inside `#root` they break hydration.
- **CSS-module class names must match between the two builds** (`_hero_f0mbo_1` in the SSR output must be the client bundle's name or hydration re-renders the tree). Vite hashes them deterministically per module, so it holds as long as both configs load the same `react()` plugin and the same source; verified on a build: all 76 classes in the prerendered markup exist in the inlined `<style>` and in the client bundle.
- **Time-derived text carries `suppressHydrationWarning`** (the Footer year and Bio's age/years): the build freezes the build date, the client computes the current one. On a New Year or a birthday the client value is the correct one, and the warning would report that correct update as a mismatch.
- **Static docs (`index.html`, `seo.test.tsx`, `lcp.test.tsx`) read the source document, not the prerendered one** — they are unchanged by design. `src/tests/prerender.test.ts` covers the transform and the build wiring. Cost on the home: `dist/index.html` goes from ~31 kB (8.6 kB gzip) to ~57 kB (15.5 kB gzip) per visit, since the HTML is revalidated on every request.
- **The no-JavaScript view is the prerendered markup plus CSS.** Nothing runs to reveal content, so `Services.module.css` carries `@media (scripting: none) { .card { opacity: 1; transform: none } }`: the cards start hidden and the observer is what would show them, so without that block the eight service links would sit at opacity 0 in the prerendered document. Everything else renders without effects: the Hero's `fadeInUp` and Contact's `levitate` are plain CSS animations.

## MCP

- Context7 MCP server is configured in the **global** opencode config (`~/.config/opencode/opencode.jsonc`) with its API key, for up-to-date library docs and code examples. This repo's `opencode.json` declares only `instructions`; agents, models and MCP are defined globally. A project config outranks the global one, so adding any of those here would shadow the global value instead of extending it.
- When the user asks to plan or research something for the project, use Context7 to fetch current documentation.

## Copy

- El copy visible **nunca usa la palabra «trabajo»** ni sus derivados (`trabajos`, `trabajar`, `trabaja`, `trabajamos`). Usá sinónimos: `labor`, `proceso`, `acompañamiento`, `práctica`, `sesión`, `objetivo`.
- La única excepción es `src/data/reviews.ts`: son citas textuales de clientas reales, publicadas palabra por palabra, así que no se reescriben.
- El copy va **sin emojis**: la página no usa ninguno. Los símbolos tipográficos (`→`, `◀`, `▶`) no son emojis y se conservan a propósito.
- `src/tests/copy.test.tsx` es el guard: si la palabra vuelve al copy de marca, la suite falla.
- La edad y los años de dedicación **se calculan**, no se escriben: viven en `src/data/about.ts` (`ageOn()`, `yearsOfPracticeOn()`) y Bio los lee en cada render. No hardcodees "26 años" ni "4 años" en el copy.

## Brand

| Token | Value |
|---|---|
| Display font | Cormorant Garamond — self-hosted, variable 300–700 (roman + italic) |
| Body font | Figtree — self-hosted, variable 300–600 |
| Deep background | `#1f0f14` |
| Primary rose | `#c73a5a` |
| Light rose | `#fef0f5` |
| Accent gold | `#c99a4a` |
| Text on light | `#3a1f28` |
| Warm white | `#fffafc` |

## WhatsApp number

- `src/data/contact.ts` is the **single source of truth**. `About.tsx`, `Contact.tsx`, `WhatsAppFab.tsx` and `scripts/service-pages.ts` all build their href with `whatsappLink()`; `Hero.tsx` is the one CTA that scrolls instead of opening WhatsApp. Never hardcode the number anywhere else.
- **Every WhatsApp CTA prefills its first message.** An empty chat makes the visitor invent the opening line right at the moment of converting, so `WHATSAPP_MESSAGE_ABOUT`, `WHATSAPP_MESSAGE_CONTACT`, `WHATSAPP_MESSAGE_FAB` and `WHATSAPP_MESSAGE_FAQ` live in `src/data/contact.ts`; `servicePageMessage()` in `scripts/service-pages.ts` builds the service one from the service title. Each one names the section it came from, so Rocío can tell what prompted the contact. Do not call `whatsappLink()` bare from a CTA.
- Prefilled messages follow the copy rules: no emojis, and never the word «trabajo» or its derivatives.
- The same number has three correct forms. Using the wrong one breaks the CTA:

| Destination | Form | Why |
|---|---|---|
| `wa.me` href | `542974216017` | Digits only. A `+`, space or dash makes the link dead. |
| Visible UI text | `+54 297 421 6017` | Human-readable. |
| JSON-LD `telephone` | `+54 297 421 6017` | schema.org wants the international form with `+`. |

- `src/tests/whatsapp.test.tsx` locks that format, so a bad edit fails loudly. `Hero.test.tsx` / `Contact.test.tsx` assert against the constant, never against literal digits.
- **Confirmed on a real phone:** the link opens a chat on the correct number in the digits-only form. Argentine `+54 9 297 421 6017` mobiles are written with a `9`, but the `wa.me` convention drops it, which is what the constant does. If it ever regresses, the fix is a single character in `src/data/contact.ts`.
- The test file is named `whatsapp.test.tsx`, not `contact.test.tsx`: the filesystem is case-insensitive on Windows, so a name differing from `Contact.test.tsx` only by case would resolve to it and overwrite that suite.

