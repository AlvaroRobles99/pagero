import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import reviews, { TESTIMONIALS_HIGHLIGHT } from '../../data/reviews'
import appStyles from '../../App.module.css'
import styles from './Reviews.module.css'

/**
 * Horizontal travel, in pixels, before a drag counts as a swipe.
 *
 * Small enough to feel responsive on a phone, large enough that a tap or the
 * natural wobble of a finger does not change the testimonial.
 */
const SWIPE_THRESHOLD = 50

export default function Reviews() {
  const [current, setCurrent] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const carouselRef = useRef<HTMLDivElement | null>(null)
  const pointerStart = useRef<{ x: number; y: number } | null>(null)

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % reviews.length)
  }, [])

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + reviews.length) % reviews.length)
  }, [])

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const startTimer = useCallback(() => {
    // Dos señales de reanudación seguidas (salir con el puntero y perder el foco)
    // no deben apilar intervalos: siempre se reemplaza el anterior.
    stopTimer()
    timerRef.current = setInterval(next, 6000)
  }, [next, stopTimer])

  useEffect(() => {
    startTimer()
    return stopTimer
  }, [startTimer, stopTimer])

  // The arrows are hidden below 600px, so on a phone the gesture is the only way
  // to browse the twelve testimonials. Without it the carousel only advances on
  // its own, six seconds at a time, and the strongest proof on the page is
  // effectively unreachable on the device most visitors arrive from.
  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Mouse drags would fight text selection; desktop keeps using the arrows.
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

    if (dx < 0) next()
    else prev()

    // Restart the auto-advance window so a pending tick does not move the slide
    // out from under the gesture that just happened.
    startTimer()
  }

  return (
    <section className={`${appStyles.section} ${styles.reviews}`} id="reviews">
      <div className={appStyles.container}>
        <h2>Testimonios</h2>

        <div
          className={styles.carousel}
          ref={carouselRef}
          onMouseEnter={stopTimer}
          onMouseLeave={startTimer}
          onFocus={stopTimer}
          onBlur={startTimer}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          role="region"
          aria-roledescription="carousel"
          aria-label="Testimonios de clientas"
        >
          <button
            className={styles.arrow}
            onClick={prev}
            aria-label="Testimonio anterior"
            type="button"
          >
            ◀
          </button>

          <div className={styles.viewport}>
            <div
              className={styles.track}
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {reviews.map((review, i) => (
                <div
                  key={review.id}
                  className={styles.slide}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Testimonio ${i + 1} de ${reviews.length}`}
                  aria-hidden={i !== current}
                >
                  <div className={styles.card}>
                    <p>&ldquo;{review.text}&rdquo;</p>
                    <div className={styles.heart} aria-hidden="true">
                      {'\u2665'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            className={`${styles.arrow} ${styles.arrowNext}`}
            onClick={next}
            aria-label="Testimonio siguiente"
            type="button"
          >
            ▶
          </button>
        </div>

        {/* Las etiquetas de cada slide ya anuncian la posición: el número
            visible queda fuera del árbol de accesibilidad para no repetirla. */}
        <div className={styles.counter} aria-hidden="true">
          {`${current + 1} / ${reviews.length}`}
        </div>

        <a
          className={styles.moreLink}
          href={TESTIMONIALS_HIGHLIGHT}
          target="_blank"
          rel="noopener noreferrer"
        >
          Ver más testimonios en Instagram
        </a>
      </div>
    </section>
  )
}
