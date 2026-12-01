/**
 * Hydration guard.
 *
 * The prerender is only worth anything if the client adopts the markup it finds
 * instead of throwing it away. A mismatch makes React discard the served tree and
 * re-render from scratch, which silently undoes the whole change while every
 * other test stays green — so this renders the app the way the build does, then
 * hydrates it the way the browser does, and fails if React had to recover.
 */
import { StrictMode } from 'react'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import App from '../App'

const tree = (
  <StrictMode>
    <App />
  </StrictMode>
)

describe('hidratación del markup prerenderizado', () => {
  it('adopta el HTML del servidor sin errores recuperables ni avisos de hidratación', async () => {
    const markup = renderToString(tree)
    expect(markup.length, 'el servidor no renderizó nada').toBeGreaterThan(1000)

    const container = document.createElement('div')
    container.innerHTML = markup
    document.body.appendChild(container)

    const recoverable: unknown[] = []
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    const root = await act(async () => {
      return hydrateRoot(container, tree, {
        onRecoverableError: (error: unknown) => recoverable.push(error),
      })
    })

    const hydrationWarnings = consoleError.mock.calls
      .map((call) => String(call[0]))
      .filter((message) => /hydrat|did not match/i.test(message))

    // The served text is still there: React adopted it, it did not re-render.
    expect(container.querySelector('h1')?.textContent).toContain('Sanarse')
    expect(container.querySelectorAll('h2')).toHaveLength(5)

    expect(recoverable, 'React tuvo que recuperarse de una diferencia').toEqual([])
    expect(hydrationWarnings, 'la hidratación avisó de una diferencia').toEqual([])

    await act(async () => {
      root.unmount()
    })
    container.remove()
    consoleError.mockRestore()
  })
})
