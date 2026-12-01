/**
 * Guards the prerender step.
 *
 * Two halves: the transform that decides the shape of the served document, and
 * the wiring that makes the build run it at all. Without the second half the
 * first one is dead code that keeps passing while production ships an empty
 * shell, so both are asserted here.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { prerender, splitHoistedResources } from '../../scripts/prerender'

const PROJECT_ROOT = process.cwd()

function read(relativePath: string): string {
  return readFileSync(resolve(PROJECT_ROOT, relativePath), 'utf8')
}

const SHELL = '<head></head><body><div id="root"></div></body>'

const LCP_PRELOAD =
  '<link rel="preload" as="image" href="/images/rocio-oraculos.webp" fetchpriority="high" />'

describe('prerender - forma del documento', () => {
  it('mete el markup renderizado dentro de #root', () => {
    const html = prerender(SHELL, '<header class="hero"><h1>Sanarse</h1></header>')
    expect(html).toContain('<div id="root"><header class="hero"><h1>Sanarse</h1></header></div>')
    expect(html).not.toContain('<div id="root"></div>')
  })

  it('descarta el preload que React hoistea cuando el documento ya lo declara', () => {
    const document = `<head>${LCP_PRELOAD}</head><body><div id="root"></div></body>`
    const rendered = `${LCP_PRELOAD}<header>contenido</header>`

    const html = prerender(document, rendered)

    // One image, preloaded once: a second tag would compete with itself.
    expect(html.match(/as="image"/g)).toHaveLength(1)
    expect(html).toContain('<div id="root"><header>contenido</header></div>')
  })

  it('no deja ningún <link> dentro de #root, porque el cliente los pondría en el head', () => {
    const document = `<head>${LCP_PRELOAD}</head><body><div id="root"></div></body>`
    const rendered = `${LCP_PRELOAD}<header>contenido</header>`

    const html = prerender(document, rendered)
    const rootInner = html.slice(html.indexOf('<div id="root">'))

    expect(rootInner).not.toContain('<link')
  })

  it('agrega al head el recurso hoisteado que el documento no declara', () => {
    const font = '<link rel="preload" as="font" href="/fonts/x.woff2" crossorigin/>'
    const html = prerender(SHELL, `${font}<p>texto</p>`)

    expect(html).toContain(`${font}</head>`)
    expect(html).toContain('<div id="root"><p>texto</p></div>')
  })

  it('separa los recursos hoisteados del markup', () => {
    const { resources, markup } = splitHoistedResources(`${LCP_PRELOAD}<p>x</p>`)
    expect(resources).toEqual([LCP_PRELOAD])
    expect(markup).toBe('<p>x</p>')
  })
})

describe('prerender - falla ruidosa', () => {
  it('explota si el render viene vacío, en vez de publicar el shell vacío', () => {
    expect(() => prerender(SHELL, '')).toThrow(/rendered nothing/)
    expect(() => prerender(SHELL, '   ')).toThrow(/rendered nothing/)
  })

  it('explota si el documento no tiene el placeholder de #root', () => {
    expect(() => prerender('<body></body>', '<p>x</p>')).toThrow(/exactly one/)
  })

  it('explota si el placeholder aparece dos veces', () => {
    const duplicated = '<body><div id="root"></div><div id="root"></div></body>'
    expect(() => prerender(duplicated, '<p>x</p>')).toThrow(/exactly one/)
  })

  it('explota si un <link> mal formado quedaría al principio del markup', () => {
    expect(() => prerender(SHELL, '<link rel="preload" as="image" href="/x.webp"')).toThrow(
      /hoisted <link>/,
    )
  })
})

describe('prerender - cableado del build', () => {
  it('el build corre cliente, servidor y prerender, en ese orden', () => {
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string> }
    const build = pkg.scripts.build ?? ''

    const client = build.indexOf('vite build')
    const server = build.indexOf('--config vite.ssr.config.ts')
    const inject = build.indexOf('scripts/prerender.ts')

    expect(client, 'el build tiene que compilar el cliente').toBeGreaterThanOrEqual(0)
    expect(server, 'el build tiene que compilar el entry de servidor').toBeGreaterThan(client)
    expect(inject, 'el build tiene que inyectar el markup al final').toBeGreaterThan(server)
  })

  it('el build de servidor no copia public/ ni recalcula los hashes del cliente', () => {
    const config = read('vite.ssr.config.ts')
    expect(config).toContain('publicDir: false')
    expect(config).toContain("ssr: 'src/entry-server.tsx'")
    expect(config).toContain("outDir: '.prerender'")
    // The client's stylesheet inliner only rewrites .html assets; a server build
    // produces none, so using it here would be a no-op that hides intent.
    expect(config).not.toContain('inlineCss()')
  })

  it('el entry de servidor exporta render() y usa react-dom/server', () => {
    const entry = read('src/entry-server.tsx')
    expect(entry).toContain('export function render')
    expect(entry).toContain('react-dom/server')
    expect(entry).toContain('renderToString')
  })

  it('el cliente hidrata el markup prerenderizado y solo monta si está vacío', () => {
    const main = read('src/main.tsx')
    expect(main).toContain('hydrateRoot')
    expect(main).toContain('hasChildNodes')
    expect(main).toContain('createRoot')
  })

  it('el artefacto intermedio del paso servidor no se versiona', () => {
    expect(read('.gitignore')).toMatch(/^\.prerender$/m)
  })

  it('el typecheck del tooling incluye la config de servidor', () => {
    expect(read('tsconfig.node.json')).toContain('vite.ssr.config.ts')
  })
})
