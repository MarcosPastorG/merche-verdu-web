// Textos alternativos de las fotos con contenido (las decorativas llevan alt="" en su sitio).
// Las fotos actuales son TEMPORALES (ver CREDITS.md): los alt describen lo que se ve y NO afirman que sea el centro de Merche.
// TODO: al poner fotos reales, reescribir cada alt según lo que se vea. No repetir el mismo texto en dos fotos.
export const alts = {
  hero: 'Camilla con una toalla blanca enrollada, una vela y flores secas sobre una bandeja de madera, ambiente de spa', // TODO: foto temporal; sustituir por una foto real del centro
  // TODO: sustituir por fotos reales del centro
  'espacio-1': 'Camilla de masaje con una toalla enrollada y una vela, en una cabina de spa',
  'espacio-2': 'Sala de tratamientos luminosa con plantas, en un ambiente de spa',
  'espacio-3': 'Bandeja de madera con un frasco ámbar, toallas y flores secas, detalle de ambiente de spa',
} as const

export const altTratamiento = (nombre: string) => `Imagen ilustrativa: ${nombre}` // TODO: foto temporal; describir al poner la real

/** n = nº de foto (1 = principal). */
export const altProducto = (nombre: string, n: number) => (n === 1 ? nombre : `${nombre}, vista ${n}`) // TODO: producto de ejemplo
