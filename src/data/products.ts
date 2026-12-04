/**
 * Products and promo combos shown in the #productos section.
 *
 * Single source of truth: adding, removing or renaming an item is an edit to
 * this file only. The grid, the cards and the tests read from here, and each
 * `id` is also the name of the WebP in `public/images/productos/` (built by
 * `bun run convert:products`).
 *
 * Two rules this file keeps on purpose:
 *
 *   1. No prices, no stock, no variants. A price that goes stale on a product
 *      card is worse than no price at all; the WhatsApp message quotes instead.
 *      The same reason keeps `offers` out of the JSON-LD in index.html.
 *   2. No invented facts. Ingredients, scents and sizes are only written here
 *      once Rocío confirms them — the seed copy says what is true of every
 *      handmade bar, candle and incense stick and nothing more.
 *
 * Copy rules: no emojis, and never the word "trabajo" or its derivatives.
 * `src/tests/copy.test.tsx` guards both.
 */

export type ProductCategory = 'jabones' | 'velas' | 'sahumerios'

export interface ProductImage {
  /** Path served from /public, as written in the DOM. */
  src: string
  /** Intrinsic size of the generated WebP, required by the <img> to avoid layout shift. */
  width: number
  height: number
  alt: string
}

export interface Product {
  /** Stable key for React and the image file name. Kebab-case, no spaces. */
  id: string
  title: string
  category: ProductCategory
  /** One or two lines on the card. The only description there is: no modal. */
  description: string
  image: ProductImage
}

export interface Combo {
  id: string
  title: string
  /** What the combo is for. The "envío a todo el país" line lives in the section. */
  description: string
  /**
   * One photo per view, shown as a small carousel inside the card. A combo is
   * three objects in one box, and a single frame never shows all of them well:
   * the set, the detail and the moment each carry part of the offer.
   */
  images: readonly ProductImage[]
}

/** Visible label per category, in the reader's words. */
export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  jabones: 'Jabones',
  velas: 'Velas',
  sahumerios: 'Sahumerios',
}

/** Every generated WebP is 1200×1500 (4:5); the card frame reserves that shape. */
const PHOTO = { width: 1200, height: 1500 } as const

/**
 * One card per category to start with. When the real catalogue arrives, replace
 * these entries: the section has no limit on how many products it shows.
 */
export const PRODUCTS: readonly Product[] = [
  {
    id: 'jabon-artesanal',
    title: 'Jabón artesanal',
    category: 'jabones',
    description: 'Natural y hecho a mano, para el baño de todos los días.',
    image: {
      src: '/images/productos/jabon-artesanal.webp',
      ...PHOTO,
      alt: 'Jabón artesanal de Sanarse',
    },
  },
  {
    id: 'vela-artesanal',
    title: 'Vela artesanal',
    category: 'velas',
    description: 'Encendida para acompañar un pedido o una intención, y para dejar la casa en calma.',
    image: {
      src: '/images/productos/vela-artesanal.webp',
      ...PHOTO,
      alt: 'Vela artesanal de Sanarse',
    },
  },
  {
    id: 'sahumerio-artesanal',
    title: 'Sahumerio artesanal',
    category: 'sahumerios',
    description: 'Para limpiar el aire de un espacio y dejarlo liviano.',
    image: {
      src: '/images/productos/sahumerio-artesanal.webp',
      ...PHOTO,
      alt: 'Sahumerio artesanal de Sanarse',
    },
  },
]

/**
 * Promos. An empty array hides the whole block, so a month without combos needs
 * no layout change: delete the entry and the section closes up.
 */
export const COMBOS: readonly Combo[] = [
  {
    id: 'combo-limpieza',
    title: 'Combo Limpieza',
    description: 'Un jabón, una vela y un sahumerio: el ritual completo para empezar en casa.',
    images: [
      {
        src: '/images/productos/combo-limpieza-1.webp',
        ...PHOTO,
        alt: 'Un jabón con el loto grabado, una vela con pétalos y un atado de hierbas en la mano, al atardecer',
      },
      {
        src: '/images/productos/combo-limpieza-2.webp',
        ...PHOTO,
        alt: 'Dos velas encendidas con pétalos, el jabón con el loto grabado y un atado de hierbas en la mano, de noche',
      },
      {
        src: '/images/productos/combo-limpieza-3.webp',
        ...PHOTO,
        alt: 'Dos velas encendidas en las manos, con el jabón y el atado de hierbas, sobre un camino al atardecer',
      },
    ],
  },
]
