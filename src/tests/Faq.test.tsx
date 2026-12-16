import { fireEvent, render, screen } from '@testing-library/react'
import { track } from '@vercel/analytics'
import Faq from '../components/Faq/Faq'
import { WHATSAPP_MESSAGE_FAQ, whatsappLink } from '../data/contact'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

describe('Preguntas frecuentes', () => {
  it('renderiza el título de la sección', () => {
    render(<Faq />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Preguntas frecuentes' }),
    ).toBeInTheDocument()
  })

  it('declara el ancla #preguntas', () => {
    const { container } = render(<Faq />)
    expect(container.querySelector('section#preguntas')).toBeInTheDocument()
  })

  it('responde las seis objeciones reales', () => {
    render(<Faq />)
    for (const question of [
      '¿Qué es una limpieza energética?',
      '¿Necesito creer en algo para que funcione?',
      '¿Se puede hacer a distancia?',
      '¿Qué incluye una sesión?',
      '¿Cómo agendo?',
      '¿Cuánto cuesta?',
    ]) {
      expect(screen.getByText(question)).toBeInTheDocument()
    }
  })

  it('cierra con un CTA blando que precarga un mensaje propio', () => {
    render(<Faq />)
    const cta = screen.getByRole('link', { name: 'Escribir por WhatsApp' })
    expect(cta).toHaveAttribute('href', whatsappLink(WHATSAPP_MESSAGE_FAQ))
    expect(cta).toHaveAttribute('target', '_blank')
    expect(cta).toHaveAttribute('rel', 'noopener noreferrer')

    const href = cta.getAttribute('href') ?? ''
    expect(new URL(href).searchParams.get('text')).toBe(WHATSAPP_MESSAGE_FAQ)
  })

  it('registra el click con la fuente faq', () => {
    render(<Faq />)
    fireEvent.click(screen.getByRole('link', { name: 'Escribir por WhatsApp' }))
    expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'faq' })
  })
})
