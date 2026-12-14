import { useEffect, useRef } from 'react'
import ImageSlot from '../components/ImageSlot'
import Sello from '../components/Sello'
import { gsap, SplitText, useGSAP } from '../gsap'
import { negocio, whatsappProps } from '../data'
import { alts } from '../alts'

export default function Hero({ listo }: { listo: boolean }) {
  const root = useRef<HTMLElement>(null)
  const listoRef = useRef(listo)
  const entrar = useRef<(() => void) | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Todo nace pausado y arranca cuando la cortina empieza a subir.
        const pausado = !listoRef.current
        const tl = gsap.timeline({ paused: pausado, defaults: { ease: 'power3.out' } })
        tl.from('.hero__eyebrow', { y: 20, autoAlpha: 0, duration: 0.8 }, 0.1)
          .from('.hero__lead', { y: 24, autoAlpha: 0, duration: 0.9 }, 0.5)
          .from('.hero__cta', { y: 24, autoAlpha: 0, duration: 0.9 }, 0.65)
          .from('.hero__fondo', { autoAlpha: 0, duration: 1.6, ease: 'power2.out' }, 0)
          .from('.sello', { scale: 0, rotation: -90, autoAlpha: 0, duration: 1, ease: 'back.out(1.4)' }, 0.9)

        let titulo: gsap.core.Tween | undefined
        let hecho = false
        SplitText.create('.hero h1', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) => {
            if (hecho) return // un re-split por resize no debe repetir la entrada
            titulo = gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.2,
              stagger: 0.12,
              ease: 'power4.out',
              paused: !listoRef.current,
              onComplete: () => { hecho = true },
            })
            return titulo
          },
        })
        entrar.current = () => { tl.play(); titulo?.play() }

        gsap.to('.sello__texto', { rotation: 360, duration: 24, ease: 'none', repeat: -1 })

        return () => { entrar.current = null }
      })
      // Parallax: la foto de fondo baja más despacio que el texto. Solo en pantallas grandes: en móvil, con el scroll táctil, va a tirones.
      mm.add('(min-width: 56rem) and (prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero__fondo', { yPercent: 5, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      })
    },
    { scope: root },
  )

  useEffect(() => {
    listoRef.current = listo
    if (listo) entrar.current?.()
  }, [listo])

  return (
    <section id="top" ref={root} className="hero">
      {/* TODO: foto temporal de stock; sustituir por una foto real del centro (ver FOTOS.md) */}
      <div className="hero__fondo">
        <ImageSlot id="hero" alt={alts.hero} ratio="3 / 2" eager sizes="100vw" />
      </div>
      <div className="container hero__grid">
        <div className="hero__text">
          <p className="eyebrow hero__eyebrow">Centro de estética · {negocio.ciudad}</p>
          <h1>
            Belleza que se siente <em>en calma.</em>
          </h1>
          <p className="lead hero__lead">
            Un espacio cálido en {negocio.ciudad} para cuidarte con tiempo y con cariño.
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary" data-magnetic {...whatsappProps()}>
              Reservar cita
            </a>
            <a className="btn btn--ghost" data-magnetic href="#servicios">Ver tratamientos</a>
          </div>
        </div>
      </div>
      <Sello />
    </section>
  )
}
