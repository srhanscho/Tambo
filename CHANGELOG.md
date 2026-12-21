# Cambios

## 20 de diciembre de 2026

### Nuevo

- La landing es la página principal (`/`) y la app arranca en `/app`.
- Siete iconos del grupo de millo repartidos por la app: flauta de millo, grupo de millo, guache, maraca,
  tambor alegre, tambor llamador y tambora. Ver [docs/iconos.md](docs/iconos.md).
- Página sin conexión con botón de reintentar, para las pantallas que no están guardadas en el dispositivo.
- Descarga de todos los recibos desde Mi ritmo.
- Título y descripción propios en causas, mapa, Mi ritmo, novedades y verificación.

### Mejorado

- La página no encontrada enlaza a la app, a la landing y a las pantallas más usadas.
- Las esperas dicen qué se está cargando y se anuncian al lector de pantalla.
- El sitemap incluye la landing.

### Corregido

- El botón «Tocar el mapa» ya no se sale de la pantalla en el celular.
- La app instalada abre sin señal en vez de mostrar un error.
- Sin señal, una imagen que faltaba recibía una página HTML como respuesta.
- La documentación apuntaba al primer contrato del Sello y no al que usa la app.

### Pruebas

- Los iconos de la lista y los archivos de `public/iconos` tienen que coincidir.
- Cada ruta del sitemap existe y ninguna está bloqueada en `robots.txt`.
- Más casos del cálculo del recibo: ñapa, tasa guardada, centavos y aportes en cero.
