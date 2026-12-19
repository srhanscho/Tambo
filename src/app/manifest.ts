import type { MetadataRoute } from "next";
import { BRAND, COLORS } from "@/config/brand";

// Tambó se puede instalar en el celular como app (PWA).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.name} · ${BRAND.slogan}`,
    short_name: BRAND.name,
    description: BRAND.pitch,
    lang: "es-CO",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: COLORS.crema,
    theme_color: COLORS.crema,
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
