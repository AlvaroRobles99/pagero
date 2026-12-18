/**
 * One static page per service.
 *
 * The home is a client-rendered SPA: its text only exists after the bundle runs.
 * A service page cannot afford that — the whole point is a URL that ranks for
 * its own query — so these pages are plain HTML with the brand CSS inlined and
 * no React at all. They are generated from `src/data/services.ts`, the same
 * array the home reads, so a service is never written twice.
 *
 * The generator is a plain function so the test suite can build the pages into
 * a temporary directory and assert on the real bytes instead of on a mock.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import services from '../src/data/services'
import type { Service } from '../src/data/services'
import { WHATSAPP_DISPLAY, whatsappLink } from '../src/data/contact'

/** The production origin: www answers 200 and the apex 308-redirects here. */
export const SITE_ORIGIN = 'https://www.sanarseconro.com'

const OG_IMAGE = `${SITE_ORIGIN}/images/og-image.png`
const GTM_ID = 'GTM-K4GX5NLJ'
const MODALITY =
  'Sesiones presenciales en San Rafael, Mendoza y a distancia por WhatsApp.'

/** Absolute URL of a service page, with the trailing slash it is served at. */
export function serviceUrl(id: string): string {
  return `${SITE_ORIGIN}/servicios/${id}/`
}

/**
 * `<title>` for a service page. The city is what makes the page eligible for a
 * local query, and the brand is what makes it recognizable in a SERP.
 */
export function servicePageTitle(service: Service): string {
  return `${service.title} en San Rafael, Mendoza | Sanarse`
}

/** Meta description: the card line plus the modality, always under 160 chars. */
export function servicePageDescription(service: Service): string {
  return `${service.description} ${MODALITY}`
}

/** The message each service page prefills, built from the service title. */
export function servicePageMessage(service: Service): string {
  return `Hola Rocío, me interesa ${service.title}. ¿Me contás cómo funciona?`
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Structured data for the page. The provider repeats name, telephone and
 * address instead of pointing at the home's `@id`: this is a separate document,
 * and a crawler should not have to fetch another page to complete the NAP.
 *
 * `offers` stays out on purpose — prices are not published anywhere on the site.
 */
function serviceJsonLd(service: Service): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    serviceType: service.title,
    description: service.fullDescription.replace(/\s+/g, ' ').trim(),
    url: serviceUrl(service.id),
    provider: {
      '@type': 'HealthAndBeautyBusiness',
      name: 'Sanarse',
      telephone: WHATSAPP_DISPLAY,
      url: `${SITE_ORIGIN}/`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'San Rafael',
        addressRegion: 'Mendoza',
        addressCountry: 'AR',
      },
    },
    areaServed: [
      { '@type': 'City', name: 'San Rafael' },
      { '@type': 'AdministrativeArea', name: 'Mendoza' },
      { '@type': 'Country', name: 'Argentina' },
    ],
  }

  // A literal `</script>` would close the block early; `\u003c` is valid JSON
  // and parses back to `<`.
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c')
}

/**
 * The GTM container, with the same two constraints as index.html: the loader is
 * async (the site has no third-party request on the render path) and `gtm.js`
 * is pushed before the loader exists, because the container keys its
 * enhanced-measurement page_view on that event.
 */
const GTM_SNIPPET = `<script>
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
      const gtmLoader = document.createElement('script')
      gtmLoader.async = true
      gtmLoader.src = 'https://www.googletagmanager.com/gtm.js?id=${GTM_ID}'
      document.head.appendChild(gtmLoader)
    </script>`

/**
 * Conversion events for a page that ships no bundle. `source: 'service-page'`
 * is the same vocabulary the React app pushes, so GA4 reports one funnel
 * instead of two. It is inline because these pages have no module script.
 */
const CLICK_SNIPPET = `<script>
      window.dataLayer = window.dataLayer || []
      document.addEventListener('click', function (event) {
        var node = event.target
        if (!node || typeof node.closest !== 'function') return
        var whatsapp = node.closest('[data-whatsapp]')
        if (whatsapp) window.dataLayer.push({ event: 'whatsapp_click', source: 'service-page' })
        var video = node.closest('[data-video]')
        if (video) window.dataLayer.push({ event: 'video_click', service: video.getAttribute('data-video') })
      })
    </script>`

