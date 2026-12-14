import { Link } from 'react-router-dom'
import { negocio } from '../data'
import AnchorLink from './AnchorLink'

const anio = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__fila">
        <p className="footer__logo">{negocio.nombre}</p>
        <nav aria-label="Pie de página">
          <AnchorLink hash="servicios">Tratamientos</AnchorLink>
          <AnchorLink hash="centro">El centro</AnchorLink>
          <AnchorLink hash="contacto">Contacto</AnchorLink>
          <Link to="/tienda">Tienda</Link>
          {negocio.redes.map((r) => (
            <a key={r.url} href={r.url} target="_blank" rel="noopener">{r.nombre}</a>
          ))}
        </nav>
      </div>
      <p className="container footer__copy">© {anio} {negocio.nombreCompleto} · {negocio.ciudad}</p>
    </footer>
  )
}
