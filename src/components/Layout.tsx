import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ScrollTrigger } from '../gsap'
import { conectarLenis, lenis } from '../lib/lenis'
import CartAviso from '../shop/CartAviso'
import CartDrawer from '../shop/CartDrawer'
import Footer from './Footer'
import Intro from './Intro'
import Navbar from './Navbar'
import Puntero from './Puntero'

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const marca = 'Merche Verdú'
const meta = (sel: string) => document.head.querySelector<HTMLMetaElement>(sel)
const portada = { titulo: document.title, descripcion: meta('meta[name=description]')?.content ?? '' }
const paginas: Record<string, { titulo: string; descripcion: string }> = {
  '/': portada,
  '/tienda': {
    titulo: `Tienda · ${marca}`,
    descripcion: `Tienda de ${marca} en Novelda: cuidado facial, cuidado corporal, manicura, maquillaje y bonos regalo. Pide por WhatsApp.`, // TODO: revisar cuando haya productos reales
  },
}
const CLAVE_INTRO = 'merche-intro-vista'
const introVista = () => {
  try {
    return sessionStorage.getItem(CLAVE_INTRO) === '1'
  } catch {
    return false // sin sessionStorage (modo privado): se ve siempre
  }
}
const noEncontrada = { titulo: `Página no encontrada · ${marca}`, descripcion: portada.descripcion }

/** Título, descripción y Open Graph de la ruta actual (la web es una SPA: el HTML base es el de la portada). */
function ponerMeta({ titulo, descripcion }: { titulo: string; descripcion: string }, indexar: boolean) {
  document.title = titulo
  meta('meta[name=description]')?.setAttribute('content', descripcion)
  meta('meta[property="og:title"]')?.setAttribute('content', titulo)
  meta('meta[property="og:description"]')?.setAttribute('content', descripcion)
  meta('meta[name=robots]')?.remove()
  if (!indexar) document.head.insertAdjacentHTML('beforeend', '<meta name="robots" content="noindex" />')
}

export interface PaginaCtx { listo: boolean }

/** Marco común de todas las rutas. Vive mientras dura la visita: la intro y Lenis no se reinician al navegar. */
export default function Layout() {
  // La intro sale una vez por sesión (no al recargar ni al volver a la portada). Con movimiento reducido, nunca.
  const [listo, setListo] = useState(() => reduce || introVista())
  const [introHecha, setIntroHecha] = useState(listo)
  const { pathname, hash } = useLocation()
  const rutaPrevia = useRef<string | null>(null)

  useEffect(conectarLenis, [])
  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_INTRO, '1')
    } catch {
      /* ver introVista */
    }
    history.scrollRestoration = 'manual' // el scroll lo decidimos nosotros (abajo)
    // Las fuentes cambian la altura del texto: recalcular posiciones de pin/scrub cuando carguen.
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  // Cada navegación: recalcular triggers de la página nueva y colocar el scroll (ancla o arriba).
  useEffect(() => {
    // Fuera de la portada el hash no es un ancla (p. ej. /tienda#slug abre una ficha): no tocar el scroll.
    const cambioRuta = rutaPrevia.current !== pathname
    rutaPrevia.current = pathname
    if (!cambioRuta && pathname !== '/') return
    if (!cambioRuta && lenis.isScrolling) return // ancla de la portada: Lenis ya la está animando
    ScrollTrigger.refresh()
    const destino = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    lenis.resize() // la altura de la página nueva aún no la conoce Lenis: sin esto limita el scroll a la anterior
    lenis.scrollTo(destino ?? 0, { immediate: true, force: true })
  }, [hash, pathname])

  useEffect(() => {
    ponerMeta(paginas[pathname] ?? noEncontrada, pathname in paginas)
  }, [pathname])

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          // Mueve el foco de verdad al contenido (un #main en la URL solo lo desplazaba) y sin ensuciar la URL.
          e.preventDefault()
          e.nativeEvent.stopPropagation()
          document.getElementById('main')?.focus()
        }}
      >
        Saltar al contenido
      </a>
      {!introHecha && <Intro onReveal={() => setListo(true)} onDone={() => setIntroHecha(true)} />}
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Outlet context={{ listo } satisfies PaginaCtx} />
      </main>
      <Footer />
      <CartDrawer />
      <CartAviso />
      <Puntero />
    </>
  )
}
