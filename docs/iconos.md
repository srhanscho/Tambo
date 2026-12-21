# Iconos ilustrados del Caribe

Los iconos viven en `public/iconos` como `.webp` de 256 px con fondo transparente. La lista está en
`src/lib/iconos.ts` y se pintan con `<IconoCaribe nombre="…" />` (`src/components/Ilustracion.tsx`).

## Grupo de millo

| Icono | Dónde aparece |
| --- | --- |
| `flauta-de-millo` | Bienvenida y página no encontrada |
| `grupo-de-millo` | Bienvenida |
| `guache` | Mapa (desde 640 px) |
| `maraca` | Recibo y ritmo de una transacción |
| `tambor-alegre` | Ritmo de una transacción y acceso directo «Mapa» de la app instalada |
| `tambor-llamador` | Bienvenida en escritorio, mapa y encabezado de la organización |
| `tambora` | Evidencias, verificación de un recibo y página sin conexión |

## Los demás

`acordeon`, `donacion`, `futbol`, `libro`, `maracas`, `planta` y `sombrero-vueltiao` se usan en la entrada,
las causas, la fundación, las novedades y los estados vacíos.

## Agregar uno

1. Exporta el dibujo a 256 × 256 px en `.webp` y guárdalo en `public/iconos/<nombre>.webp`.
2. Suma `<nombre>` a `ICONOS_CARIBE` en `src/lib/iconos.ts`.
3. Úsalo con `<IconoCaribe nombre="<nombre>" size={64} />`. La clase `icono-flota` lo hace flotar.
4. Corre `npm test`: la prueba falla si falta el archivo o si sobra uno que no está en la lista.

## Accesibilidad

Son decorativos: `IconoCaribe` siempre lleva `alt=""` para que el lector de pantalla los salte. Si un icono
es lo único que explica un botón, ponle `aria-label` al botón. La animación se apaga con
`prefers-reduced-motion`.
