import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Flip, gsap, useGSAP } from '../gsap'
import { bloquearPagina } from '../lib/bloqueo'
import { useTrampaFoco } from '../lib/useTrampaFoco'
import { useCart } from './cart'
import FichaContenido from './FichaContenido'
import type { Producto } from './products'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const CONTENIDO = '.ficha__info > *, .ficha__thumbs, .ficha__rel'

const imagenTarjeta = (id: string) => document.querySelector<HTMLElement>(`.pcard[data-id="${id}"] .pcard__img`)
const enPantalla = (el: Element | null): el is HTMLElement => {
  if (!el) return false
  const r = el.getBoundingClientRect()
  return r.width > 0 && r.bottom > 0 && r.top < innerHeight
}

interface Props { producto: Producto | null; onCerrar: () => void }

/**
 * Ficha de producto en un diálogo a pantalla casi completa. La URL (`/tienda#slug`) manda: `producto` null = cerrada.
 * Se mantiene montada mientras suena la animación de salida.
 */
export default function Ficha({ producto, onCerrar }: Props) {
  const [p, setP] = useState(producto)
  if (producto && producto !== p) setP(producto)

  const root = useRef<HTMLDivElement>(null)
  const abierta = useRef(false)
  const cerrando = useRef<gsap.core.Timeline | null>(null)
  const pidiendo = useRef(false) // evita doble navegación atrás con dos clics seguidos
  const ultimo = useRef('')
  const foco = useRef<Element | null>(null)

  const pedirCierre = () => {
    if (pidiendo.current) return
    pidiendo.current = true
    onCerrar()
  }

  const desbloquear = useRef<(() => void) | null>(null)
  const bloquear = () => {
    abierta.current = true
    foco.current = document.activeElement
    desbloquear.current = bloquearPagina()
  }
  const liberar = () => {
    abierta.current = false
    desbloquear.current?.()
    desbloquear.current = null
  }

  const abrir = (el: HTMLElement, origen: HTMLElement | null) => {
    const visor = el.querySelector<HTMLElement>('.ficha__visor')!
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.from('.ficha__fondo', { autoAlpha: 0, duration: 0.5 }, 0)
      .from('.ficha__bg', { autoAlpha: 0, scale: 0.97, duration: 0.6 }, 0)
      .from('.ficha__cerrar', { opacity: 0, duration: 0.5, clearProps: 'opacity' }, 0.3)
      .from(el.querySelectorAll(CONTENIDO), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.05, clearProps: 'opacity,visibility,transform' }, 0.35)
    if (enPantalla(origen)) {
      // Flip: el visor sale exactamente desde la imagen de la tarjeta.
      Flip.fit(visor, origen, { scale: true })
      tl.to(visor, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.95, ease: 'power4.inOut', clearProps: 'transform,transformOrigin' }, 0)
    } else {
      tl.from(visor, { y: 40, autoAlpha: 0, duration: 0.8, clearProps: 'opacity,visibility,transform' }, 0.1)
    }
  }

  const terminar = () => {
    cerrando.current = null
    liberar()
    setP(null)
    const tarjeta = document.querySelector<HTMLElement>(`.pcard[data-id="${ultimo.current}"]`)
    if (tarjeta) gsap.set(tarjeta, { autoAlpha: 1, y: 0 }) // si aún no había entrado por scroll estaría oculta y no admitiría foco
    ;(tarjeta?.querySelector<HTMLElement>('.pcard__ver') ?? (foco.current as HTMLElement | null))?.focus?.({ preventScroll: true })
  }

  const cerrar = (el: HTMLElement) => {
    if (reduce) return terminar()
    const visor = el.querySelector<HTMLElement>('.ficha__visor')!
    const origen = imagenTarjeta(ultimo.current)
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: terminar })
    cerrando.current = tl
    tl.to(el.querySelectorAll(CONTENIDO), { autoAlpha: 0, duration: 0.3, stagger: 0.02 }, 0)
      .to('.ficha__cerrar', { opacity: 0, duration: 0.3 }, 0)
      .to('.ficha__bg', { autoAlpha: 0, scale: 0.97, duration: 0.5 }, 0.2)
      .to('.ficha__fondo', { autoAlpha: 0, duration: 0.6 }, 0.25)
    if (enPantalla(origen) && enPantalla(visor)) tl.add(Flip.fit(visor, origen, { scale: true, duration: 0.8, ease: 'power4.inOut' }) as gsap.core.Tween, 0)
    else tl.to(visor, { autoAlpha: 0, y: 30, duration: 0.5 }, 0)
  }

  useGSAP(
    () => {
      const el = root.current
      if (!producto) {
        if (abierta.current && el && !cerrando.current) cerrar(el)
        return
      }
      if (!el) return
      pidiendo.current = false
      ultimo.current = producto.id
      const yaAbierta = abierta.current
      if (cerrando.current) { // se volvió a abrir (adelante en el historial) a mitad de la salida
        cerrando.current.kill()
        cerrando.current = null
        gsap.set(el.querySelectorAll(`.ficha__fondo, .ficha__bg, .ficha__visor, .ficha__cerrar, ${CONTENIDO}`), { clearProps: 'opacity,visibility,transform' })
      }
      if (!yaAbierta) bloquear()
      el.querySelector('.ficha__scroll')!.scrollTop = 0
      el.querySelector<HTMLElement>('.ficha__cerrar')!.focus({ preventScroll: true })
      if (reduce) return
      if (yaAbierta) { // cambio de producto (relacionados) con la ficha ya abierta
        gsap.fromTo(el.querySelectorAll('.ficha__visor, .ficha__info, .ficha__rel'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity,visibility,transform' })
      } else {
        abrir(el, imagenTarjeta(producto.id))
      }
    },
    { dependencies: [producto], scope: root },
  )

  useEffect(
    () => () => {
      cerrando.current?.kill()
      if (abierta.current) liberar() // se salió de la tienda con la ficha abierta
    },
    [],
  )

  useTrampaFoco(root, p !== null, () => { if (!cerrando.current) pedirCierre() })

  // Si se abre el carrito (desde el aviso "Ver carrito") la ficha se cierra para no apilar diálogos.
  const { abierto: carritoAbierto } = useCart()
  useEffect(() => {
    if (carritoAbierto && abierta.current && !cerrando.current) pedirCierre()
  }, [carritoAbierto]) // eslint-disable-line react-hooks/exhaustive-deps -- pedirCierre solo lee refs y onCerrar

  if (!p) return null
  return createPortal(
    <div ref={root} className="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-t" data-lenis-prevent>
      <div className="ficha__fondo" onClick={pedirCierre} />
      <div className="ficha__ventana">
        <div className="ficha__bg" />
        <button type="button" className="ficha__cerrar" aria-label="Cerrar ficha" onClick={pedirCierre}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <div className="ficha__scroll" data-lenis-prevent>
          <FichaContenido key={p.id} p={p} />
        </div>
      </div>
    </div>,
    document.body,
  )
}
