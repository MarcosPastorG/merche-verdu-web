import { useRef } from 'react'
import ImageSlot from '../components/ImageSlot'
import { gsap, useGSAP } from '../gsap'
import { NUM_FOTOS_ESPACIO } from '../data'
import { alts } from '../alts'

const tonos = ['rosa', 'salvia', 'bronce'] as const
const ratios = ['3 / 4', '4 / 5', '3 / 4']

export default function Espacio() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      // Escritorio: el clip-path se abre de abajo arriba y la foto se mueve (parallax) dentro del arco.
      mm.add('(min-width: 56rem) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.espacio__item').forEach((item) => {
          gsap.fromTo(
            item,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.4,
              ease: 'power4.inOut',
              clearProps: 'clipPath',
              scrollTrigger: { trigger: item, start: 'top 85%', once: true },
            },
          )
          const interior = item.querySelector('.slot > img, .slot__blob')
          if (interior)
            gsap.fromTo(
              interior,
              { yPercent: -6, scale: 1.15 },
              {
                yPercent: 6,
                scale: 1.15,
                ease: 'none',
                scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true },
              },
            )
        })
      })
      // Móvil: solo fundido y subida (opacidad + transform): animar clip-path o hacer parallax con scroll táctil va a tirones.
      mm.add('(max-width: 55.99rem) and (prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.espacio__item').forEach((item) => {
          gsap.from(item, {
            autoAlpha: 0,
            y: 40,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: { trigger: item, start: 'top 90%', once: true },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="centro" ref={root} className="section">
      <div className="container">
        <p className="eyebrow">El centro</p>
        <h2>Entra y respira</h2>
        {/* TODO: sustituir por fotos reales del centro (las actuales son de ambiente, temporales) */}
        <div className="espacio__grid">
          {Array.from({ length: NUM_FOTOS_ESPACIO }, (_, i) => {
            const id = `espacio-${i + 1}` as keyof typeof alts
            return (
              <div key={id} className="espacio__item">
                <ImageSlot id={id} alt={alts[id]} tone={tonos[i % tonos.length]} ratio={ratios[i % ratios.length]} sizes="(min-width: 48rem) 400px, 22rem" />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
