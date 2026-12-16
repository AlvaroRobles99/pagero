import { track } from '@vercel/analytics'
import {
  trackHeroCtaClick,
  trackProductClick,
  trackVideoClick,
  trackWhatsAppClick,
} from '../lib/analytics'

vi.mock('@vercel/analytics', () => ({ track: vi.fn() }))

const dataLayer = () => (window as Window & { dataLayer?: unknown[] }).dataLayer ?? []

beforeEach(() => {
  vi.mocked(track).mockClear()
  // The GTM dataLayer is the channel the container reads; reset it per test.
  ;(window as Window & { dataLayer?: unknown[] }).dataLayer = []
})

describe('trackWhatsAppClick()', () => {
  it('registra el evento junto con la fuente que lo originó', () => {
    trackWhatsAppClick('contact')
    expect(track).toHaveBeenCalledWith('whatsapp_click', { source: 'contact' })
  })

  it('distingue las entradas a WhatsApp', () => {
    const sources = ['about', 'contact', 'fab', 'service-modal', 'products', 'faq'] as const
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

describe('dataLayer (GA4 vía GTM)', () => {
  it('empuja cada evento con sus propiedades', () => {
    trackWhatsAppClick('faq')
    trackHeroCtaClick()
    trackVideoClick('registros-akashicos')
    trackProductClick('combo-limpieza', 'combo')

    expect(dataLayer()).toEqual([
      { event: 'whatsapp_click', source: 'faq' },
      { event: 'hero_cta_click', target: 'about' },
      { event: 'video_click', service: 'registros-akashicos' },
      { event: 'product_click', product: 'combo-limpieza', kind: 'combo' },
    ])
  })

  it('no rompe si el dataLayer no existe', () => {
    ;(window as Window & { dataLayer?: unknown[] }).dataLayer = undefined
    expect(() => trackWhatsAppClick('contact')).not.toThrow()
  })
})
