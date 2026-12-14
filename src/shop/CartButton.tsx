import { useEffect, useRef } from 'react'
import { gsap } from '../gsap'
import { useCart } from './cart'

/** Icono de carrito del navbar con contador; el contador hace "pop" cuando suben las unidades. */
export default function CartButton() {
  const { unidades, abrir } = useCart()
  const num = useRef<HTMLSpanElement>(null)
  const previas = useRef(unidades)

  useEffect(() => {
    if (unidades > previas.current && num.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(num.current, { scale: 1.9 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', overwrite: true })
      gsap.fromTo('.carrito-btn svg', { rotation: -14 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: true })
    }
    previas.current = unidades
  }, [unidades])

  return (
    <button
      type="button"
      className="carrito-btn"
      aria-haspopup="dialog"
      aria-label={unidades ? `Abrir carrito, ${unidades} ${unidades === 1 ? 'unidad' : 'unidades'}` : 'Abrir carrito, vacío'}
      onClick={abrir}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 8h14l-1 12H6L5 8zM9 8V6.5a3 3 0 016 0V8" />
      </svg>
      <span ref={num} className="carrito-btn__n" hidden={unidades === 0} aria-hidden="true">{unidades}</span>
    </button>
  )
}
