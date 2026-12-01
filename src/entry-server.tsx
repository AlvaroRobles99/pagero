import { renderToString } from 'react-dom/server'
import App from './App'

/**
 * Server entry, used only by the build.
 *
 * The page is a single client-rendered route, so the whole point is to hand the
 * build the same tree the browser will mount and let it write the markup into
 * the served HTML. `scripts/prerender.ts` calls this after the client build.
 */
export function render(): string {
  return renderToString(<App />)
}
