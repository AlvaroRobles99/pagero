import { track } from '@vercel/analytics'

/**
 * Conversion events for the funnel's only goal: starting a WhatsApp conversation.
 *
 * `@vercel/analytics` already reports pageviews. These custom events answer what
 * a pageview cannot: which call to action actually converts, and from which
 * section. They carry no personal data, only where the click happened.
 *
 * Each event also lands in the GTM dataLayer, so the container can forward it to
 * GA4. The page loads GTM and not a second gtag.js snippet (see index.html), so
 * the container is the single channel to GA4.
 */
export type WhatsAppSource =
  | 'about'
  | 'contact'
  | 'fab'
  | 'service-modal'
  | 'products'
  | 'faq'

/**
 * Pushes a conversion event to the GTM dataLayer. A no-op outside the browser or
 * when the dataLayer has not been initialized, so importing this module never
 * throws in tests or a server render.
 */
function pushToDataLayer(event: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  const layer = (window as Window & { dataLayer?: unknown[] }).dataLayer
  if (!Array.isArray(layer)) return
  layer.push({ event, ...params })
}

/** Records a click on any call to action that opens WhatsApp. */
export function trackWhatsAppClick(source: WhatsAppSource): void {
  track('whatsapp_click', { source })
  pushToDataLayer('whatsapp_click', { source })
}

/** Records the hero CTA, which scrolls to About instead of opening WhatsApp. */
export function trackHeroCtaClick(): void {
  track('hero_cta_click', { target: 'about' })
  pushToDataLayer('hero_cta_click', { target: 'about' })
}

/**
 * Records a click on a service's external video, so the answer to "does anyone
 * actually open it" comes from data instead of a guess. The service `id` is the
 * label, not a URL or anything personal.
 */
export function trackVideoClick(service: string): void {
  track('video_click', { service })
  pushToDataLayer('video_click', { service })
}

/** Distinguishes a single product from a promo combo in the same event. */
export type ProductKind = 'product' | 'combo'

/**
 * Records which product card opened WhatsApp. `whatsapp_click` already says the
 * section converted; this event answers the narrower question the section
 * exists for: which product people ask about, and whether combos sell.
 *
 * The `id` is the product key from src/data/products.ts, never a price or
 * anything personal.
 */
export function trackProductClick(product: string, kind: ProductKind): void {
  track('product_click', { product, kind })
  pushToDataLayer('product_click', { product, kind })
}
