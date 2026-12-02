import { fireEvent, render, screen } from '@testing-library/react'
import { track } from '@vercel/analytics'
import WhatsAppFab from '../components/WhatsAppFab/WhatsAppFab'
import { WHATSAPP_MESSAGE_FAB, whatsappLink } from '../data/contact'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

describe('WhatsAppFab', () => {
  it('enlaza a WhatsApp con el número del sitio', () => {
    render(<WhatsAppFab />)
    const link = screen.getByRole('link', { name: /escribir por whatsapp/i })

    expect(link).toHaveAttribute('href', whatsappLink(WHATSAPP_MESSAGE_FAB))
  })

  it('precarga un mensaje para que el chat no abra vacío', () => {
    render(<WhatsAppFab />)
    const link = screen.getByRole('link', { name: /escribir por whatsapp/i })
    const href = link.getAttribute('href') ?? ''

    expect(new URL(href).searchParams.get('text')).toBe(WHATSAPP_MESSAGE_FAB)
  })

  it('abre el chat en una pestaña nueva sin acceso al opener', () => {
    render(<WhatsAppFab />)
    const link = screen.getByRole('link', { name: /escribir por whatsapp/i })

    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')
    expect(link.getAttribute('rel')).toContain('noreferrer')
  })

  it('registra el click junto con su fuente', () => {
    render(<WhatsAppFab />)

    fireEvent.click(screen.getByRole('link', { name: /escribir por whatsapp/i }))

    expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'fab' })
  })

  it('oculta el ícono a los lectores de pantalla', () => {
    const { container } = render(<WhatsAppFab />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })
})
