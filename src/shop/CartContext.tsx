import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from 'react'
import { CLAVE_STORAGE, cargar, claveLinea, Ctx, guardar, MAX_CANTIDAD, reducer, type Cart } from './cart'
import { productos } from './products'

/** Carrito a nivel de app (sobrevive a la navegación), guardado en localStorage y sincronizado entre pestañas. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lineas, dispatch] = useReducer(reducer, undefined, cargar)
  const [abierto, setAbierto] = useState(false)
  const [aviso, setAviso] = useState<Cart['aviso']>(null)
  const n = useRef(0)
  const empujado = useRef<string | null>(null) // clave de la entrada de historial que abrió el cajón

  useEffect(() => guardar(lineas), [lineas])

  // Otra pestaña cambió el carrito: adoptar el suyo (si no, la última en guardar pisaría a la otra).
  useEffect(() => {
    const alCambiar = (e: StorageEvent) => {
      if (e.key === CLAVE_STORAGE || e.key === null) dispatch({ tipo: 'reemplazar', lineas: cargar() })
    }
    window.addEventListener('storage', alCambiar)
    return () => window.removeEventListener('storage', alCambiar)
  }, [])

  // "Atrás" cierra el cajón (como en la ficha) en vez de salir de la página.
  useEffect(() => {
    const alRetroceder = () => {
      if (empujado.current === null) return
      empujado.current = null
      setAbierto(false)
    }
    window.addEventListener('popstate', alRetroceder)
    return () => window.removeEventListener('popstate', alRetroceder)
  }, [])

  const añadir = useCallback(
    (id: string, cantidad = 1, variante?: string) => {
      const nombre = productos.find((p) => p.id === id)?.name ?? ''
      const clave = claveLinea({ id, variante })
      const actual = lineas.find((l) => claveLinea(l) === clave)?.cantidad ?? 0
      if (actual >= MAX_CANTIDAD) {
        setAviso({ n: ++n.current, nombre, tope: true })
        return 'tope'
      }
      dispatch({ tipo: 'añadir', id, cantidad, variante })
      setAviso({ n: ++n.current, nombre })
      return 'ok'
    },
    [lineas],
  )
  const cambiar = useCallback((clave: string, cantidad: number) => dispatch({ tipo: 'cantidad', clave, cantidad }), [])
  const quitar = useCallback((clave: string) => dispatch({ tipo: 'quitar', clave }), [])
  const vaciar = useCallback(() => dispatch({ tipo: 'vaciar' }), [])
  const abrir = useCallback(() => {
    // Con la ficha abierta (ya tiene su propia entrada de historial) no se apila otra.
    if (empujado.current === null && !document.querySelector('.ficha')) {
      history.pushState(history.state, '')
      empujado.current = String(history.state?.key)
    }
    setAbierto(true)
  }, [])
  const cerrar = useCallback((sinAtras?: boolean) => {
    const clave = empujado.current
    empujado.current = null
    if (clave !== null && !sinAtras && String(history.state?.key) === clave) history.back()
    setAbierto(false)
  }, [])

  const unidades = lineas.reduce((a, l) => a + l.cantidad, 0)
  return <Ctx value={{ lineas, unidades, añadir, cambiar, quitar, vaciar, abierto, abrir, cerrar, aviso }}>{children}</Ctx>
}
