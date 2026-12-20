import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { prerenderHtml } from '../../scripts/prerender-html'

/** Shaped like the document Vite emits: CSS already inlined, `#root` empty. */
const BUILT_HTML = `<!doctype html>
<html lang="es-AR">
  <head>
    <meta charset="UTF-8" />
    <link rel="preload" as="image" href="/images/rocio-oraculos.webp" fetchpriority="high" />
    <style>:root{--color-deep:#1f0f14}</style>
    <script type="module" crossorigin src="/assets/index-C0SafuSB.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`

const RENDERED = '<main><h1>Limpiezas energéticas, tarot y abrecaminos</h1></main>'

describe('prerenderHtml', () => {
  it('writes the rendered markup inside the empty root element', () => {
    const html = prerenderHtml(BUILT_HTML, RENDERED)

    expect(html).toContain(`<div id="root">${RENDERED}</div>`)
    expect(html).not.toContain('<div id="root"></div>')
  })

  it('leaves the rest of the document untouched', () => {
    const html = prerenderHtml(BUILT_HTML, RENDERED)

    expect(html).toContain('<link rel="preload" as="image" href="/images/rocio-oraculos.webp"')
    expect(html).toContain('<style>:root{--color-deep:#1f0f14}</style>')
    expect(html).toContain('<script type="module" crossorigin src="/assets/index-C0SafuSB.js">')
  })

  it('moves a resource tag React hoisted to the top into the head', () => {
    const rendered = '<link rel="preload" as="image" href="/images/meditacion-playa.webp"/>' + RENDERED
    const html = prerenderHtml(BUILT_HTML, rendered)

    expect(html).toContain('<link rel="preload" as="image" href="/images/meditacion-playa.webp"/>')
    expect(html.indexOf('meditacion-playa.webp')).toBeLessThan(html.indexOf('</head>'))
    expect(html).toContain(`<div id="root">${RENDERED}</div>`)
  })

  it('drops a hoisted resource the document already declares', () => {
    const rendered = '<link rel="preload" as="image" href="/images/rocio-oraculos.webp"/>' + RENDERED
    const html = prerenderHtml(BUILT_HTML, rendered)

    expect(html.match(/rocio-oraculos\.webp/g)).toHaveLength(1)
  })

  it('does not treat a tag inside the markup as hoisted', () => {
    const rendered = `<main><link rel="canonical" href="https://www.sanarseconro.com/" /></main>`
    const html = prerenderHtml(BUILT_HTML, rendered)

    expect(html).toContain(`<div id="root">${rendered}</div>`)
    expect(html.indexOf('rel="canonical"')).toBeGreaterThan(html.indexOf('</head>'))
  })

  it('does not interpret $ sequences in the markup as replacement tokens', () => {
    const html = prerenderHtml(BUILT_HTML, '<p>precio $& y $1</p>')

    expect(html).toContain('<div id="root"><p>precio $& y $1</p></div>')
  })

  it('fails loudly when the root element is not empty', () => {
    expect(() => prerenderHtml('<div id="root">ya hay algo</div>', RENDERED)).toThrow(
      /no empty <div id="root">/i,
    )
  })

  it('refuses a second run instead of double-injecting', () => {
    const once = prerenderHtml(BUILT_HTML, RENDERED)

    expect(() => prerenderHtml(once, RENDERED)).toThrow(/no empty <div id="root">/i)
  })

  it('fails loudly when a hoisted tag has no head to go to', () => {
    const headless = BUILT_HTML.replace(/<\/head>/, '')
    const rendered = '<link rel="preload" as="image" href="/images/meditacion-playa.webp"/>' + RENDERED

    expect(() => prerenderHtml(headless, rendered)).toThrow(/no <\/head>/i)
  })
})

describe('the view without JavaScript', () => {
  it('shows the service cards, which only the observer would reveal', () => {
    const css = readFileSync(
      join(process.cwd(), 'src/components/Services/Services.module.css'),
      'utf8',
    )

    expect(css).toMatch(/@media\s*\(scripting:\s*none\)/)
    expect(css.slice(css.indexOf('(scripting: none)'))).toMatch(/opacity:\s*1/)
  })
})

describe('build wiring', () => {
  it('chains the SSR build and the prerender step into the build script', () => {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
      scripts: Record<string, string>
    }
    const build = pkg.scripts.build ?? ''

    expect(build).toContain('vite build --config vite.ssr.config.ts')
    expect(build).toContain('scripts/prerender.ts')
    expect(build.indexOf('vite build &&')).toBeLessThan(build.indexOf('scripts/prerender.ts'))
  })

  it('hydrates the prerendered root instead of mounting over it', () => {
    const main = readFileSync(join(process.cwd(), 'src/main.tsx'), 'utf8')

    expect(main).toContain('hydrateRoot(container, app)')
    expect(main).toContain('container.hasChildNodes()')
  })
})
