import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ImageSlot from '../components/ImageSlot'
import { altProducto } from '../alts'
import { noAncla } from '../lib/lenis'
import { useCart } from './cart'
import { formatoPrecio, tonoDe, type Producto } from './products'

export default function ProductCard({ producto: p, oculto }: { producto: Producto; oculto: boolean }) {
  const { añadir } = useCart()
  const [resultado, setResultado] = useState<'ok' | 'tope' | null>(null)
  const agotado = p.availability === 'Agotado'

  useEffect(() => {
    if (!resultado) return
    const t = setTimeout(() => setResultado(null), 1800)
    return () => clearTimeout(t)
  }, [resultado])

  return (
    <li className={`pcard${oculto ? ' is-oculto' : ''}`} data-id={p.id}>
      <article>
        <div className="pcard__img">
          <ImageSlot id={`producto-${p.slug}-1`} alt={altProducto(p.name, 1)} tone={tonoDe(p)} ratio="4 / 5" sizes="(min-width: 64rem) 260px, (min-width: 48rem) 30vw, 50vw" />
          {p.badge && <span className="pcard__badge">{p.badge}</span>}
        </div>
        <div className="pcard__cuerpo">
          <p className="pcard__cat">{p.category}</p>
          <h3>
            <Link className="pcard__ver" to={{ hash: `#${p.slug}` }} state={{ ficha: true }} onClick={noAncla}>{p.name}</Link>
          </h3>
          <p className="pcard__short">{p.short}</p>
          {p.availability !== 'En stock' && <p className="pcard__disp">{p.availability}</p>}
          <div className="pcard__pie">
            <p className="pcard__precio">
              {p.oldPrice && (
                <s><span className="sr-only">Precio anterior: </span>{formatoPrecio(p.oldPrice)}</s>
              )}
              <span><span className="sr-only">Precio: </span>{formatoPrecio(p.price)}</span>
            </p>
            {p.variants && !agotado ? (
              <Link className="btn btn--ghost btn--sm pcard__add" to={{ hash: `#${p.slug}` }} state={{ ficha: true }} onClick={noAncla} aria-label={`Elegir ${p.variants.label.toLowerCase()}: ${p.name}`}>
                Elegir
              </Link>
            ) : (
            <button
              type="button"
              className="btn btn--ghost btn--sm pcard__add"
              disabled={agotado}
              onClick={() => setResultado(añadir(p.id))}
              aria-label={`${agotado ? 'Agotado' : resultado === 'ok' ? 'Añadido' : resultado === 'tope' ? 'Máximo alcanzado' : 'Añadir'}: ${p.name}`}
            >
              {agotado ? 'Agotado' : resultado === 'ok' ? 'Añadido ✓' : resultado === 'tope' ? 'Máximo' : 'Añadir'}
            </button>
            )}
          </div>
        </div>
      </article>
    </li>
  )
}