function pageHtml(service: Service, all: readonly Service[], css: string): string {
  const url = serviceUrl(service.id)
  const title = servicePageTitle(service)
  const description = servicePageDescription(service)
  const whatsapp = whatsappLink(servicePageMessage(service))

  const paragraphs = service.fullDescription
    .split('\n\n')
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join('\n        ')

  const others = all
    .filter((other) => other.id !== service.id)
    .map(
      (other) => `<li>
            <a href="/servicios/${other.id}/">
              <span class="other-title">${escapeHtml(other.title)}</span>
              <span class="other-desc">${escapeHtml(other.description)}</span>
            </a>
          </li>`,
    )
    .join('\n          ')

  const video = service.videoUrl
    ? `<a class="video" href="${escapeHtml(service.videoUrl)}" target="_blank" rel="noopener noreferrer" data-video="${service.id}">
        <span aria-hidden="true">▶</span> Ver el video en Instagram
      </a>`
    : ''

  const cta = (label: string) =>
    `<a class="cta" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer" data-whatsapp="service-page">${label}</a>`

  return `<!DOCTYPE html>
<html lang="es-AR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!-- Google Tag Manager. Same container and same two rules as index.html:
         the loader is async, and gtm.js is queued before it. -->
    ${GTM_SNIPPET}

    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <link rel="canonical" href="${url}" />
    <meta name="robots" content="index, follow" />
    <meta name="theme-color" content="#1f0f14" />

    <meta property="og:type" content="website" />
    <meta property="og:locale" content="es_AR" />
    <meta property="og:site_name" content="Sanarse" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeHtml(`${service.title} con Rocío Durazno — Sanarse`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />

    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <!-- The two faces the first screen needs, with crossorigin: fonts are
         always fetched in CORS mode, and without it the browser downloads each
         file twice. -->
    <link rel="preload" href="/fonts/cormorant-garamond-latin.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossorigin />

    <script type="application/ld+json">
${serviceJsonLd(service)}
    </script>

    <style>
${css}
    </style>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">Sanarse</a>
      <a class="nav-link" href="/#preguntas">Preguntas frecuentes</a>
    </header>

    <main class="page">
      <p class="eyebrow">Servicios</p>
      <h1>${escapeHtml(service.title)}</h1>
      <p class="lead">${escapeHtml(service.description)}</p>

      ${cta('Consultar por WhatsApp')}

      <div class="body">
        ${paragraphs}
      </div>

      ${video}

      <p class="modality">${MODALITY}</p>

      ${cta('Escribime por WhatsApp')}

      <section class="others">
        <h2>Otros servicios</h2>
        <ul>
          ${others}
        </ul>
      </section>

      <p class="back"><a href="/">Volver al inicio</a></p>
    </main>

    <footer class="site-footer">
      <p>© ${new Date().getFullYear()} Sanarse — Todos los derechos reservados</p>
    </footer>

    ${CLICK_SNIPPET}
  </body>
</html>
`
}

export interface BuiltPage {
  id: string
  /** Site-relative path the page is served at, trailing slash included. */
  path: string
  html: string
}

export interface BuildOptions {
  /** Directory the pages are written under, usually `public`. */
  outDir: string
  /** Project root, where `src/` lives. */
  rootDir: string
}

/**
 * Writes `/servicios/<id>/index.html` for every service and returns the pages
 * it built, so a caller (the build script, or a test) can inspect them.
 */
export function buildServicePages({ outDir, rootDir }: BuildOptions): BuiltPage[] {
  // The brand stylesheet carries the tokens, the font faces and the reset; the
  // page stylesheet carries the layout. Both are inlined: these documents have
  // no bundle, so there is no request to hang a <link> on.
  const css = [
    readFileSync(join(rootDir, 'src', 'index.css'), 'utf8'),
    readFileSync(join(rootDir, 'src', 'pages', 'service-page.css'), 'utf8'),
  ].join('\n')

  return services.map((service) => {
    const html = pageHtml(service, services, css)
    const dir = join(outDir, 'servicios', service.id)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html, 'utf8')

    return { id: service.id, path: `/servicios/${service.id}/`, html }
  })
}
