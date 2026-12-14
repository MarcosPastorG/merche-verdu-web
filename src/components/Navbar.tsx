import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { negocio, whatsappProps } from '../data'
import CartButton from '../shop/CartButton'
import AnchorLink from './AnchorLink'

const enlaces = [
  { hash: 'servicios', texto: 'Tratamientos' },
  { hash: 'centro', texto: 'El centro' },
  { hash: 'contacto', texto: 'Contacto' },
]

export default function Navbar() {
  const [abierto, setAbierto] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!abierto) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto])

  return (
    <header className={`nav${scrolled || abierto ? ' nav--solid' : ''}`}>
      <div className="nav__bar container">
        <AnchorLink className="nav__logo" hash="top" onClick={() => setAbierto(false)}>
          {negocio.nombre}
        </AnchorLink>

        <nav className="nav__links" aria-label="Principal">
          {enlaces.map((e) => (
            <AnchorLink key={e.hash} hash={e.hash}>{e.texto}</AnchorLink>
          ))}
          <NavLink to="/tienda">Tienda</NavLink>
        </nav>

        <CartButton />

        <a className="btn btn--primary btn--sm" data-magnetic {...whatsappProps()}>
          Reservar
        </a>

        <button
          className="nav__burger"
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((v) => !v)}
        >
          <span /><span />
        </button>
      </div>

      <nav id="menu-movil" className="nav__panel" aria-label="Móvil" hidden={!abierto}>
        {enlaces.map((e) => (
          <AnchorLink key={e.hash} hash={e.hash} onClick={() => setAbierto(false)}>{e.texto}</AnchorLink>
        ))}
        <NavLink to="/tienda" onClick={() => setAbierto(false)}>Tienda</NavLink>
      </nav>
    </header>
  )
}
