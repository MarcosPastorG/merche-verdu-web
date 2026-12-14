import { useOutletContext } from 'react-router-dom'
import type { PaginaCtx } from '../components/Layout'
import Contacto from '../sections/Contacto'
import Espacio from '../sections/Espacio'
import Hero from '../sections/Hero'
import Servicios from '../sections/Servicios'

export default function Home() {
  const { listo } = useOutletContext<PaginaCtx>()
  return (
    <>
      <Hero listo={listo} />
      <Servicios />
      <Espacio />
      <Contacto />
    </>
  )
}
