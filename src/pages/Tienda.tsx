import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom'
import ImageSlot from '../components/ImageSlot'
import type { PaginaCtx } from '../components/Layout'
import { Flip, gsap, ScrollTrigger, SplitText, useGSAP } from '../gsap'
import Ficha from '../shop/Ficha'
import { productosJsonLd } from '../shop/jsonld'
import ProductCard from '../shop/ProductCard'
import { categorias, productos, type Categoria } from '../shop/products'

type Orden = 'destacados' | 'precio-asc' | 'precio-desc'
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const CLAVE_FILTROS = 'merche-filtros'
const ORDENES: Orden[] = ['destacados', 'precio-asc', 'precio-desc']
/** Filtros de la última visita a la tienda (se pierden al cerrar la pestaña). */
function filtrosGuardados(): { categoria: Categoria | null; busqueda: string; orden: Orden } {
  try {
    const f = JSON.parse(sessionStorage.getItem(CLAVE_FILTROS) ?? '{}')
    return {
      categoria: categorias.includes(f.categoria) ? f.categoria : null,
      busqueda: typeof f.busqueda === 'string' ? f.busqueda : '',
      orden: ORDENES.includes(f.orden) ? f.orden : 'destacados',
    }
  } catch {
    return { categoria: null, busqueda: '', orden: 'destacados' }
  }
}
const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export default function Tienda() {
  const { listo } = useOutletContext<PaginaCtx>()
  const { hash, state } = useLocation()
  const navigate = useNavigate()
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLUListElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const entradas = useRef<ScrollTrigger[]>([])

  const [inicial] = useState(filtrosGuardados)
  const [categoria, setCategoria] = useState<Categoria | null>(inicial.categoria)
  const [busqueda, setBusqueda] = useState(inicial.busqueda)
  const [orden, setOrden] = useState<Orden>(inicial.orden)
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_FILTROS, JSON.stringify({ categoria, busqueda, orden }))
    } catch {
      /* sin sessionStorage: no se recuerdan */
    }
  }, [categoria, busqueda, orden])

  const cards = () => gsap.utils.toArray<HTMLElement>('.pcard', grid.current)
  /** Guarda dónde está cada tarjeta ANTES del cambio de estado; el efecto de abajo las anima hasta su nuevo sitio. */
  const cambiar = (aplicar: () => void) => {
    if (!reduce) {
      entradas.current.forEach((t) => t.kill()) // lo que aún no había entrado ya no esperará al scroll
      entradas.current = []
      gsap.set(cards(), { clearProps: 'opacity,visibility,transform' })
      flip.current = Flip.getState(cards())
    }
    aplicar()
  }

  // Hero: título por líneas con máscara; arranca cuando la cortina de la intro sube.
  useGSAP(
    () => {
      if (!listo) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        let hecho = false
        SplitText.create('.tienda-hero h1', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) => {
            if (hecho) return // un re-split por resize no repite la entrada
            return gsap.from(self.lines, { yPercent: 110, duration: 1.2, stagger: 0.12, ease: 'power4.out', onComplete: () => { hecho = true } })
          },
        })
        gsap.from('.tienda-hero .eyebrow, .tienda-hero .lead', { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.15, delay: 0.3, ease: 'power3.out' })
        gsap.from('.tienda-hero__arco', { y: 70, autoAlpha: 0, duration: 1.3, stagger: 0.18, ease: 'power4.out' })
        const st = { trigger: '.tienda-hero', start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('.tienda-hero__arco:nth-child(1)', { yPercent: -8, ease: 'none', scrollTrigger: st })
        gsap.to('.tienda-hero__arco:nth-child(2)', { yPercent: 6, ease: 'none', scrollTrigger: st })
      })
    },
    { scope: root, dependencies: [listo] },
  )

  // Entrada escalonada de las tarjetas según aparecen al hacer scroll.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const els = cards()
        gsap.set(els, { autoAlpha: 0, y: 48 })
        entradas.current = ScrollTrigger.batch(els, {
          start: 'top 92%',
          once: true,
          onEnter: (lote) =>
            gsap.to(lote, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', overwrite: true, clearProps: 'opacity,visibility,transform' }),
        })
      })
    },
    { scope: grid },
  )

  // Reordenar/filtrar: Flip lleva cada tarjeta de su sitio anterior al nuevo.
  useGSAP(
    () => {
      const antes = flip.current
      if (!antes) return
      flip.current = null
      Flip.from(antes, {
        duration: 0.8,
        ease: 'power3.inOut',
        absolute: true,
        stagger: 0.03,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.6, delay: 0.25, ease: 'power3.out', clearProps: 'opacity,visibility,transform' }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.9, duration: 0.4, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      })
    },
    { scope: grid, dependencies: [categoria, busqueda, orden] },
  )

  // La ficha vive en la URL: /tienda#slug. Atrás la cierra; si se entró directo con el enlace, se quita el hash.
  const abierto = productos.find((p) => p.slug === decodeURIComponent(hash.slice(1))) ?? null
  const cerrarFicha = () =>
    (state as { ficha?: boolean } | null)?.ficha ? navigate(-1) : navigate({ pathname: '/tienda' }, { replace: true })

  const q = norm(busqueda.trim())
  const visibles = new Set(
    productos
      .filter((p) => (!categoria || p.category === categoria) && (!q || norm(`${p.name} ${p.short} ${p.category}`).includes(q)))
      .map((p) => p.id),
  )
  const lista = [...productos].sort((a, b) =>
    orden === 'precio-asc' ? a.price - b.price : orden === 'precio-desc' ? b.price - a.price : 0,
  )
  const filtrado = categoria !== null || q !== ''
  const limpiar = () => cambiar(() => { setCategoria(null); setBusqueda('') })

  return (
    <div ref={root}>
      <section className="tienda-hero">
        <div className="container tienda-hero__grid">
          <div>
            <p className="eyebrow">La tienda</p>
            <h1>
              Belleza para <em>llevar a casa.</em>
            </h1>
            <p className="lead">Una pequeña selección para cuidarte también cuando no estás en el centro.</p>
          </div>
          <div className="tienda-hero__arcos" aria-hidden="true">
            <div className="tienda-hero__arco"><ImageSlot id="tienda-1" ratio="3 / 4" tone="rosa" sizes="220px" /></div>
            <div className="tienda-hero__arco"><ImageSlot id="tienda-2" ratio="3 / 4" tone="salvia" sizes="220px" /></div>
          </div>
        </div>
      </section>

      <section className="catalogo" aria-labelledby="catalogo-t">
        <h2 id="catalogo-t" className="sr-only">Catálogo</h2>
        <div className="catalogo__barra">
          <div className="container catalogo__controles">
            <div className="chips" role="group" aria-label="Categorías">
              <button type="button" className="chip" aria-pressed={categoria === null} onClick={() => cambiar(() => setCategoria(null))}>
                Todo
              </button>
              {categorias.map((c) => (
                <button key={c} type="button" className="chip" aria-pressed={categoria === c} onClick={() => cambiar(() => setCategoria(c))}>
                  {c}
                </button>
              ))}
            </div>
            <div className="catalogo__herramientas">
              <label className="campo campo--buscar">
                <span className="sr-only">Buscar productos</span>
                <input
                  type="search"
                  placeholder="Buscar"
                  value={busqueda}
                  onChange={(e) => cambiar(() => setBusqueda(e.target.value))}
                  autoComplete="off"
                />
              </label>
              <label className="campo">
                <span className="sr-only">Ordenar por</span>
                <select value={orden} onChange={(e) => cambiar(() => setOrden(e.target.value as Orden))}>
                  <option value="destacados">Destacados</option>
                  <option value="precio-asc">Precio: de menor a mayor</option>
                  <option value="precio-desc">Precio: de mayor a menor</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="container">
          <p className="catalogo__cuenta" role="status">
            {visibles.size === 1 ? '1 producto' : `${visibles.size} productos`}
          </p>
          {visibles.size === 0 && (
            <div className="catalogo__vacio">
              <h3>No hemos encontrado nada</h3>
              <p>Prueba con otra palabra o quita los filtros.</p>
              <button type="button" className="btn btn--ghost" onClick={limpiar}>Quitar filtros</button>
            </div>
          )}
          <ul ref={grid} className="rejilla" role="list">
            {lista.map((p) => (
              <ProductCard key={p.id} producto={p} oculto={!visibles.has(p.id)} />
            ))}
          </ul>
          {filtrado && visibles.size > 0 && (
            <p className="catalogo__quitar"><button type="button" className="enlace" onClick={limpiar}>Quitar filtros</button></p>
          )}
        </div>
      </section>
      <Ficha producto={abierto} onCerrar={cerrarFicha} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productosJsonLd()).replace(/</g, '\\u003c') }} />
    </div>
  )
}
