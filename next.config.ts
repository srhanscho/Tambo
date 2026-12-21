import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // El panel de la fundación vivía en /admin.
  redirects: async () => [{ source: "/admin", destination: "/fundacion", permanent: false }],
  // La landing (estática en public/landing) es la página principal; la app arranca en /app.
  rewrites: async () => [
    { source: "/", destination: "/landing/index.html" },
    { source: "/landing", destination: "/landing/index.html" },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
