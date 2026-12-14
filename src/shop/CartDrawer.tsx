import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import ImageSlot from '../components/ImageSlot'
import { whatsappProps } from '../data'
import { Flip, gsap, useGSAP } from '../gsap'
import { bloquearPagina } from '../lib/bloqueo'
import { useTrampaFoco } from '../lib/useTrampaFoco'
import { MAX_CANTIDAD, useCart } from './cart'
import { etiquetaVariante, mensajeWhatsapp, resumenPedido } from './pedido'
import { formatoPrecio, tonoDe } from './products'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Cajón lateral del carrito. Se mantiene montado mientras suena la animación de salida. */
export default function CartDrawer() {
  const { lineas, abierto, cerrar, cambiar, quitar, vaciar } = useCart()
  const [montado, setMontado] = useState(abierto)
  if (abierto && !montado) setMontado(true)

  const root = useRef<HTMLDivElement>(null)
  const libera = useRef<(() => void) | null>(null)
  const foco = useRef<Element | null>(null)
  const salida = useRef<gsap.core.Timeline | null>(null)
  const resumen = resumenPedido(lineas)

  const terminar = () => {
    salida.current = null
    libera.current?.()
    libera.current = null
    setMontado(false)
    const f = foco.current
    ;((f && f !== document.body && f.isConnected ? f : document.querySelector('.carrito-btn')) as HTMLElement | null)?.focus({ preventScroll: true })
  }

  useGSAP(
    () => {
      const el = root.current
      if (abierto) {
        if (!el) return
        if (salida.current) { // se reabre a mitad de la salida
          salida.current.kill()
          salida.current = null
          gsap.set(el.querySelectorAll('.cajon__fondo, .cajon__panel, .cl'), { clearProps: 'opacity,visibility,transform' })
        }
        if (!libera.current) { foco.current = document.activeElement; libera.current = bloquearPagina() }
        el.querySelector<HTMLElement>('.cajon__cerrar')!.focus({ preventScroll: true })
        if (reduce) return
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .from('.cajon__fondo', { autoAlpha: 0, duration: 0.5 }, 0)
          .from('.cajon__panel', { xPercent: 100, duration: 0.7, ease: 'power4.out', clearProps: 'transform' }, 0)
          .from(el.querySelectorAll('.cl, .cajon__vacio, .cajon__pie'), { x: 30, autoAlpha: 0, duration: 0.6, stagger: 0.07, clearProps: 'opacity,visibility,transform' }, 0.25)
      } else if (el && libera.current && !salida.current) {
        if (reduce) return terminar()
        salida.current = gsap
          .timeline({ defaults: { ease: 'power3.inOut' }, onComplete: terminar })
          .to('.cajon__panel', { xPercent: 100, duration: 0.5 }, 0)
          .to('.cajon__fondo', { autoAlpha: 0, duration: 0.5 }, 0.1)
      }
    },
    { dependencies: [abierto], scope: root },
  )

  useTrampaFoco(root, montado, () => { if (!salida.current) cerrar() })

  // Quitar: la línea sale deslizándose y las demás suben a su sitio (Flip, solo transform).
  const flip = useRef<Flip.FlipState | null>(null)
  const quitarAnimado = (clave: string, li: HTMLElement | null) => {
    if (reduce || !li) return quitar(clave)
    gsap.to(li, {
      autoAlpha: 0,
      x: 40,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(li, { display: 'none' })
        flip.current = Flip.getState('.cl')
        quitar(clave)
      },
    })
  }
  useGSAP(
    () => {
      if (!flip.current) return
      Flip.from(flip.current, { duration: 0.45, ease: 'power3.out' })
      flip.current = null
    },
    { dependencies: [lineas.length], scope: root },
  )

  if (!montado) return null
  return createPortal(
    <div ref={root} className="cajon" role="dialog" aria-modal="true" aria-labelledby="cajon-t" data-lenis-prevent>
      <div className="cajon__fondo" onClick={() => cerrar()} />
      <div className="cajon__panel">
        <header className="cajon__cab">
          <h2 id="cajon-t">Tu carrito</h2>
          <button type="button" className="ficha__cerrar cajon__cerrar" aria-label="Cerrar carrito" onClick={() => cerrar()}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>

        {resumen.lineas.length === 0 ? (
          <div className="cajon__vacio">
            <div className="cajon__arco" aria-hidden="true"><ImageSlot ratio="4 / 5" tone="rosa" /></div>
            <h3>Tu carrito está vacío</h3>
            <p>Cuando añadas algo de la tienda, aparecerá aquí.</p>
            <Link className="btn btn--primary" to="/tienda" onClick={() => cerrar(true)}>Ir a la tienda</Link>
          </div>
        ) : (
          <>
            <ul className="cajon__lineas" role="list">
              {resumen.lineas.map((l) => {
                const v = etiquetaVariante(l.producto, l.variante)
                return (
                  <li key={l.clave} className="cl">
                    <div className="cl__img">
                      <ImageSlot id={`producto-${l.producto.slug}-1`} alt="" tone={tonoDe(l.producto)} ratio="4 / 5" sizes="72px" />
                    </div>
                    <div className="cl__info">
                      <p className="cl__nombre">{l.producto.name}</p>
                      {v && <p className="cl__var">{v}</p>}
                      <p className="cl__precio">{formatoPrecio(l.producto.price)}</p>
                      <div className="cl__acciones">
                        <div className="cantidad cantidad--sm" role="group" aria-label={`Cantidad de ${l.producto.name}${v ? `, ${v}` : ''}`}>
                          <button type="button" aria-label="Quitar una unidad" disabled={l.cantidad <= 1} onClick={() => cambiar(l.clave, l.cantidad - 1)}>−</button>
                          <output aria-live="polite">{l.cantidad}</output>
                          <button type="button" aria-label="Añadir una unidad" disabled={l.cantidad >= MAX_CANTIDAD} onClick={() => cambiar(l.clave, l.cantidad + 1)}>+</button>
                        </div>
                        <button
                          type="button"
                          className="enlace"
                          aria-label={`Quitar ${l.producto.name}${v ? `, ${v}` : ''} del carrito`}
                          onClick={(e) => quitarAnimado(l.clave, e.currentTarget.closest('li'))}
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                    <p className="cl__sub">{formatoPrecio(l.subtotal)}</p>
                  </li>
                )
              })}
            </ul>
            <div className="cajon__pie">
              <p className="cajon__total"><span>Subtotal</span><strong>{formatoPrecio(resumen.subtotal)}</strong></p>
              <p className="cajon__nota">
                Sin pago online: al enviar el pedido, Merche te confirmará la disponibilidad y la forma de pago o de recogida.
              </p>
              <a className="btn btn--bronce btn--lg" {...whatsappProps(mensajeWhatsapp(resumen))}>Enviar pedido por WhatsApp</a>
              <button type="button" className="enlace" onClick={vaciar}>Vaciar carrito</button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
