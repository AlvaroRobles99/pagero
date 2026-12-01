# Prerender del shell (SEO)

Rama: `feat/prerender-shell` · Estado: en curso · Runner: `bun run test` (Vitest)

## Specs

**S1.** El HTML servido contiene el markup real dentro de `#root`, no un `<div id="root"></div>` vacío. Un crawler que no ejecuta JavaScript ve el `h1`, las secciones y el nav del footer.

**S2.** El documento servido sigue teniendo **exactamente un** `link[rel=preload][as=image]`, y nombra la foto marcada `priority: true`. React 19 emite ese mismo preload por su cuenta al renderizar en el servidor; hay que reconciliarlo, no sumarlo.

**S3.** El cliente **hidrata** el markup prerenderizado en vez de descartarlo, y sigue creando el root desde cero cuando el contenedor está vacío (lo que pasa en `bun run dev`).

**S4.** Cero dependencias nuevas de runtime. El prerender usa el build SSR de Vite y `react-dom/server`, que ya están instalados.

**S5.** Si el prerender falla —no encuentra el placeholder, el render sale vacío, o el HTML no se puede escribir— **el build falla ruidosamente**. Nunca se publica el shell vacío como si hubiera funcionado.

**S6.** El artefacto intermedio del paso SSR no se versiona y no queda en el árbol de trabajo al terminar.

## Tasks

- [x] **T1** · S1, S5, S6 — `src/entry-server.tsx`, `vite.ssr.config.ts`, `scripts/prerender.ts`, `package.json`, `.gitignore`, `tsconfig.node.json` · inline · rama `feat/prerender-shell`
- [x] **T2** · S3 — hidratación en `src/main.tsx` · inline · rama `feat/prerender-shell`
- [x] **T3** · S2, S5 — `src/tests/prerender.test.ts` + `src/tests/hydration.test.tsx` + docs (`docs/project.md`, `AGENTS.md`) · inline · rama `feat/prerender-shell`

## Log

**L1** — Pedido del usuario, textual: «vamos com el pre». Se refiere al prerender, que había quedado postergado en la sesión anterior con «mejor dejamos el prerender para despues haz el resto».

**L2** — Decisión de diseño: **no** se usa un plugin de prerender de terceros (`vite-prerender-plugin`, `react-snap`). `react-snap` arrastra Puppeteer; los plugins de terceros no garantizan soporte de Vite 8, que es muy reciente. La ruta propia usa solo lo que ya está instalado y deja el comportamiento auditable, igual que `scripts/inline-css.ts`.

**L3** — Evidencia del spike previo al diseño:

- `bunx vite build --ssr src/entry-server.tsx` compila en 903 ms y produce un `.mjs` de 39,66 kB.
- El render directo devuelve 22.828 bytes de HTML real con el `h1` y las secciones.
- Los nombres de clase de CSS Modules **coinciden** entre el build cliente y el SSR: `_hero_196hk_1`, `_backdrop_196hk_33`. El hash sale de la ruta del archivo (`196hk`), no del modo de build, así que `hydrateRoot` es seguro.
- React 19 emite un `link[rel=preload][as=image]` automático por cada `<img>` **no** lazy. Verificado: las `loading="lazy"` no lo emiten. En esta página solo la foto central es eager, así que la salida trae exactamente un link hoisteado.
- React 19 no emite ningún `<script>` en la salida, y los dos paquetes de Vercel se guardan con `typeof window !== "undefined"`, así que son SSR-safe.

**L4** — Riesgo de hidratación conocido y aceptado: `ageOn()` y `yearsOfPracticeOn()` se calculan en build. Si el sitio no se redespliega el día del cumpleaños, el markup del servidor queda un año atrás y React re-renderiza esa rama con un warning. Como `main` despliega en cada merge, es un caso teórico; se documenta en vez de congelar el cálculo en el cliente.

**L5** — `InlineCss` no interfiere: su `generateBundle` solo itera assets `.html`, y un build SSR no produce ninguno.

**L6** — Implementación completada. Evidencia observada:

- `bun run build`: cliente `dist/index.html` 29,65 kB → SSR `.prerender/entry-server.mjs` 39,66 kB → `prerender: dist/index.html 29654 -> 52394 bytes (+22740 of markup)`.
- En el documento servido: **1** `preload as="image"` (el del LCP, sin duplicar), **2** `preload as="font"`, **0** `<link>` dentro de `#root`, `h1` «Sanarse Terapeuta holística», los 5 `h2` (About, Testimonios, Servicios, Mi historia, Agenda tu turno) y las 5 anclas del footer.
- `bun run test`: **183/183** en 20 archivos. `bun run typecheck`: 19 + 6 + 40 archivos, sin errores.
- `git status` no lista `dist/` ni `.prerender/`: el aislamiento del artefacto intermedio funciona.

**L7** — El guard de hidratación se verificó con un mismatch deliberado: `hydrateRoot` recibiendo «cliente» sobre markup que decía «servidor» produce exactamente **1** error recuperable, y el test real exige **0**. Sin esa prueba, un `toHaveLength(0)` podría estar pasando por no medir nada.

**L8** — Corrección propia: el primer test de cableado afirmaba `not.toContain('inlineCss')` sobre `vite.ssr.config.ts` y fallaba contra la palabra en un comentario. Se afinó a `not.toContain('inlineCss()')`, que es lo que de verdad importa: que el plugin no esté enchufado. La aserción anterior habría impedido documentar por qué no está.
