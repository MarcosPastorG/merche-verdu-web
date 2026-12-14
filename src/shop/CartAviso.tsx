import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useCart } from './cart'

/** Aviso "Añadido al carrito" unos segundos tras añadir, con acceso directo al cajón. */
export default function CartAviso() {
  const { aviso, abierto, abrir } = useCart()
  const [descartado, setDescartado] = useState<number | null>(null)

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setDescartado(aviso.n), 3800)
    return () => clearTimeout(t)
  }, [aviso])

  const mostrar = aviso !== null && descartado !== aviso.n && !abierto
  // Se pinta en <body>: la ficha deja el resto de la web inerte y el aviso debe seguir pudiéndose usar.
  return createPortal(
    <div className="aviso-zona" role="status">
      {mostrar && (
        <div className="aviso">
          <p>
            <strong>{aviso.tope ? 'Ya tienes el máximo de este producto' : 'Añadido al carrito'}</strong>
            <span>{aviso.nombre}</span>
          </p>
          <button type="button" className="btn btn--bronce btn--sm" onClick={() => { setDescartado(aviso.n); abrir() }}>Ver carrito</button>
        </div>
      )}
    </div>,
    document.body,
  )
}
