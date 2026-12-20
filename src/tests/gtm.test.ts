/**
 * Google Tag Manager contract.
 *
 * GA4 is served through a GTM container, not through a hand-written gtag
 * snippet: the container holds the Google tag for destination G-CS1CSY0TRQ and
 * fires it on gtm.init. That makes this snippet the only thing standing between
 * the property and total silence — exactly what the data stream showed before
 * it shipped ("no data in the last 48 hours").
 *
 * Like seo.test.tsx and fonts.test.tsx, it reads the real index.html from disk:
 * the tag lives in the static shell that React never renders.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Vitest runs with the project root as cwd (see vitest.config.ts).
const PROJECT_ROOT = process.cwd()
const html = readFileSync(resolve(PROJECT_ROOT, 'index.html'), 'utf8')
const doc = new DOMParser().parseFromString(html, 'text/html')

/**
 * The container the GA4 data stream "sanarseconro" is wired to. Changing it
 * means changing the container that carries the destination tag, so this
 * constant is the contract, not a detail.
 */
const CONTAINER_ID = 'GTM-K4GX5NLJ'

const headScripts = [...doc.querySelectorAll('head script')].map((script) => script.textContent ?? '')
const loader = headScripts.find((text) => text.includes('googletagmanager.com/gtm.js')) ?? ''

describe('index.html — Google Tag Manager install', () => {
  it('loads the container from the document head', () => {
    expect(headScripts.length, 'no inline script found in <head>').toBeGreaterThan(0)
    expect(loader, 'the gtm.js loader is missing from <head>').not.toBe('')
  })

  it('names the container that carries the GA4 destination tag', () => {
    expect(html, `the container id ${CONTAINER_ID} is not in index.html`).toContain(CONTAINER_ID)
    // Script bodies only: the explanatory comment names the container too, and
    // it is documentation, not a second install.
    const declared = headScripts.join('\n').match(/\bGTM-[A-Z0-9]+\b/g) ?? []
    expect(declared, 'exactly one container may be declared').toEqual([CONTAINER_ID])
  })

  it('keeps the loader async, so it never enters the render path', () => {
    expect(loader, 'the loader must set async = true').toMatch(/async\s*[=:]\s*true/)
  })

  it('queues the gtm.js event before the loader reads the dataLayer', () => {
    expect(loader, 'the dataLayer must be initialized').toMatch(/dataLayer\s*=/)
    expect(loader, "the gtm.js event must be pushed for the container's page_view to fire").toMatch(
      /['"]?event['"]?\s*:\s*['"]gtm\.js['"]/,
    )
    expect(
      loader.indexOf('gtm.js'),
      'the event has to be pushed before the loader is created',
    ).toBeLessThan(loader.indexOf('createElement'))
  })
})

describe('index.html — no second Google tag', () => {
  it('never loads gtag.js directly, which would count every pageview twice', () => {
    expect(html).not.toMatch(/googletagmanager\.com\/gtag\/js/)
    expect(html).not.toMatch(/gtag\(\s*['"]config['"]/)
    expect(html.match(/googletagmanager\.com/g) ?? [], 'one Google request, not two').toHaveLength(1)
  })

  it('ships no noscript iframe: GTM only counts visitors who run JavaScript', () => {
    expect(
      doc.querySelector('noscript'),
      'an iframe hit would be a visit the container event and custom events never see',
    ).toBeNull()
  })
})
