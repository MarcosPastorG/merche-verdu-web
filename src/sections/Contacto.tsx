import { useEffect, useState } from 'react'
import { mapsUrl, negocio, telefonoInternacional, whatsappProps } from '../data'

const DIAS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
/** Día de hoy (0 = lunes) en la hora de Novelda, no en la del visitante. */
const hoyEnEspaña = () => DIAS.indexOf(new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Europe/Madrid' }))

export default function Contacto() {
  const [hoy, setHoy] = useState(hoyEnEspaña)
  useEffect(() => {
    const t = setInterval(() => setHoy(hoyEnEspaña()), 60_000) // por si la pestaña sigue abierta pasada la medianoche
    return () => clearInterval(t)
  }, [])

  return (
    <section id="contacto" className="section">
      <div className="container">
        <p className="eyebrow">Horarios y contacto</p>
        <h2>Ven a vernos</h2>

        <div className="contacto__grid">
          <table className="horario">
            <caption className="sr-only">Horario de apertura</caption>
            <tbody>
              {negocio.horario.map((h, i) => (
                <tr key={h.dia} className={i === hoy ? 'es-hoy' : undefined} aria-current={i === hoy ? 'date' : undefined}>
                  <th scope="row">
                    {h.dia}
                    {i === hoy && <span className="horario__hoy">Hoy</span>}
                  </th>
                  <td>
                    {(h.horas || 'Por confirmar').split(' · ').map((t, i) => (
                      <span key={t} className="tramo">{i > 0 && <span aria-hidden="true"> · </span>}{t}</span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <address className="contacto__datos">
            <p>{negocio.nombreCompleto}</p>
            <p>{negocio.direccion}</p>
            <p><a href={`tel:+${telefonoInternacional()}`}>{negocio.telefono}</a></p>
            <p><a href={`mailto:${negocio.email}`}>{negocio.email}</a></p>
            <a className="btn btn--ghost" data-magnetic href={mapsUrl()} target="_blank" rel="noopener">
              Cómo llegar
            </a>
          </address>
        </div>

        <div className="cta">
          <h2>¿Reservamos tu cita?</h2>
          <a className="btn btn--bronce btn--lg" data-magnetic {...whatsappProps()}>
            Escríbenos por WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
