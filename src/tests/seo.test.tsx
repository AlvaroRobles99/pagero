/**
 * Meta contract for index.html.
 *
 * This suite reads the real file from disk rather than a rendered component,
 * because the tags under test live in the static shell that React never touches.
 * It locks in two things: the discovery/preview contract, and the honesty
 * constraint that unpublished business facts must stay out of structured data.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SOCIAL_LINKS } from '../data/social'
import services from '../data/services'

// Vitest runs with the project root as cwd (see vitest.config.js).
const PROJECT_ROOT = process.cwd()
const INDEX_HTML_PATH = resolve(PROJECT_ROOT, 'index.html')

const html = readFileSync(INDEX_HTML_PATH, 'utf8')
const doc = new DOMParser().parseFromString(html, 'text/html')

/**
 * Narrows a lookup the suite asserts on, so the reads after it are typed.
 * The JS version assumed the value was there and would have thrown otherwise.
 */
function required<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`${what} not found in index.html`)
  return value
}

/** Content of <meta property="..."> (Open Graph convention). */
const og = (property: string) =>
  doc.querySelector(`meta[property="${property}"]`)?.getAttribute('content') ?? null
/** Content of <meta name="..."> (Twitter / document convention). */
const metaName = (name: string) =>
  doc.querySelector(`meta[name="${name}"]`)?.getAttribute('content') ?? null
const linkHref = (rel: string) =>
  doc.querySelector(`link[rel="${rel}"]`)?.getAttribute('href') ?? null
const jsonLdRaw =
  doc.querySelector('script[type="application/ld+json"]')?.textContent ?? null
if (jsonLdRaw === null) throw new Error('script[type="application/ld+json"] not found in index.html')

const ABSOLUTE_URL = /^https?:\/\//i
/**
 * The production origin. www answers 200 and the apex 308-redirects here, so
 * this is the only correct canonical host. robots.txt and sitemap.xml must
 * agree with it, or the site tells crawlers two different stories.
 */
const SITE_ORIGIN = 'https://www.sanarseconro.com'
const ogImage = og('og:image')

describe('index.html — canonical URL', () => {
  it('declares a canonical link with a non-empty href', () => {
    expect(linkHref('canonical'), 'link[rel=canonical] not found in index.html').toBeTruthy()
    expect(linkHref('canonical')).not.toBe('')
  })

  it('points the canonical at the live origin, with the slash the page is served at', () => {
    expect(linkHref('canonical'), 'link[rel=canonical] must exist to be checked').toBe(
      `${SITE_ORIGIN}/`,
    )
  })
})

describe('index.html — the title', () => {
  it('names the services, the city and the brand without overrunning the SERP', () => {
    const title = doc.querySelector('title')?.textContent ?? ''
    expect(title).toContain('Tarot')
    expect(title).toContain('San Rafael')
    expect(title).toContain('Sanarse')
    expect(title.length).toBeGreaterThan(30)
    expect(title.length).toBeLessThanOrEqual(65)
  })
})

describe('index.html — Open Graph', () => {
  it('declares og:type as website', () => {
    expect(og('og:type'), 'meta[property="og:type"] not found').toBe('website')
  })

  it('declares a non-empty og:title', () => {
    expect(og('og:title'), 'meta[property="og:title"] not found').toBeTruthy()
    expect(required(og('og:title'), 'meta[property="og:title"]').length).toBeGreaterThan(0)
  })

  it('declares a non-empty og:description of at most 160 characters', () => {
    expect(og('og:description'), 'meta[property="og:description"] not found').toBeTruthy()
    expect(required(og('og:description'), 'meta[property="og:description"]').length).toBeGreaterThan(0)
    expect(required(og('og:description'), 'meta[property="og:description"]').length).toBeLessThanOrEqual(160)
  })

  it('declares og:image pointing at the generated share image', () => {
    expect(ogImage, 'meta[property="og:image"] not found').toBeTruthy()
    expect(ogImage).toBe(`${SITE_ORIGIN}/images/og-image.png`)
  })

  it('declares og:image:width 1200 and og:image:height 630', () => {
    expect(og('og:image:width'), 'meta[property="og:image:width"] not found').toBe('1200')
    expect(og('og:image:height'), 'meta[property="og:image:height"] not found').toBe('630')
  })

  it('declares a non-empty Spanish og:image:alt', () => {
    expect(og('og:image:alt'), 'meta[property="og:image:alt"] not found').toBeTruthy()
    expect(required(og('og:image:alt'), 'meta[property="og:image:alt"]').length).toBeGreaterThan(0)
  })

  it('declares og:url', () => {
    expect(og('og:url'), 'meta[property="og:url"] not found').toBeTruthy()
  })

  it('declares og:locale and og:site_name', () => {
    expect(og('og:locale'), 'meta[property="og:locale"] not found').toBe('es_AR')
    expect(og('og:site_name'), 'meta[property="og:site_name"] not found').toBe('Sanarse')
  })

  it('publishes absolute og:url and og:image so the card resolves off-site', () => {
    expect(og('og:url'), 'og:url must exist to be checked').toBe(`${SITE_ORIGIN}/`)
    expect(ogImage, 'og:image must exist to be checked').toMatch(ABSOLUTE_URL)
  })
})

