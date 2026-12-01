import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Build of the server entry, used only by `scripts/prerender.ts`.
 *
 * It is separate from `vite.config.ts` because the two builds want opposite
 * things. The client build copies `public/` and inlines the stylesheet into the
 * document; this one must do neither, or the intermediate directory would carry
 * a second copy of every image and font for no reason.
 *
 * `inlineCss` is deliberately absent: it only rewrites `.html` assets, and a
 * server build produces none.
 */
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: '.prerender',
    emptyOutDir: true,
  },
})
