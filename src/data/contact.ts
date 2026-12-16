/**
 * Single source of truth for the WhatsApp contact channel.
 *
 * The same number has three legitimate representations, and mixing them up is
 * the one mistake that breaks the site's primary conversion path:
 *
 *   WHATSAPP_NUMBER   digits only  -> `wa.me` hrefs
 *   WHATSAPP_DISPLAY  spaced form  -> anything a human reads
 *   JSON-LD           `+` form     -> declared in index.html, not here
 *
 * A `+`, a space or a dash inside a `wa.me` href yields a dead link rather than
 * an error, so the format is locked by src/tests/whatsapp.test.jsx.
 *
 * Confirmed on a real phone: the link opens a chat on the correct number in
 * this digits-only form. Argentine `+54 9 297 ...` mobiles are written with a
 * 9, but `wa.me` drops it — which is what WHATSAPP_NUMBER does.
 */

/** Digits only. Never add a `+`, spaces, dashes or parentheses to this. */
export const WHATSAPP_NUMBER = '542974216017'

/** Human-readable form for visible text. */
export const WHATSAPP_DISPLAY = '+54 297 421 6017'

/**
 * Prefilled first message for every WhatsApp entry point.
 *
 * An empty chat forces the visitor to invent the opening line, which is friction
 * exactly at the moment of converting. Each message also names the section it
 * came from, so Rocío can tell what prompted the contact.
 *
 * Copy rules: no emojis, and never the word "trabajo" or its derivatives.
 */
export const WHATSAPP_MESSAGE_ABOUT =
  'Hola Rocío, te escribo desde la web. Quisiera saber cómo empezar el proceso.'

export const WHATSAPP_MESSAGE_CONTACT =
  'Hola Rocío, te escribo desde la web. Me gustaría coordinar una sesión.'

export const WHATSAPP_MESSAGE_FAB =
  'Hola Rocío, te escribo desde la web. Quisiera hacerte una consulta.'

/** First message for the FAQ's soft CTA: a question, not a booking. */
export const WHATSAPP_MESSAGE_FAQ =
  'Hola Rocío, te escribo desde la web. Me quedó una duda y quería consultarte.'

/**
 * First message for a product card. The title is interpolated without an
 * article on purpose: "me interesa el Jabón" reads well but "me interesa el
 * Velas" does not, and a card title already carries its own noun.
 *
 * Prices are never published on the site, so this message is also the quote:
 * it tells Rocío exactly which product the person is asking about.
 */
export function productMessage(title: string): string {
  return `Hola Rocío, me interesa ${title}. ¿Me contás cómo lo pido?`
}

/** Same shape for a promo combo, named as a combo so it is not read as a product. */
export function comboMessage(title: string): string {
  return `Hola Rocío, me interesa el combo ${title}. ¿Me contás cómo lo pido?`
}

/**
 * Arma un enlace profundo de WhatsApp, con el mensaje precargado si se pasa.
 *
 * La consulta `?text=` se omite por completo cuando no hay mensaje, porque un
 * `?text=` vacío abre el chat con un compositor en blanco que la persona
 * tendría que borrar a mano.
 */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
