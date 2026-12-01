import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

/**
 * Writes the rendered app into the built document.
 *
 * The site is a single client-rendered route, so the build used to ship a bare
 * `<div id="root"></div>`: a crawler that does not run JavaScript saw nothing,
 * and every first paint waited for the bundle. This closes that gap with markup
 * produced by the same component tree the browser mounts.
 *
 * The transform is separated from the file I/O so the behaviour that decides the
 * shape of the served document can be tested without running a build.
 */

const ROOT_PLACEHOLDER = '<div id="root"></div>'

/** A `<link>` tag at the very start of the string. */
const LEADING_LINK = /^<link\b[^>]*>/i

/** Reads an attribute from a single tag, whatever its quote or case. */
function attribute(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i'))
  return match?.[1] ?? null
}

/**
 * Splits off the resources React hoists to the top of a server render.
 *
 * React 19 emits a `link[rel=preload][as=image]` for every image that is not
 * `loading="lazy"`, and puts it ahead of the markup. Left in place it would land
 * inside `#root`, where React cannot adopt it: on the client those resources go
 * to `<head>`, so hydration would see an unexpected node and re-render the tree.
 */
export function splitHoistedResources(html: string): { resources: string[]; markup: string } {
  const resources: string[] = []
  let markup = html

  for (;;) {
    const link = markup.match(LEADING_LINK)
    if (!link) break
    resources.push(link[0])
    markup = markup.slice(link[0].length)
  }

  return { resources, markup }
}

/** Identity of a preload, so a duplicate is recognised as the same resource. */
function resourceKey(tag: string): string | null {
  const as = attribute(tag, 'as')
  const href = attribute(tag, 'href')
  return as === null || href === null ? null : `${as}\u0000${href}`
}

/**
 * Puts the app markup inside `#root` and reconciles the hoisted resources with
 * the ones the document already declares.
 *
 * The hero's LCP preload is written by hand in `index.html` on purpose: it has
 * to exist before the parser reaches the module script. React emits the same one
 * on the server, so it is dropped here rather than appended — one image must be
 * preloaded once.
 *
 * Every failure throws. A prerender that silently produced an empty shell would
 * be worse than no prerender at all, because the build would look green while
 * shipping exactly what this change exists to remove.
 */
export function prerender(documentHtml: string, rendered: string): string {
  const { resources, markup } = splitHoistedResources(rendered)

  if (markup.trim().length === 0) {
    throw new Error('prerender: the server rendered nothing')
  }

  if (markup.startsWith('<link')) {
    throw new Error('prerender: a hoisted <link> was left at the start of the markup')
  }

  const placeholders = documentHtml.split(ROOT_PLACEHOLDER).length - 1
  if (placeholders !== 1) {
    throw new Error(
      `prerender: expected exactly one ${ROOT_PLACEHOLDER}, found ${placeholders}`,
    )
  }

  const declared = new Set<string>()
  for (const tag of documentHtml.match(/<link\b[^>]*>/gi) ?? []) {
    const key = resourceKey(tag)
    if (key !== null) declared.add(key)
  }

  const extra: string[] = []
  for (const tag of resources) {
    const key = resourceKey(tag)
    if (key !== null) {
      if (declared.has(key)) continue
      declared.add(key)
    }
    extra.push(tag)
  }

  let html = documentHtml
  if (extra.length > 0) {
    if (!html.includes('</head>')) {
      throw new Error('prerender: no </head> to place the hoisted resources in')
    }
    // A function replacement keeps `$&` and friends inside the tag literal.
    html = html.replace('</head>', () => `${extra.join('')}</head>`)
  }

  return html.replace(ROOT_PLACEHOLDER, () => `<div id="root">${markup}</div>`)
}

/* -------------------------------------------------------------------------- */
/* CLI                                                                        */
/* -------------------------------------------------------------------------- */

async function main(): Promise<void> {
  const root = process.cwd()
  const documentPath = resolve(root, 'dist/index.html')
  const bundlePath = resolve(root, '.prerender/entry-server.mjs')

  const documentHtml = readFileSync(documentPath, 'utf8')

  let server: { render?: unknown }
  try {
    server = (await import(pathToFileURL(bundlePath).href)) as { render?: unknown }
  } catch (error) {
    throw new Error(
      'prerender: could not load the SSR bundle. Run the server build first ' +
        '(vite build --config vite.ssr.config.ts).',
      { cause: error },
    )
  }

  if (typeof server.render !== 'function') {
    throw new Error('prerender: the SSR bundle does not export render()')
  }

  const html = prerender(documentHtml, (server.render as () => string)())

  writeFileSync(documentPath, html, 'utf8')

  const before = Buffer.byteLength(documentHtml)
  const after = Buffer.byteLength(html)
  console.log(
    `prerender: dist/index.html ${before} -> ${after} bytes (+${after - before} of markup)`,
  )
}

/**
 * Only runs when this file is the program, not when a test imports it.
 *
 * `import.meta.main` would be shorter, but it is a Bun global and the test
 * project checks this file without Bun's types.
 */
const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
