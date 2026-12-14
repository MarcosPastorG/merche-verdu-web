import type { ComponentProps } from 'react'
import { Link, useLocation } from 'react-router-dom'

type Props = Omit<ComponentProps<'a'>, 'href'> & { hash: string }

/** Ancla de la portada: en `/` es un `#hash` normal (lo anima Lenis); desde otra ruta navega a `/#hash`. */
export default function AnchorLink({ hash, onClick, ...props }: Props) {
  const { pathname } = useLocation()
  return pathname === '/'
    ? <a href={`#${hash}`} onClick={onClick} {...props} />
    // stopPropagation: Lenis (anchors) intentaría ir al ancla antes de que la portada exista; lo hace Layout al llegar.
    : <Link to={{ pathname: '/', hash: `#${hash}` }} onClick={(e) => { onClick?.(e); e.nativeEvent.stopPropagation() }} {...props} />
}