describe('index.html — Twitter card', () => {
  it('declares a summary_large_image card', () => {
    expect(metaName('twitter:card'), 'meta[name="twitter:card"] not found').toBe(
      'summary_large_image',
    )
  })

  it('declares twitter:title, twitter:description and twitter:image', () => {
    expect(metaName('twitter:title'), 'meta[name="twitter:title"] not found').toBeTruthy()
    expect(
      metaName('twitter:description'),
      'meta[name="twitter:description"] not found',
    ).toBeTruthy()
    expect(metaName('twitter:image'), 'meta[name="twitter:image"] not found').toBeTruthy()
  })

  it('publishes an absolute twitter:image', () => {
    expect(metaName('twitter:image'), 'twitter:image must exist to be checked').toBe(
      `${SITE_ORIGIN}/images/og-image.png`,
    )
  })
})

describe('index.html — document meta', () => {
  it('declares theme-color with the deep brand background', () => {
    expect(metaName('theme-color'), 'meta[name="theme-color"] not found').toBe('#1f0f14')
  })

  it('declares robots as index, follow', () => {
    expect(metaName('robots'), 'meta[name="robots"] not found').toBe('index, follow')
  })

  it('links the favicon set (ico, 16 and 32 PNG), not an SVG', () => {
    const icons = [...doc.querySelectorAll('link[rel="icon"]')]
    expect(icons.length, 'index.html must link three favicon files').toBe(3)
    const expected = new Map([
      ['/favicon.ico', { sizes: 'any', type: null }],
      ['/favicon-16x16.png', { sizes: '16x16', type: 'image/png' }],
      ['/favicon-32x32.png', { sizes: '32x32', type: 'image/png' }],
    ])
    for (const link of icons) {
      const href = required(link.getAttribute('href'), 'favicon link href')
      const spec = expected.get(href)
      expect(spec, `unexpected favicon href: ${href}`).toBeTruthy()
      const attrs = required(spec, `favicon spec for ${href}`)
      expect(link.getAttribute('sizes'), `wrong sizes on ${href}`).toBe(attrs.sizes)
      expect(link.getAttribute('type'), `wrong type on ${href}`).toBe(attrs.type)
    }
  })

  it('links an apple-touch-icon', () => {
    expect(linkHref('apple-touch-icon'), 'link[rel="apple-touch-icon"] not found').toBe(
      '/apple-touch-icon.png',
    )
  })

  it('links the web manifest', () => {
    expect(linkHref('manifest'), 'link[rel="manifest"] not found').toBe('/site.webmanifest')
  })

  it('declares the regional language tag the JSON-LD already assumes', () => {
    expect(doc.documentElement.getAttribute('lang')).toBe('es-AR')
  })
})

