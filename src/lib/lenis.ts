import Lenis from 'lenis'
import { gsap, ScrollTrigger } from '../gsap'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Con movimiento reducido no hay smooth scroll: misma interfaz, pero el scroll es el nativo del navegador. */
const nativo = {
  stop() {},
  start() {},
  resize() {},
  raf() {},
  on() {},
  off() {},
  scrollTo(destino: number | HTMLElement) {
    if (typeof destino === 'number') window.scrollTo(0, destino)
    else destino.scrollIntoView() // respeta scroll-padding-top (altura de la navbar)
  },
}

// Instancia única: la intro la para/arranca y Layout la conecta a GSAP.
export const lenis: Lenis = reduce
  ? (nativo as unknown as Lenis)
  : new Lenis({
      anchors: true, // respeta el scroll-padding-top de CSS (altura de la navbar)
    })

/** Para enlaces `/ruta#hash` que no son anclas (p. ej. /tienda#slug abre una ficha): evita que Lenis busque ese id. */
export const noAncla = (e: { nativeEvent: Event }) => e.nativeEvent.stopPropagation()

/** Lenis manda el scroll a ScrollTrigger y el ticker de GSAP mueve a Lenis. */
export function conectarLenis() {
  if (reduce) return
  const tick = (t: number) => lenis.raf(t * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    lenis.off('scroll', ScrollTrigger.update)
    gsap.ticker.remove(tick)
  }
}

if (import.meta.hot && !reduce) import.meta.hot.dispose(() => lenis.destroy())
