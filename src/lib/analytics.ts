import { track } from '@vercel/analytics'

/**
 * Conversion events for the funnel's only goal: starting a WhatsApp conversation.
 *
 * `@vercel/analytics` already reports pageviews. These custom events answer what
 * a pageview cannot: which call to action actually converts, and from which
 * section. They carry no personal data, only where the click happened.
 */
export type WhatsAppSource = 'about' | 'contact' | 'fab' | 'service-modal'

/** Records a click on any call to action that opens WhatsApp. */
export function trackWhatsAppClick(source: WhatsAppSource): void {
  track('whatsapp_click', { source })
}

/** Records the hero CTA, which scrolls to About instead of opening WhatsApp. */
export function trackHeroCtaClick(): void {
  track('hero_cta_click', { target: 'about' })
}

/**
 * Records a click on a service's external video, so the answer to "does anyone
 * actually open it" comes from data instead of a guess. The service `id` is the
 * label, not a URL or anything personal.
 */
export function trackVideoClick(service: string): void {
  track('video_click', { service })
}
