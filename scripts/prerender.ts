import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { prerenderHtml } from './prerender-html'

/**
 * Runs once after `vite build`: it renders the app to a string and writes that
 * markup into the empty `#root` of `dist/index.html`, so the document arrives
 * with its content already written for a crawler that does not run JavaScript.
 *
 * The module it imports is the SSR build of `src/entry-server.tsx`
 * (`vite build --config vite.ssr.config.ts`), which has to exist first.
 */
const root = process.cwd()
const indexFile = resolve(root, 'dist/index.html')
const entryFile = resolve(root, '.prerender/entry-server.mjs')

const documentHtml = await readFile(indexFile, 'utf8')
const { render } = (await import(pathToFileURL(entryFile).href)) as { render: () => string }

const html = prerenderHtml(documentHtml, render())

await writeFile(indexFile, html, 'utf8')

console.log(`prerender: dist/index.html is ${html.length} bytes`)
