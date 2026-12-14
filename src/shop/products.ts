// TODO: datos de ejemplo, sustituir por los reales
// Nombres, precios, textos y opciones de abajo son INVENTADOS solo para maquetar la tienda: ninguno es un producto real
// de Merche Verdú. Los textos son genéricos a propósito (sin ingredientes ni efectos): no publicar sin cambiarlos.
// Fotos: se enlazan solas por nombre de archivo (producto-<slug>-N, ver FOTOS.md); sin foto, se ve el placeholder.

export const categorias = ['Cuidado facial', 'Cuidado corporal', 'Manicura', 'Maquillaje', 'Bonos regalo'] as const
export type Categoria = (typeof categorias)[number]

export interface Producto {
  id: string
  slug: string
  name: string
  category: Categoria
  /** Euros, IVA incluido. */
  price: number
  oldPrice?: number
  /** Frase corta para la tarjeta. */
  short: string
  description: string
  features: string[]
  specs: Record<string, string>
  /** Opción a elegir: tamaño o tono. */
  variants?: { label: string; options: string[] }
  availability: 'En stock' | 'Bajo pedido' | 'Agotado'
  badge?: 'Novedad' | 'Más vendido'
}

// El orden de esta lista es el orden "Destacados".
export const productos: Producto[] = [
  {
    id: 'serum-facial',
    slug: 'serum-facial',
    name: 'Sérum facial',
    category: 'Cuidado facial',
    price: 29.9, // TODO: precio de ejemplo
    short: 'Para tu rutina facial.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    availability: 'En stock',
    badge: 'Más vendido',
  },
  {
    id: 'crema-facial',
    slug: 'crema-facial',
    name: 'Crema facial',
    category: 'Cuidado facial',
    price: 32, // TODO: precio de ejemplo
    oldPrice: 38, // TODO: precio de ejemplo
    short: 'Para tu rutina facial.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    availability: 'En stock',
  },
  {
    id: 'aceite-corporal',
    slug: 'aceite-corporal',
    name: 'Aceite corporal',
    category: 'Cuidado corporal',
    price: 24, // TODO: precio de ejemplo
    short: 'Para tu rutina corporal.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    variants: { label: 'Tamaño', options: ['Pequeño', 'Grande'] }, // TODO: opciones de ejemplo
    availability: 'En stock',
    badge: 'Novedad',
  },
  {
    id: 'exfoliante-corporal',
    slug: 'exfoliante-corporal',
    name: 'Exfoliante corporal',
    category: 'Cuidado corporal',
    price: 19.5, // TODO: precio de ejemplo
    short: 'Para tu rutina corporal.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    availability: 'En stock',
  },
  {
    id: 'aceite-cuticulas',
    slug: 'aceite-cuticulas',
    name: 'Aceite de cutículas',
    category: 'Manicura',
    price: 9.9, // TODO: precio de ejemplo
    short: 'Para tus manos y uñas.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    availability: 'En stock',
    badge: 'Más vendido',
  },
  {
    id: 'esmalte-unas',
    slug: 'esmalte-unas',
    name: 'Esmalte de uñas',
    category: 'Manicura',
    price: 11.5, // TODO: precio de ejemplo
    short: 'Para tus manos y uñas.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    variants: { label: 'Tono', options: ['Nude', 'Beige', 'Rosa antiguo', 'Burdeos'] }, // TODO: opciones de ejemplo
    availability: 'En stock',
  },
  {
    id: 'labial',
    slug: 'labial',
    name: 'Labial',
    category: 'Maquillaje',
    price: 17, // TODO: precio de ejemplo
    short: 'Para tu maquillaje.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    variants: { label: 'Tono', options: ['Rosa', 'Terracota', 'Ciruela'] }, // TODO: opciones de ejemplo
    availability: 'Bajo pedido',
    badge: 'Novedad',
  },
  {
    id: 'rubor-crema',
    slug: 'rubor-crema',
    name: 'Rubor en crema',
    category: 'Maquillaje',
    price: 18.5, // TODO: precio de ejemplo
    short: 'Para tu maquillaje.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Formato: 'Por confirmar', Contenido: 'Por confirmar', Uso: 'Por confirmar' }, // TODO
    variants: { label: 'Tono', options: ['Melocotón', 'Rosa palo'] }, // TODO: opciones de ejemplo
    availability: 'Agotado',
  },
  {
    id: 'bono-regalo-30',
    slug: 'bono-regalo-30',
    name: 'Bono regalo 30 €',
    category: 'Bonos regalo',
    price: 30, // TODO: precio de ejemplo
    short: 'Un detalle para regalar.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Importe: '30 €', Validez: 'Por confirmar', Entrega: 'Por confirmar' }, // TODO
    availability: 'Bajo pedido',
  },
  {
    id: 'bono-regalo-50',
    slug: 'bono-regalo-50',
    name: 'Bono regalo 50 €',
    category: 'Bonos regalo',
    price: 50, // TODO: precio de ejemplo
    short: 'Un detalle para regalar.', // TODO: texto de ejemplo
    description: 'Texto de ejemplo: aquí irá la descripción de este producto.', // TODO: texto de ejemplo
    features: ['Característica del producto (por confirmar)', 'Otra característica (por confirmar)'], // TODO
    specs: { Importe: '50 €', Validez: 'Por confirmar', Entrega: 'Por confirmar' }, // TODO
    availability: 'Bajo pedido',
  },
]

const tonos = ['rosa', 'salvia', 'bronce'] as const
export const tonoDe = (p: Producto) => tonos[productos.indexOf(p) % tonos.length]

const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
export const formatoPrecio = (n: number) => eur.format(n)
