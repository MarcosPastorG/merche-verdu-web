import { useRef } from 'react'
import ImageSlot from '../components/ImageSlot'
import { altTratamiento } from '../alts'
import { gsap, useGSAP } from '../gsap'
import { servicios } from '../data'

const tonos = ['rosa', 'salvia', 'bronce'] as const

export default function Servicios() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      // Escritorio: pin + scroll horizontal. Móvil / movimiento reducido: carrusel nativo con snap (solo CSS).
      mm.add('(min-width: 56rem) and (prefers-reduced-motion: no-preference)', () => {
        const sec = root.current!
        const pista = sec.querySelector<HTMLElement>('.trat__pista')!
        if (!pista.children.length) return
        sec.classList.add('trat--pin')
        pista.removeAttribute('tabindex') // aquí no scrollea por sí misma

        // Sin `pin` de GSAP (su salto a position:fixed cuenta como CLS): la sección mide 100svh + recorrido y el
        // marco interior queda en `position: sticky`; el scroll vertical solo mueve la pista en horizontal.
        const recorrido = () => Math.max(0, pista.scrollWidth - document.documentElement.clientWidth)
        const medir = () => sec.style.setProperty('--recorrido', `${recorrido()}px`)
        medir()
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: sec,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1,
              invalidateOnRefresh: true,
              onRefreshInit: medir,
            },
          })
          .to(pista, { x: () => -recorrido() })
          .to('.trat__barra', { scaleX: 1 }, 0)

        return () => {
          sec.classList.remove('trat--pin')
          sec.style.removeProperty('--recorrido')
          pista.setAttribute('tabindex', '0')
        }
      })
    },
    { scope: root },
  )

  return (
    <section id="servicios" ref={root} className="section section--rosa trat">
      <div className="trat__marco">
      <div className="container trat__cabecera">
        <p className="eyebrow">Tratamientos</p>
        <h2>Cuidados a tu medida</h2>
        <div className="trat__progreso" aria-hidden="true"><i className="trat__barra" /></div>
      </div>
      {servicios.length === 0 ? (
        <p className="container lead">Muy pronto aquí, la carta de tratamientos.</p>
      ) : (
        <ul className="trat__pista" role="list" tabIndex={0} aria-label="Tratamientos">
          {servicios.map((s, i) => (
            <li key={s.id} className="trat__card">
              <ImageSlot id={`tratamiento-${s.id}`} alt={altTratamiento(s.nombre)} tone={tonos[i % tonos.length]} ratio="4 / 5" sizes="(min-width: 30rem) 20rem, 72vw" />
              <h3>{s.nombre}</h3>
              <p>{s.descripcion}</p>
              {s.precio && <p className="trat__precio">{s.precio}</p>}
            </li>
          ))}
        </ul>
      )}
      </div>
    </section>
  )
}
