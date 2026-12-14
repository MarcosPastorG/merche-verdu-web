import { foto, idsProducto } from '../lib/fotos'
import { productos, type Producto } from './products'

const DISPONIBILIDAD: Record<Producto['availability'], string> = {
  'En stock': 'https://schema.org/InStock',
  'Bajo pedido': 'https://schema.org/BackOrder',
  Agotado: 'https://schema.org/OutOfStock',
}

/** Datos estructurados schema.org de los productos (se generan del catálogo: al cambiar los datos, cambian ellos). */
export function productosJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': productos.map((p) => ({
      '@type': 'Product',
      sku: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      ...(idsProducto(p.slug).length ? { image: idsProducto(p.slug).map((id) => new URL(Object.values(foto(id)!.srcs).at(-1)!, location.origin).href) } : {}),
      offers: {
        '@type': 'Offer',
        price: p.price.toFixed(2),
        priceCurrency: 'EUR',
        availability: DISPONIBILIDAD[p.availability],
      },
    })),
  }
}
