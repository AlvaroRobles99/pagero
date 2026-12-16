import { render, screen } from '@testing-library/react'
import App from '../App'

describe('App', () => {
  it('renderiza todas las secciones principales', () => {
    render(<App />)
    expect(screen.getAllByText(/Sanarse/).length).toBeGreaterThanOrEqual(2)
    expect(
      screen.getByRole('heading', { level: 2, name: /Un espacio para volver a vos/i })
    ).toBeInTheDocument()
    // Scoped to the heading role: the footer nav now repeats these labels as
    // links, so a plain text query no longer identifies the section itself.
    expect(
      screen.getByRole('heading', { level: 2, name: 'Servicios' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Productos' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Testimonios' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Agenda tu turno' })
    ).toBeInTheDocument()
  })

  it('nombra la oferta una sola vez: el h1 del hero es su único lugar', () => {
    // It used to live in the Services eyebrow too. Two identical sentences on a
    // one-page site read as a mistake, so the h1 keeps it and the section relies
    // on its h2.
    render(<App />)
    expect(screen.getAllByText('Limpiezas energéticas, tarot y abrecaminos')).toHaveLength(1)
  })

  it('expone un único landmark main, con banner y contentinfo', () => {
    render(<App />)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('ordena los productos después de Servicios y antes de la bio', () => {
    const { container } = render(<App />)
    const ids = Array.from(container.querySelectorAll('main section[id]')).map(
      (section) => section.id
    )

    expect(ids).toEqual([
      'about',
      'reviews',
      'services',
      'productos',
      'sobre-mi',
      'preguntas',
      'contact',
    ])
  })
})
