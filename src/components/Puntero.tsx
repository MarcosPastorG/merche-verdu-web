import { useRef } from 'react'
import { gsap, useGSAP } from '../gsap'

/**
 * Cursor personalizado + botones magnéticos ([data-magnetic]).
 * Solo con ratón (hover real y puntero fino) y sin movimiento reducido; en táctil no hace nada.
 */
export default function Puntero() {
  const punto = useRef<HTMLDivElement>(null)
  const aro = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const html = document.documentElement
      const p = punto.current!
      const a = aro.current!
      html.classList.add('has-cursor')
      gsap.set([p, a], { xPercent: -50, yPercent: -50 })

      const pX = gsap.quickTo(p, 'x', { duration: 0.12, ease: 'power3' })
      const pY = gsap.quickTo(p, 'y', { duration: 0.12, ease: 'power3' })
      const aX = gsap.quickTo(a, 'x', { duration: 0.45, ease: 'power3' })
      const aY = gsap.quickTo(a, 'y', { duration: 0.45, ease: 'power3' })

      const onMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return
        if (!html.classList.contains('cursor-on')) {
          gsap.set([p, a], { x: e.clientX, y: e.clientY }) // sin vuelo desde (0,0)
          html.classList.add('cursor-on')
        }
        pX(e.clientX); pY(e.clientY); aX(e.clientX); aY(e.clientY)

        // Imán por delegación: los [data-magnetic] cambian con cada ruta, así que no se buscan de antemano.
        const el = (e.target as Element).closest<HTMLElement>('[data-magnetic]')
        if (el !== iman) { soltar(); iman = el }
        if (el) {
          const [x, y] = quick(el)
          const r = el.getBoundingClientRect()
          x((e.clientX - r.left - r.width / 2) * 0.3)
          y((e.clientY - r.top - r.height / 2) * 0.3)
        }
      }
      const quicks = new WeakMap<HTMLElement, [gsap.QuickToFunc, gsap.QuickToFunc]>()
      const quick = (el: HTMLElement) => {
        if (!quicks.has(el)) quicks.set(el, [gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }), gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' })])
        return quicks.get(el)!
      }
      let iman: HTMLElement | null = null
      const soltar = () => {
        if (!iman) return
        const [x, y] = quick(iman)
        x(0); y(0)
        iman = null
      }
      const onOver = (e: PointerEvent) =>
        a.classList.toggle('is-hover', !!(e.target as Element).closest('a, button, [data-magnetic]'))
      const onLeave = () => { html.classList.remove('cursor-on'); soltar() }

      document.addEventListener('pointermove', onMove)
      document.addEventListener('pointerover', onOver)
      html.addEventListener('pointerleave', onLeave)

      return () => {
        document.removeEventListener('pointermove', onMove)
        document.removeEventListener('pointerover', onOver)
        html.removeEventListener('pointerleave', onLeave)
        if (iman) gsap.set(iman, { clearProps: 'x,y' })
        html.classList.remove('has-cursor', 'cursor-on')
      }
    })
  })

  return (
    <div className="cursor" aria-hidden="true">
      <div ref={aro} className="cursor__aro"><i /></div>
      <div ref={punto} className="cursor__punto" />
    </div>
  )
}
