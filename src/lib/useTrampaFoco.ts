import { useEffect, useEffectEvent, type RefObject } from 'react'

const FOCOS = 'a[href], button:not([disabled]), summary, input, select, [tabindex]:not([tabindex="-1"])'

/** Mientras `activo`: Escape llama a `alEscape` y Tab/Shift+Tab no salen de `root`. */
export function useTrampaFoco(root: RefObject<HTMLElement | null>, activo: boolean, alEscape: () => void) {
  const alTeclear = useEffectEvent((e: KeyboardEvent) => {
    const el = root.current
    if (!el) return
    if (e.key === 'Escape') return alEscape()
    if (e.key !== 'Tab') return
    // El aviso "Añadido al carrito" vive fuera del diálogo (en <body>) pero debe poder usarse con teclado.
    const f = [...el.querySelectorAll<HTMLElement>(FOCOS), ...document.querySelectorAll<HTMLElement>('.aviso button')]
      .filter((n) => n.offsetParent !== null)
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)) // orden real del DOM
    if (!f.length) return
    const dentro = el.contains(document.activeElement) || !!document.activeElement?.closest('.aviso')
    if (e.shiftKey && (!dentro || document.activeElement === f[0])) { e.preventDefault(); f.at(-1)!.focus() }
    else if (!e.shiftKey && (!dentro || document.activeElement === f.at(-1))) { e.preventDefault(); f[0].focus() }
  })
  useEffect(() => {
    if (!activo) return
    const h = (e: KeyboardEvent) => alTeclear(e)
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [activo])
}
