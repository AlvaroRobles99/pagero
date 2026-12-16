import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import About from '../components/About/About'
import Bio from '../components/Bio/Bio'
import Contact from '../components/Contact/Contact'
import Footer from '../components/Footer/Footer'
import Hero from '../components/Hero/Hero'
import Faq from '../components/Faq/Faq'
import Products from '../components/Products/Products'
import Services from '../components/Services/Services'
import services from '../data/services'
import { COMBOS, PRODUCTS } from '../data/products'

/**
 * Brand rule: the site copy never uses the word "trabajo" or its derivatives.
 * Use synonyms instead (labor, proceso, acompañamiento, práctica, sesión,
 * objetivo).
 *
 * The only exception is src/data/reviews.ts: those are quotes from real clients,
 * published word for word, so they are not rewritten.
 */
const FORBIDDEN = /trabaj/i

const sections: ReadonlyArray<{ name: string; Section: () => ReactElement }> = [
  { name: 'Sobre mí', Section: About },
  { name: 'Preguntas frecuentes', Section: Faq },
  { name: 'Biografía', Section: Bio },
  { name: 'Servicios', Section: Services },
  { name: 'Productos', Section: Products },
  { name: 'Contacto', Section: Contact },
  { name: 'Hero', Section: Hero },
  { name: 'Footer', Section: Footer },
]

describe('Copy de marca', () => {
  for (const { name, Section } of sections) {
    it(`${name} no usa la palabra «trabajo»`, () => {
      const { container } = render(<Section />)
      expect(container.textContent ?? '').not.toMatch(FORBIDDEN)
    })
  }

  it('los textos completos de los servicios no usan la palabra «trabajo»', () => {
    for (const service of services) {
      const copy = `${service.title} ${service.description} ${service.fullDescription}`
      expect(copy).not.toMatch(FORBIDDEN)
    }
  })

  it('los productos y combos no usan la palabra «trabajo»', () => {
    for (const product of PRODUCTS) {
      const copy = `${product.title} ${product.description} ${product.image.alt}`
      expect(copy).not.toMatch(FORBIDDEN)
    }

    for (const combo of COMBOS) {
      const copy = [combo.title, combo.description, ...combo.images.map((image) => image.alt)].join(
        ' ',
      )
      expect(copy).not.toMatch(FORBIDDEN)
    }
  })
})