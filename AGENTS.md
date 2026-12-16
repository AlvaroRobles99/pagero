# Sanarse — AGENTS.md

## Reglas

Antes de planificar cambios grandes en el proyecto (nuevas secciones, cambios de estructura, refactors, rediseños), leé `docs/project.md` para entender la arquitectura completa y el sistema de diseño actual.

Cuando el trabajo toque UI (secciones nuevas, cambios visuales, tipografía, color, layout o rediseños), cargá la skill `frontend-design` (`.opencode/skills/frontend-design/SKILL.md`) antes de proponer o escribir código, para mantener la identidad visual de la marca y evitar resultados genéricos.

## Project

React SPA (Vite + CSS Modules) for "Sanarse", a holistic therapy brand (tarot, energy cleansing). All content is in Spanish.

## Commands

- `bun run dev` — start Vite dev server
- `bun run build` — production build
- `bun run preview` — preview production build
- `bun run test` — run all tests (Vitest)
- `bun run test:watch` — run tests in watch mode
- `bun run generate:og` — regenerate `public/images/og-image.png` from `scripts/generate-og.ts`
- `bun run convert:products` — convert `fotos-originales/productos/` to the 1200×1500 WebP cards under `public/images/productos/` (add `--placeholders` to regenerate the brand placeholders)
- `bun run typecheck` — type-check the app, the tests and the Node tooling (`bun check`, TypeScript 7)

## Structure

| Path | Purpose |
|---|---|
| `docs/project.md` | Full project documentation |
| `index.html` | Vite entry HTML |
| `vite.config.ts` | Vite config |
| `src/main.tsx` | React entry point |
| `src/App.tsx` | Layout — Hero, then About → Reviews → Services → Productos → Bio → Contact |
| `src/index.css` | Global reset + CSS variables + the self-hosted `@font-face` blocks |
| `src/shared.module.css` | Shared styles (btn-primary) |
| `src/components/Lotus/` | Animated lotus SVG divider |
| `src/components/Hero/` | Hero section + module CSS |
| `src/components/About/` | About section: how the process starts + module CSS |
| `src/components/Bio/` | Horizontal bio card with Rocío's portrait and story + module CSS |
| `src/components/Services/` | Services cards + module CSS |
| `src/components/Products/` | Product cards and the compact combos card: photo, category, short description, one WhatsApp link per card, plus the combo carousel + module CSS |
| `src/components/Reviews/` | Reviews carousel: arrows on desktop, swipe on touch, auto-advance + module CSS |
| `src/components/Faq/` | Preguntas frecuentes: six objection-handling Q&As + soft WhatsApp CTA (`faq` source) + module CSS |
| `src/components/Contact/` | Contact section: invitation, location/modality line, WhatsApp CTA, social links + module CSS |
| `src/components/Footer/` | Footer with the section nav, year + module CSS |
| `src/components/WhatsAppFab/` | Fixed WhatsApp button pinned to the viewport corner + module CSS |
| `src/data/about.ts` | Fechas personales (cumpleaños y año de inicio) + `ageOn()` / `yearsOfPracticeOn()` para el copy de Bio |
| `src/data/contact.ts` | WhatsApp number constants, the prefilled first messages (`productMessage`, `comboMessage` included) and the `whatsappLink()` helper (single source of truth) |
| `src/data/products.ts` | `PRODUCTS`, `COMBOS` and `CATEGORY_LABEL` of the `#productos` section; each `id` is also the name of the WebP. No prices, no stock, no variants |
| `src/data/hero.ts` | `HERO_PHOTOS` (the hero tríptico) + `LCP_PHOTO`, the frame the `index.html` image preload must name |
| `src/lib/useOnScreen.ts` | `useOnScreen()`: reveals an element the first time it enters the viewport; shared by the Services and Products cards |
| `src/lib/analytics.ts` | Custom conversion events, each sent to Vercel `track()` **and** pushed to GTM's `window.dataLayer` for GA4: `trackWhatsAppClick()` names which CTA opened WhatsApp (including `products` and `faq`), `trackHeroCtaClick()` watches the hero's scroll CTA, `trackVideoClick()` records which service's external video was opened, `trackProductClick()` records which product or combo was asked for |
| `src/tests/` | Vitest suites, one per component (including `Faq.test.tsx`) + `seo.test.tsx` for the `index.html` meta, `whatsapp.test.tsx` for the link format, `analytics.test.ts` for the conversion events, `fonts.test.tsx` for font delivery, `products-images.test.ts` for the product photos, `deploy.test.tsx` for `vercel.json`, `lcp.test.tsx` for the LCP image preload, `inline-css.test.ts` for the inlined stylesheet and `gtm.test.ts` for the Google Tag Manager container |
| `scripts/generate-og.ts` | Builds the 1200×630 share image (inline SVG → PNG via resvg) |
| `scripts/convert-products.ts` | Product photos → 1200×1500 WebP cards (sharp); `--placeholders` regenerates the brand placeholders |
| `scripts/inline-css.ts` | Vite build plugin: inlines the single stylesheet into the HTML `<style>` and stops emitting the file, so the CSS is not a render-blocking request |
| `scripts/fonts/` | Brand TTFs, used only by the OG generator |
| `public/fonts/` | Self-hosted brand fonts, WOFF2 variable + latin subset (`cormorant-garamond-latin.woff2`, `cormorant-garamond-italic-latin.woff2`, `figtree-latin.woff2`) |
| `public/images/` | Static assets (`agenda-cuarzos.webp`, `logo.png`, the three hero photographs, `rocio-tarot.webp` for the bio card, generated `og-image.png`) |
| `public/images/productos/` | One 1200×1500 WebP per photograph, written by `bun run convert:products`: one per product, one per combo carousel view (`combo-limpieza-1`, `-2`, `-3`); the file name is the image id |
| `public/favicon.ico`, `public/favicon-16x16.png`, `public/favicon-32x32.png`, `public/android-chrome-192x192.png`, `public/android-chrome-512x512.png` | Tab/PWA icon set — static files supplied as-is, not generated |
| `public/apple-touch-icon.png` | 180×180 iOS home-screen icon (iOS does not accept SVG here); static file |
| `public/site.webmanifest` | PWA manifest: brand name, deep theme/background `#1f0f14`, android icons |
| `public/robots.txt`, `public/sitemap.xml` | Crawl contract: allow everything, and the single canonical URL. Both absolute and guarded by `src/tests/seo.test.tsx` |
| `vercel.json` | Deploy headers: `immutable` caching for `/assets` and `/fonts` only (see "Fonts" below) |

