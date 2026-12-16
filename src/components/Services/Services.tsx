import { useRef, useState } from 'react'
import services from '../../data/services'
import type { Service } from '../../data/services'
import ServiceModal from '../ServiceModal/ServiceModal'
import { useOnScreen } from '../../lib/useOnScreen'
import appStyles from '../../App.module.css'
import styles from './Services.module.css'

interface ServiceCardProps {
  service: Service
  index: number
  onSelect: (service: Service) => void
}

function ServiceCard({ service, index, onSelect }: ServiceCardProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const visible = useOnScreen(ref)
  const [settled, setSettled] = useState(false)

  return (
    <div
      ref={ref}
      className={`${styles.card} ${visible ? styles.cardVisible : ''}`}
      style={{ transitionDelay: settled ? '0ms' : `${index * 120}ms` }}
      onTransitionEnd={(e) => {
        if (!settled && e.propertyName === 'opacity') setSettled(true)
      }}
      onClick={() => onSelect(service)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(service)}
      role="button"
      tabIndex={0}
    >
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <span className={styles.cardHint}>Ver cómo es →</span>
    </div>
  )
}

export default function Services() {
  const [selected, setSelected] = useState<Service | null>(null)

  return (
    <section className={`${appStyles.section} ${styles.services}`} id="services">
      <div className={appStyles.container}>
        <h2>Servicios</h2>
        <div className={styles.cards}>
          {services.map((s, i) => (
            <ServiceCard service={s} index={i} key={s.id} onSelect={setSelected} />
          ))}
        </div>
      </div>
      {selected && (
        <ServiceModal service={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  )
}
