# Fotos de la web

Suelta los archivos en la carpeta `fotos/` (raíz del proyecto, junto a `package.json`). Sin código: si el archivo existe, la web lo usa; si no, sigue viéndose el hueco de color.

**Reglas de nombre:** minúsculas, sin tildes, sin espacios, sin `ñ` (usa `pestanas`). Formato `.jpg` (también vale `.png` o `.webp`). Todas las fotos son **verticales**; la web recorta al centro, así que deja el motivo centrado y sin nada importante en los bordes (el marco de arco corta las esquinas de arriba).

**Tamaños:** son para pantallas retina (2×). Más pequeñas se ven borrosas; más grandes solo pesan. Objetivo: menos de 300 KB por foto.

## Huecos (mínimo 27 fotos: 1 portada + 3 centro + 11 tratamientos + 10 productos + 2 cabecera tienda)

| Archivo | Dónde sale | Proporción | Tamaño recomendado |
|---|---|---|---|
| `hero.jpg` | Portada: fondo a pantalla completa tras el eslogan (velo crema por encima; la izquierda queda tapada, así que lo importante de la foto va a la derecha) | 3:2 o 16:9, horizontal | 2400 × 1600 |
| `espacio-1.jpg` | "El centro", 1.ª foto | 3:4 | 800 × 1067 |
| `espacio-2.jpg` | "El centro", 2.ª foto (la central, más ancha) | 4:5 | 900 × 1125 |
| `espacio-3.jpg` | "El centro", 3.ª foto | 3:4 | 800 × 1067 |
| `tratamiento-<id>.jpg` | Tarjeta del tratamiento (11, ver abajo) | 4:5 | 640 × 800 |
| `producto-<slug>-1.jpg` | Tarjeta de la tienda, **primera foto de la ficha**, línea del carrito y "También te puede gustar" | 4:5 | 1200 × 1500 |
| `producto-<slug>-2.jpg`, `-3.jpg`… | Resto de la galería de la ficha (opcionales; las miniaturas salen solas) | 4:5 | 1200 × 1500 |
| `tienda-1.jpg`, `tienda-2.jpg` | Cabecera de `/tienda` (solo en pantallas anchas) | 3:4 | 500 × 667 |

Las fotos de producto son más grandes porque la ficha tiene zoom (lupa con el ratón, pellizco en el móvil). Con `-1` basta para empezar; cada producto puede tener las que quieras (`-1`, `-2`, `-3`, `-4`…), sin saltarte números.

## Nombres de tratamiento (`<id>`)

`manicura` · `semipermanente` · `facial` · `corporal` · `masajes` · `maquillaje` · `cera` · `cejas` · `pestanas` · `bronceado` · `pedicura`

Ejemplo: `tratamiento-pestanas.jpg`

## Nombres de producto (`<slug>`)

`serum-facial` · `crema-facial` · `aceite-corporal` · `exfoliante-corporal` · `aceite-cuticulas` · `esmalte-unas` · `labial` · `rubor-crema` · `bono-regalo-30` · `bono-regalo-50`

Ejemplo: `producto-labial-1.jpg`, `producto-labial-2.jpg`

> Los productos actuales son de ejemplo. Si Merche cambia el catálogo, el `<slug>` es el de `src/shop/products.ts`.

## Sin foto a propósito

- Carrito vacío (`cajon__arco`): ilustración decorativa, se queda con el hueco de color.
- Intro y marquesina: no llevan fotos.

## Pendiente al añadir las fotos

- Texto alternativo (`alt`): están todos en `src/alts.ts`. Los actuales describen fotos temporales (ver `CREDITS.md`); reescribirlos al poner las reales.

## Cómo se procesan (`npm run fotos`)

Cada vez que añadas o cambies fotos en `fotos/`, ejecuta `npm run fotos`. Genera en `public/img/` versiones `.webp` de 480, 960 y 1600 px de ancho (si tu foto es más pequeña, solo las que caben, más su ancho original; nunca amplía), un `blur` diminuto para el efecto de carga y `src/imageManifest.json`. Borra los metadatos de las fotos (ubicación GPS incluida). Al final lista los huecos que siguen sin foto y avisa de nombres con errata, fotos de menos de 1000 px de ancho y numeración de producto con saltos.

`public/img/` es todo generado: no lo toques a mano (se rehace entero en cada ejecución).
