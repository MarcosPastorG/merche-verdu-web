import type { Linea } from './cart'
import { claveLinea } from './cart'
import { formatoPrecio, productos, type Producto } from './products'

export interface LineaPedido {
  clave: string
  producto: Producto
  variante?: string
  cantidad: number
  subtotal: number
}
export interface ResumenPedido { lineas: LineaPedido[]; unidades: number; subtotal: number }

/** Cruza el carrito con el catálogo. Es lo único que necesita un método de pedido o de pago. */
export function resumenPedido(lineas: Linea[]): ResumenPedido {
  const detalle = lineas.flatMap((l) => {
    const producto = productos.find((p) => p.id === l.id)
    return producto ? [{ clave: claveLinea(l), producto, variante: l.variante, cantidad: l.cantidad, subtotal: producto.price * l.cantidad }] : []
  })
  return {
    lineas: detalle,
    unidades: detalle.reduce((a, l) => a + l.cantidad, 0),
    subtotal: detalle.reduce((a, l) => a + l.subtotal, 0),
  }
}

export const etiquetaVariante = (p: Producto, variante?: string) => (p.variants && variante ? `${p.variants.label}: ${variante}` : '')

// TODO(pagos): hoy el único método es WhatsApp, sin pago online. Stripe o Bizum se añadirían como otra función
// que reciba este mismo ResumenPedido (y otro botón en CartDrawer junto a "Enviar pedido por WhatsApp").
export function mensajeWhatsapp(r: ResumenPedido) {
  const filas = r.lineas.map((l) => {
    const v = etiquetaVariante(l.producto, l.variante)
    return `• ${l.cantidad} × ${l.producto.name}${v ? ` (${v})` : ''} — ${formatoPrecio(l.subtotal)}`
  })
  return [
    'Hola Merche, quería hacer este pedido:',
    '',
    ...filas,
    '',
    `Total: ${formatoPrecio(r.subtotal)}`,
    '',
    'Quedo a la espera de que me confirmes la disponibilidad y la forma de pago o de recogida. ¡Gracias!',
  ].join('\n')
}
