import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

/**
 * Entry point of the SSR build (`vite.ssr.config.ts`).
 *
 * The only consumer is `scripts/prerender.ts`, which writes this output into
 * the empty `#root` of the built `dist/index.html`. The browser keeps entering
 * through `src/main.tsx`, which hydrates that markup.
 */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
