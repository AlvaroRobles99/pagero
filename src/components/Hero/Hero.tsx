import styles from './Hero.module.css'
import shared from '../../shared.module.css'
import { HERO_PHOTOS } from '../../data/hero'
import { trackHeroCtaClick } from '../../lib/analytics'

export default function Hero() {
  return (
    <header className={styles.hero}>
      {/* Decorative: the wordmark, the h1 and the tagline already name the brand,
          the practice and the person, so the frames carry mood, not information. */}
      <div className={styles.backdrop} aria-hidden="true">
        {HERO_PHOTOS.map((photo) => (
          <figure key={photo.src} className={`${styles.panel} ${styles[photo.panel]}`}>
            <img
              src={photo.src}
              alt=""
              width={photo.width}
              height={photo.height}
              decoding="async"
              fetchPriority={photo.priority ? 'high' : 'low'}
              loading={photo.priority ? 'eager' : 'lazy'}
            />
          </figure>
        ))}
      </div>
      <div className={styles.overlay} />
      <div className={styles.heroContent}>
        <p className={styles.wordmark}>Sanarse</p>
        <h1 className={styles.title}>Limpiezas energéticas, tarot y abrecaminos</h1>
        <p className={styles.tagline}>
          Rocío Durazno — terapeuta holística y escucha sin juicio
        </p>
        <p className={styles.outcome}>
          Para soltar lo que pesa y volver a decidir con calma.
        </p>
        <a href="#about" className={shared.btnPrimary} onClick={trackHeroCtaClick}>
          Comenzar
        </a>
      </div>
    </header>
  )
}