## Fonts

- The brand fonts are **self-hosted**, never loaded from Google Fonts. A third-party stylesheet blocks the first paint of the whole page; removing it reclaimed ~780 ms on Lighthouse's mobile profile. `src/tests/fonts.test.tsx` fails if a `fonts.googleapis.com` or `fonts.gstatic.com` reference comes back.
- Three WOFF2 files in `public/fonts/`, declared in `src/index.css` with `font-display: swap`. The `font-weight` range in each `@font-face` is a contract: a weight outside it is synthesised, not downloaded.
- **Replacing a font file requires renaming it.** `/fonts/*` is served `immutable` for a year, so new bytes under the same name never reach a returning visitor.
- `index.html` preloads only the two faces the first screen needs (Cormorant for the hero `h1`, Figtree for body copy), each with `crossorigin` — fonts are always fetched in CORS mode, and without it the browser downloads every file twice.
- Only the latin subset ships, and it covers the copy: `U+0000-00FF` has á é í ó ú ñ, `U+2000-206F` has the em dash and middle dot.

## SEO + Social

- Meta lives in `index.html` only — canonical, Open Graph, Twitter card, `theme-color`, `robots`, and a JSON-LD `@graph` (Organization, HealthAndBeautyBusiness, Person, WebSite). The business node is typed `HealthAndBeautyBusiness`, a schema.org subtype of `LocalBusiness`, because Google asks for the most specific applicable type; it publishes the confirmed `telephone`, `address` (San Rafael, Mendoza) and `areaServed` so its NAP stands on its own. `geo`, `priceCurrency`, `offers` and `openingHours` stay out until they are real facts.
- `src/tests/seo.test.tsx` reads `index.html` from disk and asserts the whole contract, so a removed tag fails the suite.
- Production origin is **`https://www.sanarseconro.com/`**: Vercel answers 200 on the `www` host and 308-redirects the apex, so the canonical names `www`. `canonical`, `og:url`, `og:image` and `twitter:image` are absolute; `SITE_ORIGIN` in `src/tests/seo.test.tsx` is the single source of truth for that origin.
- `public/robots.txt` and `public/sitemap.xml` are the crawl contract — one allow-all rule and the single canonical URL — and the same suite fails if either drifts from `SITE_ORIGIN`.
- Local SEO: the `<title>` and descriptions pair the services with «San Rafael, Mendoza», the HealthAndBeautyBusiness JSON-LD publishes `telephone`, `address` and `areaServed`, and Contact declares the modality (presencial + a distancia). The hero stays city-free by design.
- The `h1` names the offer — «Limpiezas energéticas, tarot y abrecaminos» — not the brand. `Sanarse` sits above it as a gold wordmark `<p>`; the brand still signs the hero without owning the only heading. Do not "restore" the brand as the `h1`, and do not repeat the offer elsewhere: `App.test.tsx` fails if that sentence appears twice on the page. The Services section used to carry it as an eyebrow and no longer does. «abrecaminos» is one word on purpose: in a list, «y abre caminos» reads as a verb. The testimonials keep «abre caminos» because they are verbatim quotes.
- `og-image.png` is generated, not hand-drawn. Change `scripts/generate-og.ts`, then run `bun run generate:og`.
- The LCP photograph is preloaded from `index.html` (`<link rel="preload" as="image">`). This is a client-rendered SPA, so the `<img>` does not exist until the bundle runs; `fetchpriority` alone is too late and Lighthouse reports the request as undiscoverable. Two rules: the preload carries **no** `crossorigin` (an image preload with it forces a second download), and its `href` must match `LCP_PHOTO.src` from `src/data/hero.ts`. `src/tests/lcp.test.tsx` fails if either drifts.

