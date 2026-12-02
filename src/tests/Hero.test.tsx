import { fireEvent, render, screen } from '@testing-library/react'
import { track } from '@vercel/analytics'
import Hero from '../components/Hero/Hero'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

const PHOTOS = [
  '/images/rocio-playa.webp',
  '/images/rocio-oraculos.webp',
  '/images/meditacion-playa.webp',
]

const getPanels = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLImageElement>('[aria-hidden="true"] img'))

describe('Hero', () => {
  it('el h1 nombra la oferta, no la marca', () => {
    // The brand alone said nothing to a stranger and gave the crawler no
    // service keywords; the brand keeps its weight as a wordmark above.
    render(<Hero />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Limpiezas energéticas, tarot y abrecaminos')
  })

  it('expone un solo h1 y la marca se lee sin competir con él', () => {
    render(<Hero />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const brand = screen.getByText('Sanarse')
    expect(brand.tagName).toBe('P')
  })

  it('renderiza la tagline con el nombre', () => {
    // "tarot, limpiezas energéticas" moved into the h1, so the tagline keeps the
    // person and the manner instead of repeating the offer.
    render(<Hero />)
    expect(
      screen.getByText('Rocío Durazno — terapeuta holística y escucha sin juicio'),
    ).toBeInTheDocument()
  })

  it('renderiza el botón con enlace a About', () => {
    render(<Hero />)
    const btn = screen.getByText('Comenzar')
    expect(btn).toBeInTheDocument()
    const link = btn.closest('a')
    expect(link).toHaveAttribute('href', '#about')
    expect(link).not.toHaveAttribute('target', '_blank')
    if (!link) throw new Error('The Hero CTA is not wrapped in a link')
    expect(link.getAttribute('href')).not.toMatch(/wa\.me/)
  })

  it('registra el click del CTA junto con su destino', () => {
    render(<Hero />)
    const link = screen.getByText('Comenzar').closest('a')
    if (!link) throw new Error('The Hero CTA is not wrapped in a link')

    fireEvent.click(link)

    expect(track).toHaveBeenCalledWith('hero_cta_click', { target: 'about' })
  })

  describe('marca', () => {
    it('no renderiza el logo: la marca vive ahora en Contacto', () => {
      // It floated over the photographs and competed with the face, so the hero
      // hands it to the section that asks for the appointment.
      const { container } = render(<Hero />)
      expect(container.querySelector('img[src="/images/logo.png"]')).not.toBeInTheDocument()
    })
  })

  describe('tríptico de fotos', () => {
    it('muestra las tres fotos en el orden de la historia', () => {
      const { container } = render(<Hero />)
      expect(getPanels(container).map((img) => img.getAttribute('src'))).toEqual(PHOTOS)
    })

    it('las trata como decorativas: el texto ya nombra la práctica', () => {
      const { container } = render(<Hero />)
      for (const img of getPanels(container)) {
        expect(img).toHaveAttribute('alt', '')
      }
      const backdrop = container.querySelector('[aria-hidden="true"]')
      expect(backdrop).toBeInTheDocument()
    })

    it('declara dimensiones para que el panel no salte al cargar', () => {
      const { container } = render(<Hero />)
      const sizes = getPanels(container).map((img) => [
        img.getAttribute('width'),
        img.getAttribute('height'),
      ])
      expect(sizes).toEqual([
        ['960', '966'],
        ['960', '966'],
        ['960', '1280'],
      ])
    })

    it('prioriza la foto central y difiere las laterales', () => {
      const { container } = render(<Hero />)
      const [left, center, right] = getPanels(container)
      expect(center).toHaveAttribute('fetchpriority', 'high')
      expect(center).not.toHaveAttribute('loading', 'lazy')
      expect(left).toHaveAttribute('loading', 'lazy')
      expect(right).toHaveAttribute('loading', 'lazy')
      expect(left).toHaveAttribute('fetchpriority', 'low')
      expect(right).toHaveAttribute('fetchpriority', 'low')
    })
  })
})
