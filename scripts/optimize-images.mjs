// Optimiza fotos/ → public/img/*.webp (480/960/1600) + src/imageManifest.json. Uso: npm run fotos
// Nombres esperados: ver FOTOS.md. Node ≥ 22 importa los .ts de datos directamente.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { NUM_FOTOS_ESPACIO, servicios } from '../src/data.ts'
import { productos } from '../src/shop/products.ts'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const ORIGEN = join(raiz, 'fotos')
const SALIDA = join(raiz, 'public', 'img')
const MANIFIESTO = join(raiz, 'src', 'imageManifest.json')
const ANCHOS = [480, 960, 1600]
const MIN_ANCHO = 1000
const EXT = new Set(['.jpg', '.jpeg', '.png', '.webp'])

// Huecos esperados (tabla de FOTOS.md). Los de producto: el -1 es obligatorio, el resto opcional.
const huecos = [
  'hero',
  ...Array.from({ length: NUM_FOTOS_ESPACIO }, (_, i) => `espacio-${i + 1}`),
  ...servicios.map((s) => `tratamiento-${s.id}`),
  ...productos.map((p) => `producto-${p.slug}-1`),
  'tienda-1',
  'tienda-2',
]
const valido = (n) => huecos.includes(n) || productos.some((p) => new RegExp(`^producto-${p.slug}-[2-9]$`).test(n))

await mkdir(ORIGEN, { recursive: true })
const archivos = (await readdir(ORIGEN)).filter((f) => EXT.has(extname(f).toLowerCase())).sort()

// public/img es todo generado: se rehace entero para no dejar versiones de fotos borradas.
await rm(SALIDA, { recursive: true, force: true })
await mkdir(SALIDA, { recursive: true })

const manifiesto = {}
const avisos = []
for (const f of archivos) {
  const nombre = basename(f, extname(f))
  if (manifiesto[nombre]) { avisos.push(`${f}: ya hay otra foto llamada "${nombre}"; ignorada`); continue }
  const origen = sharp(join(ORIGEN, f), { failOn: 'none' })
  const meta = await origen.metadata()
  // EXIF orientation 5-8 = girada 90°: el ancho/alto reales son los intercambiados.
  const girada = (meta.orientation ?? 1) >= 5
  const [ancho, alto] = girada ? [meta.height, meta.width] : [meta.width, meta.height]
  if (!ancho || !alto) { avisos.push(`${f}: no se pudo leer; ignorada`); continue }

  // Nunca ampliar: solo anchos ≤ original. Si el original queda entre dos tamaños (o es < 480), se añade su propio ancho para no perder resolución.
  const anchos = ANCHOS.filter((a) => a <= ancho)
  if (ancho < ANCHOS.at(-1) && ancho > (anchos.at(-1) ?? 0) * 1.15) anchos.push(ancho)
  const srcs = {}
  for (const a of anchos) {
    // rotate() aplica la orientación EXIF; sharp descarta el resto de metadatos (GPS incluido) al no usar withMetadata.
    await sharp(join(ORIGEN, f), { failOn: 'none' }).rotate().resize({ width: a, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(SALIDA, `${nombre}-${a}.webp`))
    srcs[a] = `/img/${nombre}-${a}.webp`
  }
  const blur = await sharp(join(ORIGEN, f), { failOn: 'none' }).rotate().resize({ width: 16 }).webp({ quality: 40 }).toBuffer()
  manifiesto[nombre] = { width: ancho, height: alto, srcs, blur: `data:image/webp;base64,${blur.toString('base64')}` }

  if (!valido(nombre)) avisos.push(`${f}: el nombre no corresponde a ningún hueco (¿errata?)`)
  if (ancho < MIN_ANCHO) avisos.push(`${f}: solo ${ancho} px de ancho (mínimo recomendado ${MIN_ANCHO})`)
}

// Productos: -1, -2, -3… sin saltos.
for (const p of productos) {
  const n = Object.keys(manifiesto).filter((k) => k.startsWith(`producto-${p.slug}-`)).map((k) => Number(k.split('-').pop())).sort((a, b) => a - b)
  if (n.length && n.some((v, i) => v !== i + 1)) avisos.push(`producto-${p.slug}: numeración con saltos (${n.join(', ')})`)
}

await writeFile(MANIFIESTO, JSON.stringify(manifiesto, null, 2) + '\n')

const faltan = huecos.filter((h) => !manifiesto[h])
console.log(`\n${Object.keys(manifiesto).length} fotos procesadas → public/img/ y src/imageManifest.json`)
if (avisos.length) console.log(`\nAvisos:\n${avisos.map((a) => '  ! ' + a).join('\n')}`)
console.log(faltan.length ? `\nHuecos SIN foto (${faltan.length} de ${huecos.length}):\n${faltan.map((h) => '  - ' + h).join('\n')}` : '\nTodos los huecos tienen foto.')
