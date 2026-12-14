import manifest from '../imageManifest.json'

// Lo genera `npm run fotos` (ver FOTOS.md). Vacío = ninguna foto: todo muestra el placeholder.
export interface Foto {
  width: number
  height: number
  /** Ancho en px → ruta. */
  srcs: Record<string, string>
  /** Miniatura diminuta en data URL, para el desenfoque mientras carga. */
  blur: string
}

const fotos = manifest as Record<string, Foto>

export const foto = (id?: string) => (id ? fotos[id] : undefined)

/** `object-position` por hueco, para encuadrar al ver la foto real. Ej.: { hero: '50% 20%' }. Por defecto, centrada. */
export const foco: Record<string, string> = {
  'tratamiento-facial': '50% 100%', hero: '70% 50%', // la persona está en la parte baja de la foto
}

/** Ids de las fotos de un producto: -1, -2, -3… hasta la primera que falte. */
export function idsProducto(slug: string) {
  const ids: string[] = []
  while (fotos[`producto-${slug}-${ids.length + 1}`]) ids.push(`producto-${slug}-${ids.length + 1}`)
  return ids
}
