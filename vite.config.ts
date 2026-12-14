import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { negocio, telefonoInternacional } from './src/data.ts'

const RUTAS = ['/', '/tienda'] // solo estas dos rutas existen (las fichas de producto son #hash, no páginas)

/** Genera sitemap.xml y robots.txt en el build si hay dominio (SITE_URL). Sin dominio no se inventa ninguno. */
function sitemap(sitio?: string): Plugin {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      if (!sitio) {
        this.warn('SITE_URL no definida: no se genera sitemap.xml. Ejemplo: SITE_URL=https://tudominio.es npm run build')
        return
      }
      const base = sitio.replace(/\/+$/, '')
      const urls = RUTAS.map((r) => `  <url><loc>${base}${r}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n` })
    },
  }
}

const DIAS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** Datos estructurados schema.org del negocio, calculados desde src/data.ts (una sola fuente de verdad). Sin valoraciones. */
function jsonLdNegocio() {
  const hh = (h: string, m: string) => `${h.padStart(2, '0')}:${m}`
  const tramos = new Map<string, string[]>() // "09:00-14:00" -> días
  negocio.horario.forEach((d: { horas: string }, i: number) => {
    for (const m of d.horas.matchAll(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/g)) {
      const k = `${hh(m[1], m[2])}-${hh(m[3], m[4])}`
      tramos.set(k, [...(tramos.get(k) ?? []), DIAS[i]])
    }
  })
  const dir = negocio.direccion.match(/^(.*),\s*(\d{5})\s+(.+?)\s*\((.+)\)$/)
  return {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    name: negocio.nombreCompleto,
    telephone: `+${telefonoInternacional()}`,
    email: negocio.email,
    paymentAccepted: 'Credit Card',
    ...(dir && {
      address: { '@type': 'PostalAddress', streetAddress: dir[1], postalCode: dir[2], addressLocality: dir[3], addressRegion: dir[4], addressCountry: 'ES' },
    }),
    openingHoursSpecification: [...tramos].map(([k, dias]) => {
      const [opens, closes] = k.split('-')
      return { '@type': 'OpeningHoursSpecification', dayOfWeek: dias, opens, closes }
    }),
  }
}

const datosEstructurados = (): Plugin => ({
  name: 'json-ld-negocio',
  transformIndexHtml: () => [
    { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(jsonLdNegocio()), injectTo: 'head' },
  ],
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), datosEstructurados(), sitemap(loadEnv(mode, process.cwd(), '').SITE_URL)],
}))
