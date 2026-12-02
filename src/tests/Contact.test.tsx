import { fireEvent, render, screen } from '@testing-library/react'
import { track } from '@vercel/analytics'
import Contact from '../components/Contact/Contact'
import { WHATSAPP_MESSAGE_CONTACT, whatsappLink } from '../data/contact'
import { SOCIAL_LINKS } from '../data/social'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

describe('Contact', () => {
  it('renderiza la etiqueta "Contacto"', () => {
    render(<Contact />)
    expect(screen.getByText('Contacto')).toBeInTheDocument()
  })

  it('renderiza el texto de invitación', () => {
    render(<Contact />)
    expect(screen.getByText(/Escribime y contame/)).toBeInTheDocument()
  })

  it('declara la ciudad y la modalidad antes del botón', () => {
    render(<Contact />)
    const place = screen.getByText(/Sesiones presenciales en San Rafael, Mendoza/)
    expect(place.tagName).toBe('P')
    expect(place).toHaveTextContent('a distancia')
  })

  it('renderiza el botón de WhatsApp', () => {
    render(<Contact />)
    const btn = screen.getByText(/Escribir por WhatsApp/)
    expect(btn).toBeInTheDocument()
    expect(btn.closest('a')).toHaveAttribute('href', whatsappLink(WHATSAPP_MESSAGE_CONTACT))
  })

  it('arma un href de wa.me sólido, con el mensaje precargado', () => {
    render(<Contact />)
    const link = screen.getByText(/Escribir por WhatsApp/).closest('a')
    if (!link) throw new Error('The WhatsApp CTA is not wrapped in a link')
    const href = link.getAttribute('href') ?? ''

    // The base stays digits only; the message travels after `?text=`.
    expect(href).toMatch(/^https:\/\/wa\.me\/\d+(\?text=.*)?$/)
    expect(new URL(href).searchParams.get('text')).toBe(WHATSAPP_MESSAGE_CONTACT)
  })

  it('registra el click junto con su fuente', () => {
    render(<Contact />)

    fireEvent.click(screen.getByText(/Escribir por WhatsApp/))

    expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'contact' })
  })

  describe('bloque "Ver mi contenido"', () => {
    it('renderiza la etiqueta', () => {
      render(<Contact />)
      expect(screen.getByText('Ver mi contenido')).toBeInTheDocument()
    })

    it('renderiza exactamente 3 links sociales', () => {
      render(<Contact />)
      const bloque = screen.getByText('Ver mi contenido').closest('div')
      if (!bloque) throw new Error('The "Ver mi contenido" block is missing')
      expect(bloque.querySelectorAll('a')).toHaveLength(3)
    })

    it('declara las tres redes en la fuente de verdad', () => {
      expect(SOCIAL_LINKS.map((s) => s.name)).toEqual(['Instagram', 'Facebook', 'TikTok'])
    })

    SOCIAL_LINKS.forEach((s) => {
      it(`${s.name}: href exacto, pestaña nueva y rel seguro`, () => {
        render(<Contact />)
        const link = screen.getByRole('link', { name: s.name })
        expect(link).toHaveAttribute('href', s.url)
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      })
    })
  })

  describe('encabezado de la sección', () => {
    it('titula la sección con "Agenda tu turno"', () => {
      render(<Contact />)
      expect(
        screen.getByRole('heading', { level: 2, name: 'Agenda tu turno' }),
      ).toBeInTheDocument()
    })

    it('deja "Contacto" como etiqueta chica, no como encabezado', () => {
      render(<Contact />)
      expect(screen.getByText('Contacto').tagName).toBe('P')
      expect(screen.queryByRole('heading', { name: 'Contacto' })).not.toBeInTheDocument()
    })
  })

  describe('imagen de la agenda', () => {
    const image = () =>
      screen.getByRole('img', { name: /Agenda abierta con cuarzos de amatista/i })

    it('apunta al WebP optimizado, no al master sin pérdida', () => {
      render(<Contact />)
      expect(image()).toHaveAttribute('src', '/images/agenda-cuarzos.webp')
    })

    it('declara width y height para no mover el layout al cargar', () => {
      render(<Contact />)
      expect(image()).toHaveAttribute('width', '1128')
      expect(image()).toHaveAttribute('height', '785')
    })

    it('carga diferida porque vive debajo del pliegue', () => {
      render(<Contact />)
      expect(image()).toHaveAttribute('loading', 'lazy')
    })
  })

  describe('marca junto a la agenda', () => {
    it('renderiza el logo como imagen decorativa debajo de la agenda', () => {
      // The mark left the hero because it competed with the face over the
      // photographs; here it signs the section instead.
      const { container } = render(<Contact />)
      const mark = container.querySelector('img[src="/images/logo.png"]')
      expect(mark).toBeInTheDocument()
      expect(mark).toHaveAttribute('alt', '')
      // The file was resized from 1254x1254 (314 KB) to 200x200 (45 KB).
      expect(mark).toHaveAttribute('width', '200')
      expect(mark).toHaveAttribute('height', '200')
    })

    it('la agenda aparece antes que el logo en el documento', () => {
      const { container } = render(<Contact />)
      const agenda = container.querySelector('img[src="/images/agenda-cuarzos.webp"]')
      const mark = container.querySelector('img[src="/images/logo.png"]')
      if (!agenda || !mark) throw new Error('Both images must exist to compare them')
      const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING
      expect(agenda.compareDocumentPosition(mark) & FOLLOWS).toBe(FOLLOWS)
    })
  })
})
