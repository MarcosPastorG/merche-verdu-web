// Datos reales del negocio, facilitados por el cliente. No añadir datos que no estén aquí.
// Cada // TODO marca algo pendiente de confirmar con Merche.

export interface Servicio {
  id: string
  nombre: string
  descripcion: string
  precio?: string
  categoria?: string
}

export interface HorarioDia {
  dia: string
  /** Ej. "9:00 – 21:00" o "Cerrado". Vacío = pendiente de confirmar. */
  horas: string
}

export interface Negocio {
  /** Nombre corto, para el logo. */
  nombre: string
  nombreCompleto: string
  ciudad: string
  direccion: string
  /** Como se muestra, sin prefijo: "687 44 87 25". */
  telefono: string
  email: string
  /** Siempre 7 filas, de lunes a domingo (la tabla marca "hoy" por posición). */
  horario: HorarioDia[]
  redes: { nombre: string; url: string }[]
}

export const negocio: Negocio = {
  nombre: 'Merche Verdú',
  nombreCompleto: "Centre d'Estètica i Relaxació Merche Verdú",
  ciudad: 'Novelda',
  direccion: 'Calle Almoina 5, 03660 Novelda (Alicante)',
  telefono: '687 44 87 25',
  email: 'mercheverdu@gmail.com',
  horario: [
    { dia: 'Lunes', horas: 'Cerrado' },
    { dia: 'Martes', horas: '9:00 – 14:00 · 15:00 – 21:00' },
    { dia: 'Miércoles', horas: '9:00 – 14:00 · 15:00 – 21:00' },
    { dia: 'Jueves', horas: '9:00 – 21:00' },
    { dia: 'Viernes', horas: '9:00 – 21:00' },
    { dia: 'Sábado', horas: '9:00 – 15:00' },
    { dia: 'Domingo', horas: 'Cerrado' },
  ],
  // TODO: Instagram de Merche (pendiente de confirmar). Formato: { nombre: 'Instagram', url: 'https://…' }
  redes: [],
}

// TODO: confirmar precios con Merche (se muestran como "desde"). Los textos de cada tratamiento
// los he escrito yo, en tono cálido y sin prometer resultados: revisar con ella.
export const servicios: Servicio[] = [
  { id: 'manicura', nombre: 'Manicura', precio: 'desde 12 €', descripcion: 'Manos cuidadas y unas bonitas, con tiempo para ti.' },
  { id: 'semipermanente', nombre: 'Manicura semipermanente', precio: 'desde 18 €', descripcion: 'Color y brillo que te acompañan durante días.' },
  { id: 'facial', nombre: 'Tratamientos faciales', precio: 'desde 30 €', descripcion: 'Una pausa para tu piel, pensada para lo que necesita.' },
  { id: 'corporal', nombre: 'Tratamientos corporales', precio: 'desde 20 €', descripcion: 'Mima tu cuerpo y sal sintiéndote mejor.' },
  { id: 'masajes', nombre: 'Masajes', precio: 'desde 20 €', descripcion: 'Un rato para soltar tensión y desconectar de todo.' },
  { id: 'maquillaje', nombre: 'Maquillaje', precio: 'desde 25 €', descripcion: 'Un maquillaje a tu gusto para ese día especial.' },
  { id: 'cera', nombre: 'Depilación con cera', precio: 'Consultar', descripcion: 'Piel suave y un trato cuidadoso.' },
  { id: 'cejas', nombre: 'Limpieza de cejas', precio: 'Consultar', descripcion: 'Unas cejas limpias y bien cuidadas.' },
  { id: 'pestanas', nombre: 'Extensiones de pestañas', precio: 'Consultar', descripcion: 'Una mirada más intensa, a tu manera.' },
  { id: 'bronceado', nombre: 'Bronceado', precio: 'Consultar', descripcion: 'Un toque de color para lucir buena cara.' },
  { id: 'pedicura', nombre: 'Pedicura', precio: 'Consultar', descripcion: 'Pies cuidados y un rato de calma.' },
]

// Fotos: ver FOTOS.md (carpeta fotos/ + npm run fotos). Los textos alternativos están en src/alts.ts.
export const NUM_FOTOS_ESPACIO = 3

/** Teléfono en formato internacional (España) a partir del número mostrado. */
export function telefonoInternacional() {
  const d = negocio.telefono.replace(/\D/g, '')
  return d.length === 9 ? `34${d}` : d
}

/** Enlace de WhatsApp; sin teléfono cae a la sección de contacto. */
export function whatsappUrl(mensaje = 'Hola Merche, quería reservar una cita') {
  const tel = telefonoInternacional()
  return tel ? `https://wa.me/${tel}?text=${encodeURIComponent(mensaje)}` : '#contacto'
}

/** Props del <a> de WhatsApp: pestaña nueva solo si el enlace es externo (no el fallback #contacto). */
export function whatsappProps(mensaje?: string) {
  const href = whatsappUrl(mensaje)
  return href.startsWith('http') ? { href, target: '_blank', rel: 'noopener' } : { href }
}

/** Google Maps: solo enlace, buscando por nombre y dirección. */
export function mapsUrl() {
  const consulta = `${negocio.nombreCompleto}, ${negocio.direccion}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`
}
