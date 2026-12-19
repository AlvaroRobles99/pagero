/**
 * The static service pages (/servicios/<id>/).
 *
 * Reads the bytes the generator actually writes, into a temporary directory
 * outside the project, and checks the contract each page has to keep: its own
 * URL and metadata, the full service copy, the WhatsApp entry point, links to
 * every sibling page, and the copy rules.
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import services from '../data/services'
import { WHATSAPP_DISPLAY, WHATSAPP_NUMBER } from '../data/contact'
import { SITE_ORIGIN } from '../data/site'
import {
  buildServicePages,
  servicePageDescription,
  servicePageMessage,
  servicePageTitle,
  serviceUrl,
} from '../../scripts/service-pages'

const PROJECT_ROOT = process.cwd()
const outDir = mkdtempSync(join(tmpdir(), 'sanarse-service-pages-'))
const pages = buildServicePages({ outDir, rootDir: PROJECT_ROOT })

afterAll(() => {
  rmSync(outDir, { recursive: true, force: true })
})

function readPage(id: string): string {
  return readFileSync(join(outDir, 'servicios', id, 'index.html'), 'utf8')
}

function parsePage(id: string): Document {
  return new DOMParser().parseFromString(readPage(id), 'text/html')
}

describe('páginas de servicio — generación', () => {
  it('escribe una página por cada servicio declarado, en el orden de los datos', () => {
    expect(pages.map((page) => page.id)).toEqual(services.map((service) => service.id))
    for (const service of services) {
      expect(readPage(service.id)).toContain('<!DOCTYPE html>')
    }
  })

  it('publica cada página en /servicios/<id>/ con barra final', () => {
    for (const page of pages) {
      expect(page.path).toBe(`/servicios/${page.id}/`)
      expect(serviceUrl(page.id)).toBe(`${SITE_ORIGIN}/servicios/${page.id}/`)
    }
  })
})

describe('páginas de servicio — entrega', () => {
  const html = readPage('tarot-angelical')
  const page = parsePage('tarot-angelical')

  it('trae el CSS de marca inline y no carga el bundle de React', () => {
    const style = page.querySelector('style')?.textContent ?? ''
    expect(style).toContain('--color-primary')
    expect(style).toContain('--font-display')
    expect(style).toContain('@font-face')
    expect(style).toContain('.others')
    expect(page.querySelectorAll('script[src]')).toHaveLength(0)
    expect(page.querySelectorAll('link[rel="stylesheet"]')).toHaveLength(0)
    expect(html).not.toContain('/assets/')
    expect(page.querySelector('#root')).toBeNull()
  })

  it('precarga las dos fuentes de la primera pantalla, con crossorigin', () => {
    const preloads = [...page.querySelectorAll('link[rel="preload"][as="font"]')]
    expect(preloads).toHaveLength(2)
    for (const link of preloads) expect(link.hasAttribute('crossorigin')).toBe(true)
  })

  it('carga el contenedor GTM una sola vez, async, con gtm.js encolado antes del loader', () => {
    const gtmId = 'GTM-K4GX5NLJ'
    expect(html.split(gtmId).length - 1).toBe(1)
    expect(html).toContain('gtmLoader.async = true')
    expect(html.indexOf("event: 'gtm.js'")).toBeLessThan(html.indexOf(gtmId))
    expect(html).not.toContain('googletagmanager.com/gtag/js')
  })

  it('empuja los clicks al dataLayer con la fuente service-page y el id del servicio', () => {
    expect(html).toContain("event: 'whatsapp_click', source: 'service-page'")
    expect(html).toContain("event: 'video_click', service: video.getAttribute('data-video')")
  })
})

for (const service of services) {
  describe(`página de servicio — ${service.title}`, () => {
    const page = parsePage(service.id)

    it('tiene el título del servicio como único h1', () => {
      const headings = [...page.querySelectorAll('h1')]
      expect(headings).toHaveLength(1)
      expect(headings[0]?.textContent).toBe(service.title)
    })

    it('muestra la descripción corta y el texto completo del servicio', () => {
      const text = page.body.textContent ?? ''
      expect(text).toContain(service.description)
      for (const paragraph of service.fullDescription.split('\n\n')) {
        expect(text).toContain(paragraph)
      }
    })

    it('precarga WhatsApp con el mensaje del servicio en todos sus CTA', () => {
      const ctas = [...page.querySelectorAll('a[data-whatsapp]')]
      expect(ctas.length).toBeGreaterThanOrEqual(2)
      const expected = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        servicePageMessage(service),
      )}`
      for (const cta of ctas) {
        expect(cta.getAttribute('href')).toBe(expected)
        expect(cta.getAttribute('target')).toBe('_blank')
      }
    })

    it('enlaza los otros siete servicios y la vuelta al inicio', () => {
      const hrefs = [...page.querySelectorAll('.others a')].map((link) =>
        link.getAttribute('href'),
      )
      const expected = services
        .filter((other) => other.id !== service.id)
        .map((other) => `/servicios/${other.id}/`)
      expect(hrefs).toEqual(expected)
      expect(page.querySelector('.back a')?.getAttribute('href')).toBe('/')
    })

    it('enlaza el video externo solo cuando el servicio lo declara', () => {
      const video = page.querySelector('a[data-video]')
      if (service.videoUrl) {
        expect(video?.getAttribute('href')).toBe(service.videoUrl)
        expect(video?.getAttribute('data-video')).toBe(service.id)
        expect(video?.getAttribute('target')).toBe('_blank')
      } else {
        expect(video).toBeNull()
      }
    })

    it('declara su canonical absoluto, og:url y twitter con barra final', () => {
      const expected = `${SITE_ORIGIN}/servicios/${service.id}/`
      expect(serviceUrl(service.id)).toBe(expected)
      expect(page.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(expected)
      expect(page.querySelector('meta[property="og:url"]')?.getAttribute('content')).toBe(expected)
      expect(page.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
        'index, follow',
      )
      expect(page.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe(
        'summary_large_image',
      )
      expect(page.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
        `${SITE_ORIGIN}/images/og-image.png`,
      )
      expect(page.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(
        `${SITE_ORIGIN}/images/og-image.png`,
      )
    })

    it('tiene title y description propios, con la ciudad y dentro del largo del SERP', () => {
      const title = page.querySelector('title')?.textContent ?? ''
      expect(title).toBe(servicePageTitle(service))
      expect(title).toContain(service.title)
      expect(title).toContain('San Rafael, Mendoza')
      expect(title).toContain('Sanarse')
      expect(title.length).toBeLessThanOrEqual(65)

      const description =
        page.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''
      expect(description).toBe(servicePageDescription(service))
      expect(description.length).toBeGreaterThan(50)
      expect(description.length).toBeLessThanOrEqual(160)
      expect(page.querySelector('meta[property="og:description"]')?.getAttribute('content')).toBe(
        description,
      )
    })

    it('publica JSON-LD Service con el NAP del negocio y sin ofertas ni precios', () => {
      const raw = page.querySelector('script[type="application/ld+json"]')?.textContent ?? ''
      expect(() => JSON.parse(raw)).not.toThrow()
      const data = JSON.parse(raw)
      expect(data['@type']).toBe('Service')
      expect(data.name).toBe(service.title)
      expect(data.url).toBe(serviceUrl(service.id))
      expect(data.provider['@type']).toBe('HealthAndBeautyBusiness')
      expect(data.provider.telephone).toBe(WHATSAPP_DISPLAY)
      expect(data.provider.address).toEqual({
        '@type': 'PostalAddress',
        addressLocality: 'San Rafael',
        addressRegion: 'Mendoza',
        addressCountry: 'AR',
      })
      expect(data.areaServed).toHaveLength(3)
      expect(raw).not.toContain('"offers"')
      expect(raw).not.toContain('priceCurrency')
    })

    it('respeta las reglas de copy: sin «trabajo», sin emojis y sin precios', () => {
      const text = page.body.textContent ?? ''
      expect(text).not.toMatch(/trabaj/i)
      expect(text).not.toContain('$')
      expect(text).not.toMatch(/[\u{1F000}-\u{1FAFF}]/u)
    })
  })
}