describe('index.html — the og:image asset', () => {
  // og:image is absolute now, so the file is resolved through its pathname and
  // the leading slash is dropped: on Windows path.resolve would otherwise treat
  // it as drive-absolute and look for C:\images\og-image.png.
  const ogImagePath = new URL(required(ogImage, 'meta[property="og:image"] not found')).pathname
  const assetPath = resolve(PROJECT_ROOT, 'public', ogImagePath.replace(/^\//, ''))

  it('exists on disk at the path og:image points to', () => {
    expect(ogImage, 'og:image is required to resolve the asset').toBeTruthy()
    expect(() => readFileSync(assetPath)).not.toThrow()
  })

  it('is a real 1200x630 PNG, because WhatsApp and Facebook do not render SVG', () => {
    expect(ogImage, 'og:image is required to resolve the asset').toBeTruthy()
    const bytes = readFileSync(assetPath)
    expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect(bytes.readUInt32BE(16)).toBe(1200)
    expect(bytes.readUInt32BE(20)).toBe(630)
  })
})

describe('index.html — the favicon assets', () => {
  // Site-relative public path: drop the leading slash before joining, exactly
  // like the og:image block above, or path.resolve is drive-absolute on Windows.
  const publicAsset = (href: string) => resolve(PROJECT_ROOT, 'public', (href ?? '').replace(/^\//, ''))

  it.each([
    ['/favicon-16x16.png', 16],
    ['/favicon-32x32.png', 32],
    ['/android-chrome-192x192.png', 192],
    ['/android-chrome-512x512.png', 512],
    ['/apple-touch-icon.png', 180],
  ])('%s is a real %ix%i PNG on disk', (href, size) => {
    const bytes = readFileSync(publicAsset(href))
    expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect(bytes.readUInt32BE(16)).toBe(size)
    expect(bytes.readUInt32BE(20)).toBe(size)
  })

  it('favicon.ico is a real ICO on disk', () => {
    expect(() => readFileSync(publicAsset('/favicon.ico'))).not.toThrow()
    const bytes = readFileSync(publicAsset('/favicon.ico'))
    expect(bytes.subarray(0, 4).toString('hex')).toBe('00000100')
  })

  it('site.webmanifest is valid JSON declaring the brand and the android icons', () => {
    const manifest = JSON.parse(readFileSync(publicAsset('/site.webmanifest'), 'utf8'))
    expect(manifest.name).toBe('Sanarse')
    expect(manifest.theme_color).toBe('#1f0f14')
    expect(manifest.icons.map((icon: { src: string }) => icon.src)).toEqual([
      '/android-chrome-192x192.png',
      '/android-chrome-512x512.png',
    ])
  })
})

describe('public — the crawl contract', () => {
  const publicFile = (name: string) => resolve(PROJECT_ROOT, 'public', name)
  const robots = readFileSync(publicFile('robots.txt'), 'utf8')
  const sitemap = readFileSync(publicFile('sitemap.xml'), 'utf8')
  const canonical = required(linkHref('canonical'), 'link[rel=canonical] not found in index.html')

  it('lets every crawler in and disallows no path', () => {
    expect(robots).toMatch(/^User-agent: \*$/m)
    expect(robots).toMatch(/^Allow: \/$/m)
    expect(robots).not.toMatch(/^Disallow:/m)
  })

  it('points robots.txt at the sitemap on the canonical origin', () => {
    const declared = robots.match(/^Sitemap:\s*(\S+)$/m)?.[1]
    expect(declared, 'robots.txt must declare a Sitemap line').toBeTruthy()
    expect(declared).toBe(`${new URL(canonical).origin}/sitemap.xml`)
  })

  it('ships a well-formed sitemap that lists the home and every service page', () => {
    const parsed = new DOMParser().parseFromString(sitemap, 'application/xml')
    expect(
      parsed.getElementsByTagName('parsererror').length,
      'sitemap.xml is not well-formed XML',
    ).toBe(0)
    expect(parsed.documentElement.tagName).toBe('urlset')
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    // Derived from the same array the home and the generator read: adding a
    // service without adding its URL here fails the suite instead of shipping
    // a page no crawler is told about.
    expect(locs).toEqual([
      canonical,
      ...services.map((service) => `${SITE_ORIGIN}/servicios/${service.id}/`),
    ])
  })
})

/** The JSON-LD node fields the suite reads inside a callback. */
interface JsonLdNode {
  '@type': string
  sameAs?: string[]
}

describe('index.html — JSON-LD structured data', () => {
  it('is present and parses as valid JSON', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    expect(() => JSON.parse(jsonLdRaw)).not.toThrow()
  })

  it('declares a non-empty @graph', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const data = JSON.parse(jsonLdRaw)
    expect(Array.isArray(data['@graph']), 'JSON-LD is missing an @graph array').toBe(true)
    expect(data['@graph'].length).toBeGreaterThan(0)
  })

  it('describes the organization, the practitioner and the website', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const types = JSON.parse(jsonLdRaw)['@graph'].map((node: JsonLdNode) => node['@type'])
    expect(types).toContain('Organization')
    // HealthAndBeautyBusiness is a schema.org subtype of LocalBusiness, and
    // Google's structured data guidelines ask for the most specific type.
    expect(types).toContain('HealthAndBeautyBusiness')
    expect(types).toContain('Person')
    expect(types).toContain('WebSite')
  })

  it('names the practitioner and the brand', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const person = nodes.find((node: JsonLdNode) => node['@type'] === 'Person')
    const website = nodes.find((node: JsonLdNode) => node['@type'] === 'WebSite')
    expect(person.name, 'Person node needs a name').toBe('Rocío Durazno')
    expect(website.name, 'WebSite node needs a name').toBe('Sanarse')
    expect(website.inLanguage).toBe('es-AR')
  })

  it('points the Organization logo at the brand mark image', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const organization = nodes.find((node: JsonLdNode) => node['@type'] === 'Organization')
    expect(organization.logo, 'Organization node needs a logo').toBe('/images/logo.png')
  })

  it('keeps sameAs in sync with src/data/social.ts, in both directions', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const declared = nodes.flatMap((node: JsonLdNode) => node.sameAs ?? [])
    const published = SOCIAL_LINKS.map((social) => social.url)

    for (const social of SOCIAL_LINKS) {
      expect(declared, `${social.name} profile missing from JSON-LD sameAs`).toContain(social.url)
    }
    for (const url of declared) {
      expect(published, `JSON-LD declares a profile absent from social.js: ${url}`).toContain(url)
    }
  })
})

