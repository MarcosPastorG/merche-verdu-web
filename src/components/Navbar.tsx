import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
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
  const [activa, setActiva] = useState<string | null>(null)
  const { pathname } = useLocation()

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

  // Resalta el enlace de la sección que cruza la mitad de la pantalla (solo en la portada).
  useEffect(() => {
    if (pathname !== '/') return
    const visibles = new Set<string>()
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) visibles.add(e.target.id)
          else visibles.delete(e.target.id)
        }
        setActiva(enlaces.find((l) => visibles.has(l.hash))?.hash ?? null)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    enlaces.forEach((l) => { const el = document.getElementById(l.hash); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [pathname])

  const cerrar = () => setAbierto(false)
  const seccion = pathname === '/' ? activa : null // fuera de la portada no hay sección activa

  return (
    <header className={`nav${scrolled || abierto ? ' nav--solid' : ''}`}>
      <div className="nav__bar container">
        <AnchorLink className="nav__logo" hash="top" onClick={cerrar}>
          <span className="nav__mono" aria-hidden="true">MV</span>
          <span>{negocio.nombre}</span>
        </AnchorLink>

        <nav className="nav__links" aria-label="Principal">
          {enlaces.map((e) => (
            <AnchorLink key={e.hash} hash={e.hash} className={seccion === e.hash ? 'is-activo' : undefined}>{e.texto}</AnchorLink>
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
          <AnchorLink key={e.hash} hash={e.hash} onClick={cerrar}>{e.texto}</AnchorLink>
        ))}
        <NavLink to="/tienda" onClick={cerrar}>Tienda</NavLink>
        <a className="btn btn--primary" {...whatsappProps()} onClick={cerrar}>Reservar cita</a>
        <p className="nav__panel-dir">{negocio.direccion}</p>
      </nav>
    </header>
  )
}
