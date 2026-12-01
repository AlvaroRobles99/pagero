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

/*
 * The production build prerenders the page into #root, so the container already
 * holds real markup when this runs. Adopting it is the point: `createRoot` would
 * throw that markup away and re-render from scratch, which costs the first paint
 * and hands the crawler an empty shell again.
 *
 * `bun run dev` serves an empty container, and there is nothing to adopt, so it
 * still mounts fresh.
 */
if (container.hasChildNodes()) {
  hydrateRoot(container, app)
} else {
  createRoot(container).render(app)
}
