# Merche Verdú · Centre d'Estètica i Relaxació (Novelda)

Web del centro: portada (`/`) y tienda (`/tienda`). Vite + React + TypeScript, GSAP (+ ScrollTrigger, SplitText, Flip), Lenis, React Router. Sin backend, sin pago online: los pedidos salen por WhatsApp.

## Comandos

```bash
npm install        # una vez
npm run dev        # desarrollo en http://localhost:5173
npm run build      # comprueba tipos y genera dist/
npm run preview    # sirve dist/ en local
npm run lint
```

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Nombre, dirección, teléfono, email, horario, redes | `src/data.ts` → `negocio` |
| Tratamientos (nombre, texto, precio, foto) | `src/data.ts` → `servicios` |
| Fotos del centro y de la portada | `src/data.ts` → `fotosEspacio`, `fotoPortada` |
| Textos de la portada (títulos, frases) | `src/sections/*.tsx` |
| Productos de la tienda | `src/shop/products.ts` |
| Colores, tipografías, espaciados | variables al inicio de `src/index.css` |
| Datos para Google (BeautySalon) | `<script type="application/ld+json">` de `index.html` (mantenerlo igual que `src/data.ts`) |

Todo lo que falta por confirmar está marcado con `// TODO`. Para verlos todos: buscar `TODO` en el proyecto.

### Textos

- Datos del negocio y tratamientos: `src/data.ts`. El teléfono lo usan el botón "Reservar", los enlaces `tel:` y el pedido de la tienda (WhatsApp).
- Si dejas `horas` vacío en un día del horario, se muestra "Por confirmar".
- Hay que mantener 7 filas de horario, de lunes a domingo (la tabla marca el día de hoy por posición).

### Fotos

Todas las fotos pasan por el componente `ImageSlot`: si no hay foto (o no carga) se ve un placeholder con la forma de arco.

1. Copia las fotos a `public/fotos/` (por ejemplo `public/fotos/manicura.jpg`). Mejor en JPG o WebP, unos 1200 px de ancho y menos de 300 KB.
2. Pon la ruta en el dato correspondiente:
   - Portada: `fotoPortada.src = '/fotos/portada.jpg'`
   - "El centro": `fotosEspacio[0].src = '/fotos/centro-1.jpg'` (hay 3)
   - Un tratamiento: añade `foto: '/fotos/manicura.jpg'` a su entrada en `servicios`
   - Un producto: `images: ['/fotos/serum.jpg', '/fotos/serum-2.jpg']` (la primera es la de la tarjeta; el resto salen en la galería de la ficha)
3. Pon también un `alt` descriptivo en `fotosEspacio` / `fotoPortada`.

Las imágenes ya reservan su hueco (proporción 4/5, 3/4…), así que no provocan saltos al cargar. Recórtalas ya con esa proporción para que se vean bien.

Para la imagen que se ve al compartir la web en redes, añade en `index.html` `<meta property="og:image" content="https://TU-DOMINIO/fotos/compartir.jpg" />` (1200×630) y `og:url`.

### Productos de la tienda

`src/shop/products.ts` contiene **10 productos de EJEMPLO** (nombres, precios, textos y opciones inventados para maquetar). **Hay que sustituirlos antes de publicar**: también se usan en los datos estructurados para Google.

Cada producto:

```ts
{
  id: 'serum-facial',          // único; el carrito lo guarda con este id
  slug: 'serum-facial',        // sale en la URL: /tienda#serum-facial
  name: 'Sérum facial',
  category: 'Cuidado facial',  // una de `categorias` (arriba del archivo)
  price: 29.9,                 // euros
  oldPrice: 38,                // opcional: se muestra tachado
  short: '…',                  // frase de la tarjeta
  description: '…',            // pestaña "Descripción"
  features: ['…'],             // pestaña "Características"
  specs: { Contenido: '30 ml' }, // pestaña "Modo de uso y detalles"
  images: [],                  // rutas de fotos; vacío = placeholder
  variants: { label: 'Tono', options: ['Nude', 'Burdeos'] }, // opcional
  availability: 'En stock',    // 'En stock' | 'Bajo pedido' | 'Agotado'
  badge: 'Novedad',            // opcional: 'Novedad' | 'Más vendido'
}
```

- El orden de la lista es el orden "Destacados".
- Una categoría nueva se añade a `categorias`.
- Un producto `Agotado` no se puede añadir al carrito (en su ficha queda "Preguntar por WhatsApp").
- Los bonos regalo son productos normales (categoría `Bonos regalo`).
- Si cambias o quitas un `id`, los carritos guardados en los navegadores de la gente descartan esa línea solos.

### Pedidos

El carrito se guarda en el navegador (`localStorage`). "Enviar pedido por WhatsApp" abre `wa.me` con el pedido escrito; Merche confirma disponibilidad y forma de pago o recogida. No hay pago online. El texto del mensaje está en `src/shop/pedido.ts`, donde también queda indicado dónde enchufar Stripe o Bizum más adelante (otro método que reciba el mismo `ResumenPedido`).

## Desplegar en Cloudflare Pages

Cloudflare Pages permite uso comercial en el plan gratuito (Vercel Hobby no: es solo para uso no comercial).

1. Sube el proyecto a un repositorio (GitHub o GitLab).
2. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** y elige el repositorio.
3. Configuración de compilación:
   - **Framework preset**: Vite (o `None`)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Variable de entorno** `NODE_VERSION` = `22` (o superior)
   - **Variable de entorno** `SITE_URL` = la dirección final, sin barra al final (por ejemplo `https://www.merche-verdu.es`). Con ella el build genera `sitemap.xml` y `robots.txt`. Sin ella el build avisa y no los genera (no se inventa ningún dominio).
4. Guarda y despliega. Cada `git push` a la rama principal vuelve a publicar.
5. Dominio propio: pestaña **Custom domains** del proyecto.

`public/_redirects` (`/* /index.html 200`) hace que `/tienda` y los enlaces `/tienda#producto` funcionen al recargar o compartirlos. Cualquier otra ruta muestra la página 404 de la web.

Después de publicar: añade tu dominio a [Google Search Console](https://search.google.com/search-console) y envía `https://TU-DOMINIO/sitemap.xml`.

## Cómo está montado

- `src/App.tsx`: rutas (`/`, `/tienda` cargada con `React.lazy`, 404).
- `src/components/Layout.tsx`: marco común (navbar, footer, intro la primera vez, Lenis, título y meta de cada ruta, carrito).
- `src/sections/`: secciones de la portada. `src/pages/`: páginas.
- `src/shop/`: catálogo, ficha, carrito (`cart.ts` + `CartContext.tsx`), pedido y JSON-LD de productos.
- `src/gsap.ts`: único sitio donde se registran los plugins de GSAP.
- `src/lib/`: Lenis, bloqueo de scroll de los diálogos y trampa de foco.
- Movimiento reducido (`prefers-reduced-motion`): sin intro, sin Lenis (scroll nativo), sin cursor personalizado, sin pin ni parallax, sin animaciones de GSAP ni transiciones CSS.

## Pendiente (para confirmar con Merche)

- Precios "desde" y textos de los tratamientos (`src/data.ts`).
- Instagram u otras redes (`negocio.redes`).
- Fotos reales: portada, el centro, tratamientos y productos.
- Todo el catálogo de la tienda (ejemplo), incluido cuánto tardan los pedidos "Bajo pedido" y la validez de los bonos regalo.
- Dominio (`SITE_URL`, `og:url`, `og:image`).
