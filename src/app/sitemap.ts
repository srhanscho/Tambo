import type { MetadataRoute } from "next";

const SITIO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tambo-sand.vercel.app";
// Solo las páginas públicas: lo que puede ver cualquier donante sin entrar.
const PUBLICAS = ["/donante", "/causas", "/mapa", "/verificar", "/mi-ritmo", "/novedades", "/perfil", "/bienvenida"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLICAS.map((ruta) => ({ url: `${SITIO}${ruta}`, changeFrequency: "daily", priority: ruta === "/donante" ? 1 : 0.6 }));
}
