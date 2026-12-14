import { useRef } from 'react'
import { gsap, SplitText, useGSAP } from '../gsap'
import { lenis } from '../lib/lenis'
import { negocio } from '../data'

interface Props {
  /** La cortina empieza a subir: el hero puede entrar. */
  onReveal: () => void
  /** La cortina ya salió: se puede desmontar. */
  onDone: () => void
}

export default function Intro({ onReveal, onDone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const nombre = useRef<HTMLParagraphElement>(null)

  useGSAP(
    () => {
      lenis.stop()
      // El hueco reservado de la barra de scroll (scrollbar-gutter) toma el fondo de <html>:
      // lo pintamos de cortina y lo devolvemos a crema mientras ésta sube.
      const css = getComputedStyle(document.documentElement)
      const html = document.documentElement
      gsap.set(html, { backgroundColor: css.getPropertyValue('--ciruela').trim() })
      // autoSplit espera a que carguen las fuentes antes de partir el texto.
      SplitText.create(nombre.current!, {
        type: 'words,chars',
        mask: 'chars',
        autoSplit: true,
        onSplit: (self) =>
          gsap
            .timeline({ defaults: { ease: 'power4.out' } })
            .from(self.chars, { yPercent: 110, duration: 0.8, stagger: 0.045 })
            .add(onReveal, '+=0.45')
            .to(
              root.current,
              {
                yPercent: -100,
                duration: 0.9,
                ease: 'power4.inOut',
                onComplete: () => {
                  lenis.start()
                  onDone()
                },
              },
              '<',
            )
            .to(
              html,
              {
                backgroundColor: css.getPropertyValue('--crema').trim(),
                duration: 0.9,
                ease: 'power4.inOut',
                clearProps: 'backgroundColor',
              },
              '<',
            ),
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="intro" aria-hidden="true">
      <p ref={nombre} className="intro__nombre">{negocio.nombre}</p>
    </div>
  )
}