## Products

- `#productos` sits between Services and Bio. A product card is one `<a>` to `wa.me`: a product has exactly one action, so the card is the target instead of a smaller button inside it. There is no modal — unlike a service, a product has no long copy behind a second click. The combo is the exception: its photo carousel needs buttons, and interactive content inside an anchor is invalid, so the combo is an `<article>` and only its CTA is the link. The combo card is also deliberately narrow (`320px`): it is an add-on, not a fourth product row.
- Data lives in `src/data/products.ts` (`PRODUCTS`, `COMBOS`, `CATEGORY_LABEL`). Adding a product means one entry there plus its WebP; the grid, the WhatsApp message and the tests read from it. An empty `COMBOS` hides the whole promo block without touching the layout.
- **No prices are published.** The card says «Consultar por WhatsApp» and the prefilled message is the quote. A price that goes stale on a card is worse than no price, and the same reason keeps `offers` out of the JSON-LD.
- **Photos go through `bun run convert:products`, never raw.** Output is 1200×1500 (4:5, `cover`), WebP quality 78, 120 KB max. Originals stay in `fotos-originales/`, which is git-ignored. The card frame reserves `aspect-ratio: 4 / 5`, so an off-proportion photo is cropped instead of breaking the row. A combo names one file per carousel view (`combo-limpieza-1.jpg` → `combo-limpieza-1.webp`); the script reads the declared `src` values, so it needs no manual id list.
- `src/tests/products-images.test.ts` fails if a declared `src` is missing, is not a real WebP, or exceeds the budget: a broken card is otherwise silent in the browser.

## MCP

- Context7 MCP server is configured in the **global** opencode config (`~/.config/opencode/opencode.jsonc`) with its API key, for up-to-date library docs and code examples. This repo's `opencode.json` declares only `instructions`; agents, models and MCP are defined globally. A project config outranks the global one, so adding any of those here would shadow the global value instead of extending it.
- When the user asks to plan or research something for the project, use Context7 to fetch current documentation.

## Copy

- El copy visible **nunca usa la palabra «trabajo»** ni sus derivados (`trabajos`, `trabajar`, `trabaja`, `trabajamos`). Usá sinónimos: `labor`, `proceso`, `acompañamiento`, `práctica`, `sesión`, `objetivo`.
- La única excepción es `src/data/reviews.ts`: son citas textuales de clientas reales, publicadas palabra por palabra, así que no se reescriben.
- El copy va **sin emojis**: la página no usa ninguno. Los símbolos tipográficos (`✕` del modal, `★`, `◀`, `▶`, `❤`) no son emojis y se conservan a propósito.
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

- `src/data/contact.ts` is the **single source of truth**. `About.tsx`, `Contact.tsx`, `ServiceModal.tsx` and `WhatsAppFab.tsx` all build their href with `whatsappLink()`; `Hero.tsx` is the one CTA that scrolls instead of opening WhatsApp. Never hardcode the number anywhere else.
- **Every WhatsApp CTA prefills its first message.** An empty chat makes the visitor invent the opening line right at the moment of converting, so `WHATSAPP_MESSAGE_ABOUT`, `WHATSAPP_MESSAGE_CONTACT`, `WHATSAPP_MESSAGE_FAB` and `WHATSAPP_MESSAGE_FAQ` live in `src/data/contact.ts`; `ServiceModal` builds its own with the service title, and the product cards use `productMessage()` / `comboMessage()`. Each one names the section it came from, so Rocío can tell what prompted the contact. Do not call `whatsappLink()` bare from a CTA.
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

