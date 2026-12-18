/**
 * Build step: writes the static service pages into public/servicios/.
 *
 * Run before `vite build` (the build script chains it) and before `vite dev`:
 * Vite copies public/ verbatim into dist/ and serves it in development, so the
 * pages are reachable at /servicios/<id>/ in both.
 *
 * public/servicios/ is generated and git-ignored: src/data/services.ts is the
 * only source, and the pages are rebuilt from it on every dev start and build.
 */
import { join } from 'node:path'
import { buildServicePages } from './service-pages'

const rootDir = join(import.meta.dir, '..')
const pages = buildServicePages({ outDir: join(rootDir, 'public'), rootDir })

console.log(`generate:pages — ${pages.length} páginas en public/servicios/`)
