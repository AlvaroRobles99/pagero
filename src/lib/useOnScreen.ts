import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

/**
 * Reveals an element the first time it enters the viewport, then stops
 * observing it: the entry animation runs once and never replays on scroll back.
 *
 * It is generic over the element so the service cards (`div`) and the product
 * cards (`a`) can share it. `threshold: 0.15` means a card starts animating
 * once about a sixth of it is visible, early enough to feel connected to the
 * scroll and late enough that a card already on screen at load still animates.
 */
export function useOnScreen(ref: RefObject<Element | null>): boolean {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.15 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])

  return visible
}
