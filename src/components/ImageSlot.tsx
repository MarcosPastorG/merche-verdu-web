import { useState, type CSSProperties } from 'react'
import { ScrollTrigger } from '../gsap'
import { foco, foto } from '../lib/fotos'

interface Props {
  /** Id del hueco (nombre de archivo sin extensión, ver FOTOS.md). Sin foto para ese id, se muestra el placeholder. */
  id?: string
  /** Ruta suelta, por compatibilidad: sin srcset ni blur. */
  src?: string
  alt?: string
  shape?: 'arco' | 'ovalo' | 'cuadro'
  tone?: 'rosa' | 'salvia' | 'bronce'
  /** CSS aspect-ratio, p. ej. "3 / 4". */
  ratio?: string
  /** Atributo sizes de la foto: ancho que ocupa en pantalla. */
  sizes?: string
  /** Solo la imagen principal de la portada: carga ya y con prioridad. */
  eager?: boolean
  className?: string
}

// Las fotos reservan su hueco (aspect-ratio), así que cargar no mueve nada; aun así se recalculan los
// ScrollTrigger (una vez, juntando varias cargas), salvo en diálogos, que tienen la página bloqueada.
let pendiente: number | undefined
function refrescar(el: Element) {
  if (el.closest('.ficha, .cajon, .aviso')) return
  clearTimeout(pendiente)
  pendiente = window.setTimeout(() => ScrollTrigger.refresh(), 200)
}

export default function ImageSlot({
  id,
  src,
  alt = '',
  shape = 'arco',
  tone = 'rosa',
  ratio = '3 / 4',
  sizes,
  eager = false,
  className = '',
}: Props) {
  const f = foto(id)
  const clave = f ? id : src
  const [fallo, setFallo] = useState<string>()
  const [lista, setLista] = useState<string>()
  const style = { aspectRatio: ratio } as CSSProperties
  const entradas = f ? Object.entries(f.srcs) : []
  // Sin foto real, width/height = proporción del hueco: el navegador reserva el espacio antes de cargarla.
  const [w, h] = f ? [f.width, f.height] : ratio.split('/').map((n) => Number(n) * 200)
  const url = f ? entradas[Math.min(1, entradas.length - 1)][1] : src

  return (
    <div className={`slot slot--${shape} slot--${tone} ${className}`} style={style}>
      {url && fallo !== clave ? (
        <>
          {f && <span className="slot__blur" style={{ backgroundImage: `url(${f.blur})` }} aria-hidden="true" />}
          <img
            ref={(el) => {
              if (el?.complete && el.naturalWidth && lista !== clave) setLista(clave) // ya estaba en caché
            }}
            className={`slot__foto${lista === clave ? ' is-cargada' : ''}`}
            src={url}
            srcSet={f ? entradas.map(([a, u]) => `${u} ${a}w`).join(', ') : undefined}
            sizes={f ? sizes : undefined}
            alt={alt}
            width={w}
            height={h}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding="async"
            style={id && foco[id] ? { objectPosition: foco[id] } : undefined}
            onLoad={(e) => {
              setLista(clave)
              refrescar(e.currentTarget)
            }}
            onError={() => setFallo(clave)}
          />
        </>
      ) : (
        <svg className="slot__blob" viewBox="0 0 200 200" aria-hidden="true">
          <path d="M44 126c-14-30 4-70 40-80s72 8 78 40-18 70-54 76-50-6-64-36z" />
        </svg>
      )}
    </div>
  )
}
