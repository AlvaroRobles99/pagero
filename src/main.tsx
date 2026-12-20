import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App'

const container = document.getElementById('root')

if (!container) {
  throw new Error('Root element #root not found in index.html')
}

const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

/**
 * The build prerenders the home into `#root` (`scripts/prerender.ts`), so the
 * document arrives with its markup already written for crawlers that do not run
 * JavaScript. When that markup is there, hydration adopts it and only attaches
 * the handlers; re-rendering from scratch would throw it away and flash the
 * page. `vite dev` serves the empty `#root`, so development still mounts.
 */
if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
