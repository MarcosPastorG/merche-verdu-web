import { createContext, use } from 'react'
import { productos } from './products'

export const MAX_CANTIDAD = 10
export const CLAVE_STORAGE = 'merche-carrito'

export interface Linea { id: string; variante?: string; cantidad: number }
/** La misma referencia con otra variante es otra línea. */
export const claveLinea = (l: Pick<Linea, 'id' | 'variante'>) => (l.variante ? `${l.id}::${l.variante}` : l.id)

export type Accion =
  | { tipo: 'añadir'; id: string; cantidad: number; variante?: string }
  | { tipo: 'cantidad'; clave: string; cantidad: number }
  | { tipo: 'quitar'; clave: string }
  | { tipo: 'vaciar' }
  | { tipo: 'reemplazar'; lineas: Linea[] }

const acotar = (n: number) => Math.max(1, Math.min(MAX_CANTIDAD, Math.floor(n)))

export function reducer(lineas: Linea[], a: Accion): Linea[] {
  switch (a.tipo) {
    case 'añadir': {
      const nueva = { id: a.id, variante: a.variante, cantidad: a.cantidad }
      const k = claveLinea(nueva)
      return lineas.some((l) => claveLinea(l) === k)
        ? lineas.map((l) => (claveLinea(l) === k ? { ...l, cantidad: acotar(l.cantidad + a.cantidad) } : l))
        : [...lineas, { ...nueva, cantidad: acotar(a.cantidad) }]
    }
    case 'cantidad':
      return lineas.map((l) => (claveLinea(l) === a.clave ? { ...l, cantidad: acotar(a.cantidad) } : l))
    case 'quitar':
      return lineas.filter((l) => claveLinea(l) !== a.clave)
    case 'vaciar':
      return []
    case 'reemplazar':
      return a.lineas
  }
}

/** Lee el carrito guardado descartando lo que ya no existe en el catálogo (o está agotado). */
export function cargar(): Linea[] {
  try {
    const crudo: unknown = JSON.parse(localStorage.getItem(CLAVE_STORAGE) ?? '[]')
    if (!Array.isArray(crudo)) return []
    return crudo.flatMap((l: Partial<Linea>) => {
      const p = productos.find((x) => x.id === l.id)
      if (!p || p.availability === 'Agotado' || typeof l.cantidad !== 'number') return []
      const variante = p.variants ? (p.variants.options.includes(l.variante ?? '') ? l.variante : undefined) : undefined
      if (p.variants && !variante) return []
      return [{ id: p.id, variante, cantidad: acotar(l.cantidad) }]
    })
  } catch {
    return []
  }
}

export function guardar(lineas: Linea[]) {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(lineas))
  } catch {
    /* almacenamiento no disponible (modo privado): el carrito vive solo en memoria */
  }
}

export interface Cart {
  lineas: Linea[]
  unidades: number
  /** 'tope' = ya había el máximo por línea y no se añadió nada. */
  añadir: (id: string, cantidad?: number, variante?: string) => 'ok' | 'tope'
  cambiar: (clave: string, cantidad: number) => void
  quitar: (clave: string) => void
  vaciar: () => void
  /** Cajón lateral. */
  abierto: boolean
  abrir: () => void
  /** `sinAtras`: se cierra porque se va a navegar a otra página (no deshacer la entrada del historial). */
  cerrar: (sinAtras?: boolean) => void
  /** Último producto añadido: alimenta el aviso "Añadido al carrito". */
  aviso: { n: number; nombre: string; tope?: boolean } | null
}

export const Ctx = createContext<Cart | null>(null)

export function useCart() {
  const c = use(Ctx)
  if (!c) throw new Error('useCart fuera de CartProvider')
  return c
}
