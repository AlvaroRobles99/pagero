import styles from './Footer.module.css'

/**
 * The six sections of the page, in reading order rather than source order.
 *
 * Every one of these anchors already existed, but only #about was linked from
 * anywhere, so four sections were unreachable from the document itself. This
 * nav is the internal linking the page was missing: it gives a crawler a path
 * to each section and gives a reader a way back without scrolling.
 *
 * Labels are the reader's words, not the section ids.
 */
const SECTION_LINKS = [
  { href: '#about', label: 'Cómo empezar' },
  { href: '#reviews', label: 'Testimonios' },
  { href: '#services', label: 'Servicios' },
  { href: '#sobre-mi', label: 'Sobre mí' },
  { href: '#preguntas', label: 'Preguntas' },
  { href: '#contact', label: 'Contacto' },
] as const

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <nav className={styles.nav} aria-label="Secciones de la página">
        {SECTION_LINKS.map((link) => (
          <a key={link.href} className={styles.link} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
      {/* The build prerenders the page, so this year is the build's year. Across
          a New Year boundary the hydrated year is the visitor's, which is the
          correct one; the difference is a stale deploy, not a bug. */}
      <p suppressHydrationWarning>
        &copy; {year} Sanarse — Todos los derechos reservados.
      </p>
    </footer>
  )
}
