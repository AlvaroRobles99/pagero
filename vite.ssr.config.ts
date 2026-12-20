import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * SSR build, used only by the prerender step.
 *
 * It compiles `src/entry-server.tsx` to a Node module in `.prerender/`, which
 * `scripts/prerender.ts` imports once to render the home into the built
 * `dist/index.html`. The browser build stays in `vite.config.ts`: this config
 * does not inline CSS, does not touch `index.html` and does not copy `public/`.
 *
 * The `.mjs` extension is deliberate: the package is CommonJS by default, so a
 * plain `.js` file would not be read as ESM.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: '.prerender',
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: {
      output: { entryFileNames: 'entry-server.mjs' },
    },
  },
})
