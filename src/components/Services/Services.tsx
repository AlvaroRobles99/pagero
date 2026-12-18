import { useRef, useState } from 'react'
import services from '../../data/services'
import type { Service } from '../../data/services'
import { useOnScreen } from '../../lib/useOnScreen'
import appStyles from '../../App.module.css'
import styles from './Services.module.css'

interface ServiceCardProps {
  service: Service
  index: number
}

/**
 * The card is an anchor to the service's own page. That page is a static
 * document with the full copy, and these anchors are the path a crawler
 * follows to find it: a modal would keep the text unreachable and duplicate
 * what the page already says.
 */
function ServiceCard({ service, index }: ServiceCardProps) {
  const ref = useRef<HTMLAnchorElement | null>(null)
  const visible = useOnScreen(ref)
  const [settled, setSettled] = useState(false)

  return (
    <a
      ref={ref}
      href={`/servicios/${service.id}/`}
      className={`${styles.card} ${visible ? styles.cardVisible : ''}`}
      style={{ transitionDelay: settled ? '0ms' : `${index * 120}ms` }}
      onTransitionEnd={(e) => {
        if (!settled && e.propertyName === 'opacity') setSettled(true)
      }}
    >
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <span className={styles.cardHint}>Ver cómo es →</span>
    </a>
  )
}

export default function Services() {
  return (
    <section className={`${appStyles.section} ${styles.services}`} id="services">
      <div className={appStyles.container}>
        <h2>Servicios</h2>
        <div className={styles.cards}>
          {services.map((s, i) => (
            <ServiceCard service={s} index={i} key={s.id} />
          ))}
        </div>
      </div>
    </section>
  )
}