describe('index.html — no fabricated business data', () => {
  it('never publishes the placeholder WhatsApp number', () => {
    expect(html).not.toContain('521234567890')
  })

  it('publishes the real telephone on the Person node, in international form', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const person = nodes.find((node: JsonLdNode) => node['@type'] === 'Person')
    expect(person.telephone, 'Person node needs a telephone').toBeTruthy()
    expect(person.telephone).toBe('+54 297 421 6017')
    // schema.org wants the full international form here, unlike wa.me hrefs.
    expect(person.telephone.startsWith('+')).toBe(true)
  })

  it('publishes the same telephone on the business node, so its NAP stands alone', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const business = nodes.find(
      (node: JsonLdNode) => node['@type'] === 'HealthAndBeautyBusiness',
    )
    // Local search reads name, address and phone off the business itself. It
    // must not depend on following the @id to the Person node to find it.
    expect(business.telephone, 'the business node needs its own telephone').toBe(
      '+54 297 421 6017',
    )
  })

  it('publishes the confirmed location and service area', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    const business = nodes.find(
      (node: JsonLdNode) => node['@type'] === 'HealthAndBeautyBusiness',
    )
    expect(business.address, 'LocalBusiness needs the confirmed address').toEqual({
      '@type': 'PostalAddress',
      addressLocality: 'San Rafael',
      addressRegion: 'Mendoza',
      addressCountry: 'AR',
    })
    expect(business.areaServed, 'LocalBusiness needs the confirmed service area').toEqual([
      { '@type': 'City', name: 'San Rafael' },
      { '@type': 'AdministrativeArea', name: 'Mendoza' },
      { '@type': 'Country', name: 'Argentina' },
    ])
  })

  it('omits business facts that are still unknown', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    for (const key of ['geo', 'priceCurrency', 'offers', 'openingHours']) {
      expect(jsonLdRaw, `JSON-LD must not declare ${key} until it is known`).not.toContain(
        `"${key}"`,
      )
    }
  })

  it('uses site-relative @id references instead of invented URLs', () => {
    expect(jsonLdRaw, 'script[type="application/ld+json"] not found').toBeTruthy()
    const nodes = JSON.parse(jsonLdRaw)['@graph']
    for (const node of nodes) {
      expect(node['@id'], 'node @id should be a site-relative fragment').not.toMatch(ABSOLUTE_URL)
    }
  })
})
