import type { MetadataRoute } from "next";

const SITIO = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tambo-sand.vercel.app";

// Las vistas privadas (organización, fundación) y la API no se indexan.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/organizacion", "/fundacion", "/entrar"] }],
    sitemap: `${SITIO}/sitemap.xml`,
  };
}
