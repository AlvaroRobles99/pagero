import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { Combo, ProductImage } from '../../data/products'
import { CATEGORY_LABEL, COMBOS, PRODUCTS } from '../../data/products'
import { comboMessage, productMessage, whatsappLink } from '../../data/contact'
import { trackProductClick, trackWhatsAppClick } from '../../lib/analytics'
import { useOnScreen } from '../../lib/useOnScreen'
import appStyles from '../../App.module.css'
import styles from './Products.module.css'

/** The sentence the section publishes. The h2 above already says "Productos". */
const LEAD =
  'Productos naturales y hechos a mano, para limpiezas tanto del cuerpo como del alma. Todo agroecológico y artesanal, con envío a todo el país.'

/**
 * Horizontal travel, in pixels, before a drag on the combo photos counts as a
 * swipe. Same reasoning as the Reviews carousel: small enough to feel
 * responsive, large enough that a tap does not change the photo.
 */
const SWIPE_THRESHOLD = 40

interface ProductCardProps {
  id: string
  title: string
  /** Category word above the title: "Jabones", "Velas", "Sahumerios". */
  label: string
  description: string
  image: ProductImage
  message: string
  index: number
}

/**
 * One product, one action.
 *
 * The whole card is the link, not a button with a separate CTA inside it: there
 * is exactly one thing to do with a product (open WhatsApp), so making the
 * person aim at a smaller target would only add friction. A service card opens
 * a modal because there is long copy to read; a soap has nothing behind a
 * second click.
 */
function ProductCard({
  id,
  title,
  label,
  description,
  image,
  message,
  index,
}: ProductCardProps) {
  const ref = useRef<HTMLAnchorElement | null>(null)
  const visible = useOnScreen(ref)
  const [settled, setSettled] = useState(false)

  return (
    <a
      ref={ref}
      href={whatsappLink(message)}
      className={`${styles.card} ${visible ? styles.cardVisible : ''}`}
      style={{ transitionDelay: settled ? '0ms' : `${index * 120}ms` }}
      onTransitionEnd={(e) => {
        if (!settled && e.propertyName === 'opacity') setSettled(true)
      }}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        // Two events on purpose: the funnel event keeps products inside the
        // WhatsApp total, and this one says which item was asked for.
        trackWhatsAppClick('products')
        trackProductClick(id, 'product')
      }}
    >
      <div className={styles.photo}>
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className={styles.cardBody}>
        <span className={styles.category}>{label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
        <span className={styles.hint}>Consultar por WhatsApp →</span>
      </div>
    </a>
  )
}

/**
 * A combo is a wider offer than a product (several pieces, one price, one
 * shipping decision), so it gets one photo per piece instead of a single image.
 *
 * The card cannot be the link here: a carousel needs buttons inside it, and
 * interactive content inside an anchor is invalid and unreachable by keyboard.
 * The card is a plain article and the CTA is the link — which also keeps the
 * target explicit, since the person is choosing a bundle, not a bar of soap.
 */
function ComboCard({ combo }: { combo: Combo }) {
  const [index, setIndex] = useState(0)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)

  const total = combo.images.length
  const go = (next: number) => setIndex(((next % total) + total) % total)

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Mouse drags would fight the photo and the text selection; desktop has the
    // dots, which are buttons and reachable with the keyboard.
    if (e.pointerType === 'mouse') return
    pointerStart.current = { x: e.clientX, y: e.clientY }
  }

  const handlePointerCancel = () => {
    pointerStart.current = null
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current
    pointerStart.current = null
    if (!start) return

    const dx = e.clientX - start.x
    const dy = e.clientY - start.y

    // A mostly-vertical gesture is the page scrolling, not a swipe.
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return

    go(dx < 0 ? index + 1 : index - 1)
  }

  return (
    <article className={styles.comboCard}>
      <div
        className={styles.carousel}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Fotos de ${combo.title}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div className={styles.viewport}>
          <div
            className={styles.track}
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {combo.images.map((image, i) => (
              <div
                key={image.src}
                className={styles.slide}
                role="group"
                aria-roledescription="slide"
                aria-label={`Foto ${i + 1} de ${total}`}
                aria-hidden={i !== index}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.dots}>
          {combo.images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Foto ${i + 1} de ${total}`}
              aria-current={i === index ? 'true' : undefined}
            />
          ))}
        </div>
      </div>

      <div className={styles.comboBody}>
        <span className={styles.category}>Combo</span>
        <h3>{combo.title}</h3>
        <p>{combo.description}</p>
        <a
          className={styles.hint}
          href={whatsappLink(comboMessage(combo.title))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Consultar por WhatsApp: ${combo.title}`}
          onClick={() => {
            trackWhatsAppClick('products')
            trackProductClick(combo.id, 'combo')
          }}
        >
          Consultar por WhatsApp →
        </a>
      </div>
    </article>
  )
}

export default function Products() {
  return (
    <section className={`${appStyles.section} ${styles.products}`} id="productos">
      <div className={appStyles.container}>
        <h2>Productos</h2>
        <p className={styles.lead}>{LEAD}</p>

        <div className={styles.cards}>
          {PRODUCTS.map((product, index) => (
            <ProductCard
              key={product.id}
              id={product.id}
              title={product.title}
              label={CATEGORY_LABEL[product.category]}
              description={product.description}
              image={product.image}
              message={productMessage(product.title)}
              index={index}
            />
          ))}
        </div>

        {/* A month without promos is a data edit: an empty array closes the block. */}
        {COMBOS.length > 0 && (
          <div className={styles.combos}>
            <h3 className={styles.combosTitle}>Combos</h3>
            <p className={styles.combosLead}>
              Pensados para regalar o para empezar tu ritual. Se envían a todo el país.
            </p>
            <div className={styles.comboList}>
              {COMBOS.map((combo) => (
                <ComboCard key={combo.id} combo={combo} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
