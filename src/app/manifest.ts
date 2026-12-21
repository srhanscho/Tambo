import type { MetadataRoute } from "next";
import { BRAND, COLORS } from "@/config/brand";

// Tambó se puede instalar en el celular como app (PWA).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.name} · ${BRAND.slogan}`,
    short_name: BRAND.name,
    description: BRAND.pitch,
    lang: "es-CO",
    start_url: "/app",
    display: "standalone",
    orientation: "portrait",
    background_color: COLORS.crema,
    theme_color: COLORS.crema,
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    // Accesos directos al mantener presionado el ícono de la app.
    shortcuts: [
      { name: "Causas", short_name: "Causas", url: "/causas", icons: [{ src: "/iconos/donacion.webp", sizes: "256x256", type: "image/webp" }] },
      { name: "Mapa del Atlántico", short_name: "Mapa", url: "/mapa", icons: [{ src: "/iconos/tambor-alegre.webp", sizes: "256x256", type: "image/webp" }] },
      { name: "Verificar un recibo o Sello", short_name: "Verificar", url: "/verificar", icons: [{ src: "/iconos/libro.webp", sizes: "256x256", type: "image/webp" }] },
      { name: "Mi ritmo", short_name: "Mi ritmo", url: "/mi-ritmo", icons: [{ src: "/iconos/acordeon.webp", sizes: "256x256", type: "image/webp" }] },
    ],
    categories: ["finance", "social", "music"],
  };
}
