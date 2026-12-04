/**
 * Product image contract.
 *
 * `src/data/products.ts` names a file per card (three for the combo carousel),
 * and nothing at runtime fails if one is missing: the browser just paints an
 * empty frame. This suite reads the real files from disk, like fonts.test.tsx
 * and seo.test.tsx do for their static contracts, so a renamed or forgotten
 * WebP fails the build instead of shipping a broken card.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { COMBOS, PRODUCTS } from '../data/products'

// Vitest runs with the project root as cwd (see vitest.config.ts).
const PROJECT_ROOT = process.cwd()

/** Every lazy photograph still has to stay cheap on a phone. */
const MAX_BYTES = 120 * 1024

/**
 * A combo names one photo per carousel view, so the list is flattened here:
 * a product reads its single `image`, a combo reads each item of `images`.
 */
const IMAGES = [
  ...PRODUCTS.map((product) => ({ id: product.id, image: product.image })),
  ...COMBOS.flatMap((combo) =>
    combo.images.map((image, index) => ({ id: `${combo.id}-${index + 1}`, image })),
  ),
]

describe('fotos de productos', () => {
  for (const item of IMAGES) {
    it(`${item.id}: el archivo declarado existe y es un WebP`, () => {
      const path = resolve(PROJECT_ROOT, 'public', item.image.src.replace(/^\//, ''))
      const bytes = readFileSync(path)

      // RIFF....WEBP — the container every browser that reads this site supports.
      expect(bytes.subarray(0, 4).toString('ascii')).toBe('RIFF')
      expect(bytes.subarray(8, 12).toString('ascii')).toBe('WEBP')
    })

    it(`${item.id}: pesa 120 KB o menos`, () => {
      const path = resolve(PROJECT_ROOT, 'public', item.image.src.replace(/^\//, ''))
      const { length } = readFileSync(path)

      expect(length).toBeLessThanOrEqual(MAX_BYTES)
    })

    it(`${item.id}: declara la proporción 4:5 del recorte`, () => {
      // The card reserves `aspect-ratio: 4 / 5`; a different intrinsic size
      // would still render, but the declared height would be a lie.
      expect(item.image.width / item.image.height).toBeCloseTo(4 / 5)
    })
  }

  it('no hay dos vistas apuntando a la misma foto', () => {
    const sources = IMAGES.map((item) => item.image.src)
    expect(new Set(sources).size).toBe(sources.length)
  })
})
