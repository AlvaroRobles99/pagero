import { fireEvent, render, screen, within } from '@testing-library/react'
import { track } from '@vercel/analytics'
import Products from '../components/Products/Products'
import { COMBOS, PRODUCTS } from '../data/products'
import { comboMessage, productMessage, whatsappLink } from '../data/contact'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

/**
 * Every card is a link to WhatsApp, so the assertions are built from the data
 * instead of a hardcoded list: adding a product must not require editing this
 * file, and the test still fails the moment a card points somewhere else.
 */
const CARDS = [
  ...PRODUCTS.map((product) => ({
    id: product.id,
    title: product.title,
    href: whatsappLink(productMessage(product.title)),
  })),
  ...COMBOS.map((combo) => ({
    id: combo.id,
    title: combo.title,
    href: whatsappLink(comboMessage(combo.title)),
  })),
]

describe('Products', () => {
  it('titula la sección con "Productos"', () => {
    render(<Products />)
    expect(screen.getByRole('heading', { level: 2, name: 'Productos' })).toBeInTheDocument()
  })

  it('publica el párrafo principal palabra por palabra', () => {
    // The sentence is the section's whole promise (handmade, natural, ships
    // nationwide), so the test quotes it literally rather than matching a part.
    render(<Products />)
    expect(
      screen.getByText(
        'Productos naturales y hechos a mano, para limpiezas tanto del cuerpo como del alma. Todo agroecológico y artesanal, con envío a todo el país.',
      ),
    ).toBeInTheDocument()
  })

  describe('cards de producto', () => {
    it('renderiza una card por producto del catálogo', () => {
      render(<Products />)
      expect(screen.getAllByRole('link')).toHaveLength(CARDS.length)
    })

    for (const card of CARDS) {
      it(`${card.title}: abre WhatsApp con el mensaje que la nombra`, () => {
        render(<Products />)
        const link = screen.getByRole('link', { name: new RegExp(card.title) })

        expect(link).toHaveAttribute('href', card.href)
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
        expect(new URL(card.href).searchParams.get('text')).toContain(card.title)
      })
    }

    it('muestra la categoría de cada producto', () => {
      render(<Products />)
      for (const product of PRODUCTS) {
        expect(screen.getAllByText(new RegExp(product.category, 'i')).length).toBeGreaterThan(0)
      }
    })

    it('muestra la descripción breve de cada producto', () => {
      render(<Products />)
      for (const product of PRODUCTS) {
        expect(screen.getByText(product.description)).toBeInTheDocument()
      }
    })

    it('cierra cada card con el CTA de WhatsApp', () => {
      render(<Products />)
      expect(screen.getAllByText('Consultar por WhatsApp →')).toHaveLength(CARDS.length)
    })

    it('no publica precios', () => {
      render(<Products />)
      expect(screen.queryByText(/\$/)).not.toBeInTheDocument()
    })

    it('declara las fotos con tamaño intrínseco y carga diferida', () => {
      render(<Products />)
      for (const product of PRODUCTS) {
        const image = screen.getByRole('img', { name: product.image.alt })
        expect(image).toHaveAttribute('src', product.image.src)
        expect(image).toHaveAttribute('width', String(product.image.width))
        expect(image).toHaveAttribute('height', String(product.image.height))
        expect(image).toHaveAttribute('loading', 'lazy')
      }
    })
  })

  describe('combos', () => {
    it('anuncia los combos con su propia línea de envío', () => {
      if (COMBOS.length === 0) return
      render(<Products />)
      expect(screen.getByRole('heading', { level: 3, name: 'Combos' })).toBeInTheDocument()
      expect(
        screen.getByText(
          'Pensados para regalar o para empezar tu ritual. Se envían a todo el país.',
        ),
      ).toBeInTheDocument()
    })

    it('marca cada combo como combo, no como producto', () => {
      if (COMBOS.length === 0) return
      render(<Products />)
      for (const combo of COMBOS) {
        expect(screen.getAllByText('Combo').length).toBeGreaterThan(0)
        expect(screen.getByText(combo.description)).toBeInTheDocument()
      }
    })

    it('muestra las fotos del combo en un carrusel con un punto por foto', () => {
      const combo = COMBOS[0]
      if (!combo) return

      render(<Products />)
      const carousel = screen.getByRole('region', { name: `Fotos de ${combo.title}` })
      const dots = within(carousel).getAllByRole('button')

      expect(dots).toHaveLength(combo.images.length)
      expect(dots[0]).toHaveAttribute('aria-current', 'true')
    })

    it('cambia de foto al tocar un punto', () => {
      const combo = COMBOS[0]
      const second = combo?.images[1]
      if (!combo || !second) return

      render(<Products />)
      const carousel = screen.getByRole('region', { name: `Fotos de ${combo.title}` })

      fireEvent.click(
        within(carousel).getByRole('button', { name: `Foto 2 de ${combo.images.length}` }),
      )

      expect(within(carousel).getByRole('img', { name: second.alt })).toBeInTheDocument()
    })

    it('deja el CTA del combo como link propio, fuera del carrusel', () => {
      const combo = COMBOS[0]
      if (!combo) return

      render(<Products />)
      const carousel = screen.getByRole('region', { name: `Fotos de ${combo.title}` })
      const link = screen.getByRole('link', { name: `Consultar por WhatsApp: ${combo.title}` })

      // A carousel needs buttons, and a button inside an anchor is invalid:
      // the card is an article and the CTA is the only link.
      expect(carousel.contains(link)).toBe(false)
    })
  })

  describe('analítica', () => {
    it('registra el click como conversión de WhatsApp y como producto puntual', () => {
      render(<Products />)
      const first = PRODUCTS[0]
      if (!first) throw new Error('The section needs at least one product to test')

      fireEvent.click(screen.getByRole('link', { name: new RegExp(first.title) }))

      expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'products' })
      expect(track).toHaveBeenCalledWith('product_click', {
        product: first.id,
        kind: 'product',
      })
    })

    it('distingue un combo de un producto', () => {
      const first = COMBOS[0]
      if (!first) return

      render(<Products />)
      fireEvent.click(screen.getByRole('link', { name: new RegExp(first.title) }))

      expect(track).toHaveBeenCalledWith('product_click', {
        product: first.id,
        kind: 'combo',
      })
    })
  })
})
