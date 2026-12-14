import { lenis } from './lenis'

let abiertos = 0

/** Bloquea el scroll de la página y deja el resto de la web fuera del foco. Con contador: ficha y cajón pueden solaparse. Devuelve la función que lo libera. */
export function bloquearPagina() {
  if (abiertos++ === 0) {
    lenis.stop()
    document.documentElement.classList.add('pagina-bloqueada')
    document.getElementById('root')!.inert = true
  }
  let liberado = false
  return () => {
    if (liberado) return
    liberado = true
    if (--abiertos === 0) {
      lenis.start()
      document.documentElement.classList.remove('pagina-bloqueada')
      document.getElementById('root')!.inert = false
    }
  }
}
