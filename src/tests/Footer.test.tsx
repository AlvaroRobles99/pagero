import { render, screen } from '@testing-library/react'
import Footer from '../components/Footer/Footer'

describe('Footer', () => {
  it('renderiza el copyright con el año actual', () => {
    render(<Footer />)
    const year = new Date().getFullYear()
    expect(screen.getByText(new RegExp(`© ${year} Sanarse`))).toBeInTheDocument()
  })

  it('renderiza el texto de derechos reservados', () => {
    render(<Footer />)
    expect(screen.getByText(/Todos los derechos reservados/)).toBeInTheDocument()
  })

  describe('navegación de secciones', () => {
    it('enlaza las siete secciones de la página para que ninguna quede huérfana', () => {
      render(<Footer />)
      const nav = screen.getByRole('navigation', { name: 'Secciones de la página' })
      const hrefs = Array.from(nav.querySelectorAll('a')).map((link) =>
        link.getAttribute('href'),
      )
      expect(hrefs).toEqual([
        '#about',
        '#reviews',
        '#services',
        '#productos',
        '#sobre-mi',
        '#preguntas',
        '#contact',
      ])
    })

    it('etiqueta cada enlace con texto visible, no con el id de la sección', () => {
      render(<Footer />)
      const nav = screen.getByRole('navigation', { name: 'Secciones de la página' })
      const labels = Array.from(nav.querySelectorAll('a')).map((link) => link.textContent)
      expect(labels).toEqual([
        'Cómo empezar',
        'Testimonios',
        'Servicios',
        'Productos',
        'Sobre mí',
        'Preguntas',
        'Contacto',
      ])
    })
  })
})
