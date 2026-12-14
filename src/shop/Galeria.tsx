import { useRef, useState, type PointerEvent } from 'react'
import ImageSlot from '../components/ImageSlot'
import { gsap } from '../gsap'
import { altProducto } from '../alts'
import { idsProducto } from '../lib/fotos'
import { tonoDe, type Producto } from './products'

const tonos = ['rosa', 'salvia', 'bronce'] as const
const MAX_ZOOM = 4

/**
 * Visor + miniaturas. Zoom: con ratón, lupa que sigue al cursor (CSS); en táctil, pellizco y arrastre (pointer events).
 * Fotos: las de producto-<slug>-N. Sin ninguna, tres ImageSlot de distinto tono.
 */
export default function Galeria({ producto: p }: { producto: Producto }) {
  const [i, setI] = useState(0)
  const [ampliada, setAmpliada] = useState(false)
  const visor = useRef<HTMLDivElement>(null)
  const hover = useRef<HTMLDivElement>(null)
  const pinza = useRef<HTMLDivElement>(null)
  const z = useRef({ s: 1, x: 0, y: 0 })
  const dedos = useRef(new Map<number, { x: number; y: number }>())
  const base = useRef({ d: 0, s: 1 })

  const t0 = tonos.indexOf(tonoDe(p))
  const ids = idsProducto(p.slug)
  const vistas = ids.length
    ? ids.map((id, n) => ({ id, n }))
    : [0, 1, 2].map((n) => ({ tone: tonos[(t0 + n) % 3], n }))

  const aplicar = () => {
    const { s } = z.current
    const maxX = ((s - 1) * pinza.current!.offsetWidth) / 2
    const maxY = ((s - 1) * pinza.current!.offsetHeight) / 2
    z.current.x = Math.max(-maxX, Math.min(maxX, z.current.x))
    z.current.y = Math.max(-maxY, Math.min(maxY, z.current.y))
    gsap.set(pinza.current, { scale: s, x: z.current.x, y: z.current.y })
  }
  const reiniciar = (animar = true) => {
    z.current = { s: 1, x: 0, y: 0 }
    visor.current!.style.touchAction = ''
    setAmpliada(false)
    if (animar) gsap.to(pinza.current, { scale: 1, x: 0, y: 0, duration: 0.4, ease: 'power3.out' })
    else gsap.set(pinza.current, { scale: 1, x: 0, y: 0 })
  }
  const elegir = (n: number) => {
    if (n === i) return
    reiniciar(false)
    setI(n)
    gsap.fromTo(hover.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' })
  }
  const distancia = () => {
    const [a, b] = [...dedos.current.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  const alBajar = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.current.size === 2) base.current = { d: distancia(), s: z.current.s }
  }
  const alMover = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') {
      const r = visor.current!.getBoundingClientRect()
      visor.current!.style.setProperty('--ox', `${((e.clientX - r.left) / r.width) * 100}%`)
      visor.current!.style.setProperty('--oy', `${((e.clientY - r.top) / r.height) * 100}%`)
      return
    }
    const prev = dedos.current.get(e.pointerId)
    if (!prev) return
    dedos.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (dedos.current.size === 2) {
      z.current.s = Math.max(1, Math.min(MAX_ZOOM, (base.current.s * distancia()) / base.current.d))
    } else if (z.current.s > 1) {
      z.current.x += e.clientX - prev.x
      z.current.y += e.clientY - prev.y
    }
    if (z.current.s > 1.05 && !ampliada) {
      visor.current!.style.touchAction = 'none' // ya ampliada: arrastrar mueve la foto en vez de hacer scroll
      setAmpliada(true)
    }
    aplicar()
  }
  const alSoltar = (e: PointerEvent) => {
    dedos.current.delete(e.pointerId)
    if (z.current.s < 1.05) reiniciar()
  }

  return (
    <div className="ficha__galeria">
      <div
        ref={visor}
        className="ficha__visor"
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
      >
        <div ref={hover} className="visor__lupa">
          <div ref={pinza} className="visor__pinza">
            <ImageSlot {...vistas[i]} alt={altProducto(p.name, i + 1)} shape="cuadro" ratio="4 / 5" sizes="(min-width: 56rem) 960px, 100vw" />
          </div>
        </div>
        {ampliada && (
          <button type="button" className="visor__reset btn btn--sm btn--primary" onClick={() => reiniciar()}>
            Reducir zoom
          </button>
        )}
      </div>
      <p className="visor__pista" aria-hidden="true">
        <span className="pista--raton">Pasa el cursor para ampliar</span>
        <span className="pista--tactil">Pellizca para ampliar</span>
      </p>
      {vistas.length > 1 && (
        <ul className="ficha__thumbs" role="list">
          {vistas.map((v, n) => (
            <li key={n}>
              <button
                type="button"
                className={`thumb thumb--${n}`}
                aria-label={`Ver imagen ${n + 1} de ${vistas.length}`}
                aria-current={n === i}
                onClick={() => elegir(n)}
              >
                <ImageSlot {...v} alt="" shape="arco" ratio="4 / 5" sizes="64px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
