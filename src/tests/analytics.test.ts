import { track } from '@vercel/analytics'
import {
  trackHeroCtaClick,
  trackProductClick,
  trackVideoClick,
  trackWhatsAppClick,
} from '../lib/analytics'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

beforeEach(() => {
  vi.mocked(track).mockClear()
})

describe('trackWhatsAppClick()', () => {
  it('registra el evento junto con la fuente que lo originó', () => {
    trackWhatsAppClick('contact')
    expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'contact' })
  })

  it('distingue las cuatro entradas a WhatsApp', () => {
    const sources = ['about', 'contact', 'fab', 'service-modal', 'products'] as const
    for (const source of sources) trackWhatsAppClick(source)

    expect(vi.mocked(track).mock.calls).toEqual(
      sources.map((source) => ['whatsapp_click', { source }]),
    )
  })
})

describe('trackHeroCtaClick()', () => {
  it('registra el CTA del hero junto con su destino', () => {
    trackHeroCtaClick()
    expect(track).toHaveBeenCalledWith('hero_cta_click', { target: 'about' })
  })
})

describe('trackVideoClick()', () => {
  it('registra el servicio cuyo video se abrió', () => {
    trackVideoClick('registros-akashicos')
    expect(track).toHaveBeenCalledWith('video_click', {
      service: 'registros-akashicos',
    })
  })
})

describe('trackProductClick()', () => {
  it('registra el producto y su tipo', () => {
    trackProductClick('jabon-artesanal', 'product')
    expect(track).toHaveBeenCalledWith('product_click', {
      product: 'jabon-artesanal',
      kind: 'product',
    })
  })

  it('distingue un combo de un producto', () => {
    trackProductClick('combo-limpieza', 'combo')
    expect(track).toHaveBeenCalledWith('product_click', {
      product: 'combo-limpieza',
      kind: 'combo',
    })
  })
})
