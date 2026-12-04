import { useRef, useState } from 'react'
import type { ProductImage } from '../../data/products'
import { CATEGORY_LABEL, COMBOS, PRODUCTS } from '../../data/products'
import { comboMessage, productMessage, whatsappLink } from '../../data/contact'
import { trackProductClick, trackWhatsAppClick } from '../../lib/analytics'
import { useOnScreen } from '../../lib/useOnScreen'
import appStyles from '../../App.module.css'
import styles from './Products.module.css'

/** The visible categories changed; the sentence does not repeat the h2. */
const LEAD =
  'Productos naturales y hechos a mano, para limpiezas tanto del cuerpo como del alma. Todo agroecológico y artesanal, con envío a todo el país.'

interface ProductCardProps {
  id: string
  title: string
  /** Category word above the title: "Jabones", "Velas", "Combos". */
  label: string
  description: string
  image: ProductImage
  /** Prefilled WhatsApp message that names this item. */
  message: string
  kind: 'product' | 'combo'
  index: number
}

/**
 * One card, two uses.
 *
 * The whole card is the link, not a button with a separate CTA inside it: there
 * is exactly one action on a product (open WhatsApp), so making the person aim
 * at a smaller target would only add friction. A service card opens a modal
 * because there is long copy to read; a soap has nothing behind a second click.
 */
function ProductCard({
  id,
  title,
  label,
  description,
  image,
  message,
  kind,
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
        trackProductClick(id, kind)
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
              kind="product"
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
            <div className={styles.comboCards}>
              {COMBOS.map((combo, index) => (
                <ProductCard
                  key={combo.id}
                  id={combo.id}
                  title={combo.title}
                  label="Combo"
                  description={combo.description}
                  image={combo.image}
                  message={comboMessage(combo.title)}
                  kind="combo"
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
