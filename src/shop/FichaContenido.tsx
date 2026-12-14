import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ImageSlot from '../components/ImageSlot'
import { whatsappProps } from '../data'
import { noAncla } from '../lib/lenis'
import { MAX_CANTIDAD, useCart } from './cart'
import Galeria from './Galeria'
import { formatoPrecio, productos, tonoDe, type Producto } from './products'

const Icono = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const confianza = [
  { d: 'M4 9l1.5-4h13L20 9M4 9v10h16V9M4 9h16M9 19v-5h6v5', texto: 'Recógelo en el centro' },
  { d: 'M21 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1121 12z', texto: 'Te atendemos por WhatsApp' },
  { d: 'M3 7h18v11H3zM3 11h18M7 15h3', texto: 'Pago con tarjeta en el centro' },
]

export default function FichaContenido({ p }: { p: Producto }) {
  const { añadir } = useCart()
  const [variante, setVariante] = useState(p.variants?.options[0])
  const [cantidad, setCantidad] = useState(1)
  const [resultado, setResultado] = useState<'ok' | 'tope' | null>(null)
  const agotado = p.availability === 'Agotado'
  const relacionados = productos.filter((o) => o.category === p.category && o.id !== p.id).slice(0, 3)

  useEffect(() => {
    if (!resultado) return
    const t = setTimeout(() => setResultado(null), 2000)
    return () => clearTimeout(t)
  }, [resultado])

  const detalle = variante && p.variants ? ` (${p.variants.label}: ${variante})` : ''
  const mensaje = agotado
    ? `Hola Merche, ¿cuándo volveréis a tener «${p.name}»${detalle}?`
    : `Hola Merche, quería pedir ${cantidad} × ${p.name}${detalle} (${formatoPrecio(p.price * cantidad)}). ¿Me lo podéis preparar para recogerlo en el centro?`

  return (
    <>
      <div className="ficha__main">
        <Galeria producto={p} />

        <div className="ficha__info">
          <p className="eyebrow">{p.category}</p>
          <h2 id="ficha-t">{p.name}</h2>
          {p.badge && <p className="ficha__badge">{p.badge}</p>}
          <p className="ficha__precio">
            {p.oldPrice && <s><span className="sr-only">Precio anterior: </span>{formatoPrecio(p.oldPrice)}</s>}
            <span><span className="sr-only">Precio: </span>{formatoPrecio(p.price)}</span>
          </p>
          <p className={`ficha__disp ficha__disp--${p.availability === 'En stock' ? 'si' : p.availability === 'Agotado' ? 'no' : 'pedido'}`}>
            <i aria-hidden="true" /> {p.availability}
          </p>
          <p className="lead ficha__short">{p.short}</p>

          {p.variants && (
            <div className="ficha__opcion" role="group" aria-label={p.variants.label}>
              <p className="ficha__etiqueta">{p.variants.label}: <strong>{variante}</strong></p>
              <div className="ficha__chips">
                {p.variants.options.map((o) => (
                  <button key={o} type="button" className="chip" aria-pressed={variante === o} onClick={() => setVariante(o)}>{o}</button>
                ))}
              </div>
            </div>
          )}

          <div className="ficha__opcion">
            <p className="ficha__etiqueta" id="cant-t">Cantidad</p>
            <div className="cantidad" role="group" aria-labelledby="cant-t">
              <button type="button" aria-label="Quitar una unidad" disabled={cantidad <= 1} onClick={() => setCantidad((c) => c - 1)}>−</button>
              <output aria-live="polite">{cantidad}</output>
              <button type="button" aria-label="Añadir una unidad" disabled={cantidad >= MAX_CANTIDAD} onClick={() => setCantidad((c) => c + 1)}>+</button>
            </div>
          </div>

          <div className="ficha__acciones">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              disabled={agotado}
              onClick={() => setResultado(añadir(p.id, cantidad, variante))}
            >
              {agotado ? 'Agotado' : resultado === 'ok' ? 'Añadido ✓' : resultado === 'tope' ? `Máximo ${MAX_CANTIDAD} por pedido` : 'Añadir al carrito'}
            </button>
            <a className="btn btn--bronce btn--lg" {...whatsappProps(mensaje)}>
              {agotado ? 'Preguntar por WhatsApp' : 'Pedir ahora por WhatsApp'}
            </a>
          </div>

          <div className="ficha__acordeon">
            <details name="ficha-info" open>
              <summary>Descripción</summary>
              <p>{p.description}</p>
            </details>
            <details name="ficha-info">
              <summary>Características</summary>
              <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </details>
            <details name="ficha-info">
              <summary>Modo de uso y detalles</summary>
              <dl>
                {Object.entries(p.specs).map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </details>
          </div>

          <ul className="confianza" role="list">
            {confianza.map((c) => (
              <li key={c.texto}><Icono d={c.d} />{c.texto}</li>
            ))}
          </ul>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="ficha__rel" aria-labelledby="rel-t">
          <h3 id="rel-t">También te puede gustar</h3>
          <ul role="list">
            {relacionados.map((o) => (
              <li key={o.id}>
                <Link to={{ hash: `#${o.slug}` }} replace state={{ ficha: true }} onClick={noAncla}>
                  <ImageSlot id={`producto-${o.slug}-1`} tone={tonoDe(o)} ratio="4 / 5" alt="" sizes="160px" />
                  <span className="ficha__rel-nombre">{o.name}</span>
                  <span className="ficha__rel-precio">{formatoPrecio(o.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
