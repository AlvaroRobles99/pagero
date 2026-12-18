import { render, screen } from '@testing-library/react'
import Services from '../components/Services/Services'
import services from '../data/services'

describe('Services', () => {
  it('renderiza el título', () => {
    render(<Services />)
    expect(screen.getByText('Servicios')).toBeInTheDocument()
  })

  it('renderiza las 8 cards de servicio como enlaces a su página', () => {
    render(<Services />)
    expect(screen.getByText('Tarot Angelical')).toBeInTheDocument()
    expect(screen.getByText('Registros Akáshicos')).toBeInTheDocument()
    expect(screen.getByText('Limpiezas Energéticas')).toBeInTheDocument()
    expect(screen.getByText('Velomancia Angelical')).toBeInTheDocument()
    expect(screen.getByText('Abre Caminos')).toBeInTheDocument()
    expect(screen.getByText('Armonización de Chakras')).toBeInTheDocument()
    expect(screen.getByText('Constelaciones Familiares')).toBeInTheDocument()
    expect(screen.getByText('Limpiezas Ambientales')).toBeInTheDocument()

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(8)
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      services.map((service) => `/servicios/${service.id}/`),
    )
  })

  it('no renderiza precios', () => {
    render(<Services />)
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument()
  })
})
